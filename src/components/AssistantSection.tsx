import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Check, Copy, Send, Trash2, User } from "lucide-react";
import { tx } from "../data/translations";
import { ChatMessage, Language, SimulationResult } from "../types/platform";
import { generateLocalDemoReply } from "../utils/demoAiEngine";

interface AssistantSectionProps {
  language: Language;
  latestSimulation: SimulationResult | null;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

export const AssistantSection: React.FC<AssistantSectionProps> = ({
  language,
  latestSimulation,
  pendingPrompt,
  onClearPendingPrompt,
}) => {
  const isAr = language === "ar";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [attachSimulation, setAttachSimulation] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const configured = Boolean(data.aiConfigured);
        setAiConfigured(configured);
        if (!configured) {
          setDemoMode(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setAiConfigured(false);
        setDemoMode(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString(isAr ? "ar-EG" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    // Explicit Offline Demo Mode — honestly labeled, never pretends to be live AI
    if (demoMode || aiConfigured === false) {
      window.setTimeout(() => {
        const replyText = generateLocalDemoReply(
          trimmed,
          language,
          attachSimulation ? latestSimulation : null
        );
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: "assistant",
            text: replyText,
            mode: "demo_local",
            timestamp: new Date().toLocaleTimeString(isAr ? "ar-EG" : "en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
        setLoading(false);
      }, 380);
      return;
    }

    // Real server-side Gemini API call via Express endpoint
    try {
      const simPayload =
        attachSimulation && latestSimulation
          ? {
              governorateName: tx(latestSimulation.governorateName, language),
              sectorName: tx(latestSimulation.sectorName, language),
              problemName: tx(latestSimulation.problemName, language),
              solutions: latestSimulation.solutionNames.map((n) => tx(n, language)),
              investmentLevelPct: latestSimulation.input.investmentLevelPct,
              durationYears: latestSimulation.input.durationYears,
              baselineScore: latestSimulation.baselineScore,
              projectedScore: latestSimulation.projectedScore,
              estimatedCostMEgp: latestSimulation.estimatedCostMEgp,
              waterSavedPct: latestSimulation.waterSavedPct,
              emissionsCutPct: latestSimulation.emissionsCutPct,
              estimatedJobs: latestSimulation.estimatedJobs,
              environmentalImpact: latestSimulation.environmentalImpact,
              economicImpact: latestSimulation.economicImpact,
              socialImpact: latestSimulation.socialImpact,
            }
          : null;

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: messages
            .filter((m) => m.role === "user" || m.role === "assistant")
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
          simulationContext: simPayload,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.error === "AI_NOT_CONFIGURED") {
          setAiConfigured(false);
          setDemoMode(true);
        }
        setErrorMsg(
          data.message ||
            (isAr
              ? "تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً."
              : "Could not reach the AI service right now.")
        );
        setLoading(false);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          text: data.reply,
          mode: "live_gemini",
          timestamp: new Date().toLocaleTimeString(isAr ? "ar-EG" : "en-US", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch {
      setErrorMsg(
        isAr
          ? "حدث خطأ في الشبكة أثناء الاتصال بالخادم. يمكنك تجربة الوضع التجريبي المحلي."
          : "Network error reaching the server. You may switch to Offline Demo Mode."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && aiConfigured !== null) {
      sendMessage(pendingPrompt);
      onClearPendingPrompt?.();
    }
  }, [pendingPrompt, aiConfigured]);

  const starterPrompts = isAr
    ? [
        "حلّل أبرز تحديات التنمية في محافظة الإسماعيلية واقترح أولويات عملية حتى 2035",
        "فسّر نتائج المحاكاة الحالية واشرح نقاط القوة والمخاطر والافتراضات",
        "اقترح خطة متكاملة لترشيد مياه الري وزيادة إنتاجية المانجو والموالح",
        "كيف نستفيد من وادي التكنولوجيا بالقنطرة شرق لخلق وظائف للشباب؟",
      ]
    : [
        "Analyze Ismailia's top development challenges and suggest practical 2035 priorities",
        "Interpret my current simulation results, trade-offs, and assumptions",
        "Propose a practical water-saving plan for mango and citrus farms in Ismailia",
        "How can Qantara East Tech Valley create future jobs for youth?",
      ];

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-5 pb-8 max-w-5xl mx-auto">
      {/* Header & Honest Connection Status */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "EGYPT AI — المساعد التحليلي" : "EGYPT AI — Planning Assistant"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAr
              ? "يحلل مشكلات التنمية، يفسّر نتائج المحاكاة، ويقترح حلولاً قابلة للتنفيذ بالعربية والإنجليزية"
              : "Analyzes development challenges, interprets simulations, and proposes actionable plans"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (aiConfigured) {
                setDemoMode((v) => !v);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
              !demoMode && aiConfigured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40 cursor-pointer"
                : "bg-amber-500/15 text-amber-300 border-amber-500/40 cursor-default"
            }`}
          >
            {aiConfigured === null
              ? isAr
                ? "جاري فحص الاتصال..."
                : "Checking connection..."
              : !demoMode && aiConfigured
              ? isAr
                ? "اتصال ذكاء اصطناعي حي"
                : "Live AI Connected"
              : isAr
              ? "وضع تجريبي محلي (غير متصل بالـ AI)"
              : "Offline Demo Mode (Not Live AI)"}
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setErrorMsg(null);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B152B] hover:bg-[#132445] text-slate-300 border border-slate-700/50 text-xs transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isAr ? "مسح المحادثة" : "Clear"}
            </button>
          )}
        </div>
      </div>

      {/* Honest Demo Notice when AI key is absent */}
      {aiConfigured === false && (
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {isAr
              ? "لا يتوفر اتصال حي بنموذج الذكاء الاصطناعي حالياً على الخادم. تم تفعيل «الوضع التجريبي المحلي» بوضوح لتقديم تحليلات إرشادية بدون اتصال — ولا ندّعي أنه ذكاء اصطناعي متصل بالفعل."
              : "No live AI server connection is currently configured. The clearly labeled Offline Demo Mode is active to offer illustrative rule-based guidance without pretending to be live AI."}
          </p>
        </div>
      )}

      {/* Chat Surface */}
      <div className="glass-panel rounded-2xl flex flex-col min-h-[460px] max-h-[640px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
                <Bot className="w-7 h-7 text-[#F0D784]" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h2 className="text-lg font-bold text-white">
                  {isAr ? "كيف أساعدك في التخطيط لمستقبل مصر؟" : "How can I assist your 2035 plan?"}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr
                    ? "اختر أحد الأسئلة السريعة أدناه أو اكتب سؤالك عن الإسماعيلية، المحاكاة، المياه، الطاقة، أو البنية التحتية."
                    : "Choose a starter question below or ask about Ismailia, simulations, water, energy, or logistics."}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
                {starterPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="p-3 rounded-xl bg-[#060D1F]/80 hover:bg-[#132445] border border-slate-700/50 hover:border-[#D4AF37]/45 text-start text-xs text-slate-200 transition-colors cursor-pointer leading-relaxed"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-[#F0D784]" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-4 space-y-2 ${
                    msg.role === "user"
                      ? "bg-[#172C54] text-white border border-slate-600/40"
                      : "bg-[#060D1F]/90 text-slate-200 border border-slate-700/50"
                  }`}
                >
                  <div className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-700/30 text-[11px] text-slate-400">
                    <span>
                      {msg.timestamp}
                      {msg.mode && (
                        <>
                          {" · "}
                          <span
                            className={
                              msg.mode === "live_gemini"
                                ? "text-emerald-300"
                                : "text-amber-300"
                            }
                          >
                            {msg.mode === "live_gemini"
                              ? isAr
                                ? "تحليل ذكاء اصطناعي حي"
                                : "Live AI"
                              : isAr
                              ? "وضع تجريبي محلي"
                              : "Local Demo"}
                          </span>
                        </>
                      )}
                    </span>
                    {msg.role === "assistant" && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="flex items-center gap-1 hover:text-[#F0D784] transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedId === msg.id
                          ? isAr
                            ? "نُسخ"
                            : "Copied"
                          : isAr
                          ? "نسخ"
                          : "Copy"}
                      </button>
                    )}
                  </div>
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-slate-200" />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#F0D784]" />
              </div>
              <span>{isAr ? "جارٍ تحليل السؤال..." : "Analyzing query..."}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Composer */}
        <div className="p-4 border-t border-slate-700/50 bg-[#070E20]/90 space-y-2.5">
          {latestSimulation && (
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={attachSimulation}
                onChange={(e) => setAttachSimulation(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              <span>
                {isAr
                  ? `إرفاق سياق المحاكاة الحالية (${tx(
                      latestSimulation.governorateName,
                      language
                    )} · ${latestSimulation.baselineScore} → ${latestSimulation.projectedScore})`
                  : `Attach active simulation (${tx(
                      latestSimulation.governorateName,
                      language
                    )} · ${latestSimulation.baselineScore} → ${latestSimulation.projectedScore})`}
              </span>
            </label>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isAr
                  ? "اكتب سؤالك عن التنمية أو الإسماعيلية أو نتائج المحاكاة..."
                  : "Ask about development, Ismailia, or simulation outputs..."
              }
              className="flex-1 bg-[#060D1F] border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-4 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C55A] disabled:opacity-45 text-[#060D1F] font-bold text-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              {isAr ? "إرسال" : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
