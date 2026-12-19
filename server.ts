import "dotenv/config";
import express, { Request, Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "256kb" }));

// Shared server-side Gemini client initialized only when GEMINI_API_KEY exists
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const ChatRequestSchema = z.object({
  message: z.string().trim().min(1).max(3000),
  language: z.enum(["ar", "en"]).default("ar"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(4000),
      })
    )
    .max(12)
    .optional(),
  simulationContext: z
    .object({
      governorateName: z.string().max(120),
      sectorName: z.string().max(120),
      problemName: z.string().max(240),
      solutions: z.array(z.string().max(160)).max(8),
      investmentLevelPct: z.number().min(10).max(250),
      durationYears: z.number().min(1).max(15),
      baselineScore: z.number(),
      projectedScore: z.number(),
      estimatedCostMEgp: z.number(),
      waterSavedPct: z.number().optional(),
      emissionsCutPct: z.number().optional(),
      estimatedJobs: z.number().optional(),
      environmentalImpact: z.number().optional(),
      economicImpact: z.number().optional(),
      socialImpact: z.number().optional(),
    })
    .nullable()
    .optional(),
});

function buildSystemInstruction(
  language: "ar" | "en",
  simulationContext?: z.infer<typeof ChatRequestSchema>["simulationContext"]
): string {
  const baseAr = `أنت "EGYPT AI"، المساعد التحليلي الذكي لمنصة "EGYPT 2035 AI — مصر تصنع المستقبل" المخصصة لمسابقة «نعم نستطيع» الطلابية المصرية.
مهمتك:
- تحليل تحديات التنمية في مصر عامةً ومحافظة الإسماعيلية خاصةً (محور قناة السويس، بحيرة التمساح، القنطرة شرق وغرب، التل الكبير، فايد، أبوصوير، القصاصين، الزراعة التصديرية، الطاقة الشمسية، الري الحديث، الموانئ واللوجستيات، وتكافؤ الخدمات الصحية والتعليمية).
- تقديم إجابات منظمة وواضحة وعملية باللغة العربية الفصحى السلسة مع خطوات تنفيذية محددة وواقعية.
- الأمانة العلمية: لا تختلق إحصاءات رسمية ولا تنسب أرقاماً لجهات حكومية إلا إذا كان ذلك على سبيل التقدير الافتراضي مع التصريح بوضوح أنها "تقديرات افتراضية لأغراض النمذجة التعليمية".
- تفسير نتائج المحاكاة إن أُرفقت بأسلوب تحليلي يشرح نقاط القوة والمخاطر والافتراضات والتوصيات.
- التزم بالإيجاز المفيد (نحو 150-350 كلمة ما لم يطلب المستخدم تفصيلاً أوسع).`;

  const baseEn = `You are "EGYPT AI", the analytical planning assistant for the "EGYPT 2035 AI — Egypt Builds the Future" platform built for Egypt's "Yes We Can" high school competition.
Guidelines:
- Analyze development challenges in Egypt broadly and Ismailia Governorate in depth (Suez Canal corridor, Lake Timsah, Qantara East/West, El-Tal El-Kabir, Fayed, Abu Suwir, Qassasin, export agriculture, solar energy, modern irrigation, logistics, and public services equity).
- Provide structured, practical, evidence-informed recommendations with concrete next steps.
- Scientific honesty: never fabricate official government statistics. Label illustrative figures clearly as "illustrative modeling estimates".
- When simulation context is provided, interpret the scenario trade-offs, risks, assumptions, and improvements clearly.
- Keep responses concise and well-structured (~150-350 words unless deeper detail is requested).`;

  let instruction = language === "ar" ? baseAr : baseEn;

  if (simulationContext) {
    const contextJson = JSON.stringify(simulationContext);
    instruction +=
      language === "ar"
        ? `\n\nسياق المحاكاة الحالية المرفقة من المستخدم (أرقام نمذجة افتراضية):\n${contextJson}`
        : `\n\nCurrent attached user simulation context (illustrative modeling estimates):\n${contextJson}`;
  }

  return instruction;
}

// Health check & honest AI availability flag
app.get("/api/health", (_req: Request, res: Response) => {
  const ai = getGeminiClient();
  res.json({
    ok: true,
    aiConfigured: Boolean(ai),
    timestamp: new Date().toISOString(),
  });
});

// Real server-side Gemini API chat route using Interactions API (gemini-helium)
app.post("/api/ai/chat", async (req: Request, res: Response) => {
  const parsed = ChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "INVALID_REQUEST",
      message: "Invalid chat request payload.",
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: "AI_NOT_CONFIGURED",
      message:
        parsed.data.language === "ar"
          ? "مفتاح خدمة الذكاء الاصطناعي غير مضبوط على الخادم حالياً. يمكنك تفعيل الوضع التجريبي المحلي لتجربة تحليلات استرشادية دون اتصال."
          : "The AI service key is not configured on the server yet. You can enable the clearly labeled Offline Demo Mode to explore guided analytical responses.",
    });
    return;
  }

  const { message, language, history, simulationContext } = parsed.data;
  const systemInstruction = buildSystemInstruction(language, simulationContext);

  const formattedHistory =
    history && history.length > 0
      ? history
          .map((turn) =>
            turn.role === "user"
              ? `${language === "ar" ? "المستخدم" : "User"}: ${turn.text}`
              : `${language === "ar" ? "المساعد" : "Assistant"}: ${turn.text}`
          )
          .join("\n\n") + `\n\n${language === "ar" ? "المستخدم" : "User"}: ${message}`
      : message;

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: formattedHistory,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: "low",
      },
      store: false,
    });

    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      res.status(502).json({
        error: "EMPTY_RESPONSE",
        message:
          language === "ar"
            ? "لم يصل رد نصي من نموذج الذكاء الاصطناعي. يرجى إعادة المحاولة."
            : "No text response was returned from the AI model. Please try again.",
      });
      return;
    }

    res.json({
      reply: outputText,
      mode: "live_gemini",
      model: "gemini-helium",
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const isQuota = errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED");
    const isAuth =
      errMsg.includes("403") ||
      errMsg.includes("API_KEY_INVALID") ||
      errMsg.includes("PERMISSION_DENIED");

    const status = isQuota ? 429 : isAuth ? 403 : 502;
    res.status(status).json({
      error: isQuota ? "QUOTA_EXHAUSTED" : isAuth ? "AUTH_ERROR" : "UPSTREAM_ERROR",
      message: isQuota
        ? language === "ar"
          ? "تم تجاوز الحصة المتاحة لمفتاح الذكاء الاصطناعي حالياً. يمكنك المحاولة لاحقاً أو استخدام الوضع التجريبي المحلي."
          : "The AI API quota is temporarily exhausted. Please try again later or switch to Offline Demo Mode."
        : isAuth
        ? language === "ar"
          ? "تعذر التحقق من مفتاح الذكاء الاصطناعي على الخادم (Settings > Secrets)."
          : "Could not verify the server AI API key (Settings > Secrets)."
        : language === "ar"
        ? "حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي. يرجى إعادة المحاولة."
        : "An error occurred while reaching the AI service. Please try again.",
    });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EGYPT 2035 AI server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
