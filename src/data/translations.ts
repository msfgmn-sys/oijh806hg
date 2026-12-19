import { Language, NavSection } from "../types/platform";

export const NAV_ITEMS: {
  id: NavSection;
  label: { ar: string; en: string };
  group: "core" | "sectors" | "output";
}[] = [
  { id: "home", label: { ar: "الرئيسية", en: "Overview" }, group: "core" },
  { id: "map", label: { ar: "الخريطة الذكية", en: "Smart Map" }, group: "core" },
  { id: "simulator", label: { ar: "محاكي المستقبل", en: "Future Simulator" }, group: "core" },
  { id: "ai", label: { ar: "EGYPT AI المساعد", en: "EGYPT AI Assistant" }, group: "core" },
  { id: "green", label: { ar: "التنمية الخضراء", en: "Green Egypt" }, group: "sectors" },
  { id: "infrastructure", label: { ar: "البنية التحتية", en: "Infrastructure" }, group: "sectors" },
  { id: "agriculture", label: { ar: "الزراعة الذكية", en: "Smart Agriculture" }, group: "sectors" },
  { id: "services", label: { ar: "الخدمات الذكية", en: "Smart Services" }, group: "sectors" },
  { id: "reports", label: { ar: "التقارير الوطنية", en: "National Reports" }, group: "output" },
];

export const UI_COPY = {
  brandTitle: { ar: "EGYPT 2035 AI", en: "EGYPT 2035 AI" },
  brandSubtitle: { ar: "مصر تصنع المستقبل", en: "Egypt Builds the Future" },
  slogan: {
    ar: "نحلل واقعنا، نحاكي مستقبلنا، ونصنع تنمية أفضل لمصر.",
    en: "Analyzing our reality, simulating our future, building better development for Egypt.",
  },
  competitionTag: {
    ar: "مسابقة «نعم نستطيع» الطلابية · نموذج البداية: محافظة الإسماعيلية",
    en: "Yes We Can Student Competition · Pilot Model: Ismailia Governorate",
  },
  illustrativeNotice: {
    ar: "بيانات افتراضية لأغراض النمذجة التعليمية والمقارنة — ليست إحصاءات رسمية نهائية",
    en: "Illustrative data for educational modeling and comparison — not official statistics",
  },
  simulatorDisclaimer: {
    ar: "تنويه علمي: النتائج التقديرية في هذا المحاكي ليست تنبؤات مؤكدة، وتعتمد دقتها على جودة البيانات الميدانية والافتراضات الرياضية المستخدمة.",
    en: "Scientific Note: Projected outputs are illustrative estimates, not guaranteed forecasts. Accuracy depends on real field data and underlying assumptions.",
  },
  langToggle: { ar: "English", en: "العربية" },
  groupCore: { ar: "النواة التحليلية", en: "Core Platform" },
  groupSectors: { ar: "القطاعات التنموية", en: "Development Modules" },
  groupOutput: { ar: "التوثيق والتقارير", en: "Reports & Data" },
  simulateGov: { ar: "محاكاة هذه المحافظة", en: "Simulate Governorate" },
  focusIsmailia: { ar: "التركيز على الإسماعيلية", en: "Focus Ismailia" },
  viewAllEgypt: { ar: "عرض كل مصر", en: "View All Egypt" },
  darkMap: { ar: "خريطة داكنة", en: "Dark Map" },
  streetMap: { ar: "خريطة شوارع", en: "Street Map" },
};

export function tx(obj: { ar: string; en: string }, lang: Language): string {
  return obj[lang];
}

export function avgGovScore(metrics: {
  waterEfficiency: number;
  cleanEnergy: number;
  infrastructure: number;
  agriculture: number;
  publicServices: number;
  economicVitality: number;
}): number {
  const sum =
    metrics.waterEfficiency +
    metrics.cleanEnergy +
    metrics.infrastructure +
    metrics.agriculture +
    metrics.publicServices +
    metrics.economicVitality;
  return Math.round((sum / 6) * 10) / 10;
}
