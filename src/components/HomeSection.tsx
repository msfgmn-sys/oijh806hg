import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  Compass,
  Droplets,
  Leaf,
  Map as MapIcon,
  Sliders,
  Train,
} from "lucide-react";
import { ASSETS, GOVERNORATES, ISMAILIA_DISTRICTS } from "../data/database";
import { avgGovScore, tx, UI_COPY } from "../data/translations";
import { Language, NavSection } from "../types/platform";
import { SafeImage } from "./SafeImage";
import { EgyptMapView } from "./EgyptMapView";

interface HomeSectionProps {
  language: Language;
  onNavigate: (section: NavSection) => void;
  onSelectGovAndSimulate: (govId: string) => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  language,
  onNavigate,
  onSelectGovAndSimulate,
}) => {
  const isAr = language === "ar";
  const ForwardArrow = isAr ? ArrowLeft : ArrowRight;

  const ismailia = GOVERNORATES.find((g) => g.id === "ismailia") ?? GOVERNORATES[0];
  const ismailiaAvg = avgGovScore(ismailia.metrics);
  const nationalAvg =
    Math.round(
      (GOVERNORATES.reduce((a, g) => a + avgGovScore(g.metrics), 0) / GOVERNORATES.length) * 10
    ) / 10;

  const showcaseModules = [
    {
      id: "green" as NavSection,
      image: ASSETS.greenSolar,
      kicker: isAr ? "الطاقة والاستدامة" : "Energy & Sustainability",
      title: isAr ? "التنمية الخضراء" : "Green Egypt",
      desc: isAr
        ? "احسب أثر التوسع في الطاقة الشمسية والرياح وترشيد المياه وإعادة التدوير حتى 2035."
        : "Model solar, wind, water reuse, and waste-to-energy pathways through 2035.",
      icon: Leaf,
    },
    {
      id: "agriculture" as NavSection,
      image: ASSETS.smartAgri,
      kicker: isAr ? "الأمن الغذائي والمياه" : "Food & Water Security",
      title: isAr ? "الزراعة الذكية" : "Smart Agriculture",
      desc: isAr
        ? "حسّن اختيار المحاصيل ونظم الري الدقيق لمزارع الإسماعيلية والدلتا وقس وفورات المياه."
        : "Optimize crop mixes and drip irrigation across Ismailia and Delta farms.",
      icon: Droplets,
    },
    {
      id: "infrastructure" as NavSection,
      image: ASSETS.infrastructure,
      kicker: isAr ? "محور قناة السويس" : "Suez Canal Corridor",
      title: isAr ? "البنية التحتية الذكية" : "Smart Infrastructure",
      desc: isAr
        ? "استكشف الربط بين الموانئ والسكك الحديدية الكهربائية والمناطق الصناعية على خريطة حقيقية."
        : "Explore electrified rail, smart ports, and logistics triangles on a real map.",
      icon: Train,
    },
  ];

  return (
    <div className="space-y-12 pb-8">
      {/* Cinematic Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-[#D4AF37]/25 min-h-[440px] lg:min-h-[500px] flex items-end">
        <SafeImage
          src={ASSETS.heroEgypt}
          alt={
            isAr
              ? "مشهد جوي لقناة السويس وجسر الإسماعيلية وقت الغروب"
              : "Aerial golden-hour view of the Suez Canal and suspension bridge in Ismailia"
          }
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTitle={tx(UI_COPY.brandTitle, language)}
        />
        <div
          className={`absolute inset-0 ${
            isAr
              ? "bg-gradient-to-t from-[#060D1F] via-[#060D1F]/72 to-[#060D1F]/25"
              : "bg-gradient-to-t from-[#060D1F] via-[#060D1F]/75 to-[#060D1F]/25"
          }`}
        />

        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 max-w-4xl space-y-5">
          <div className="text-xs sm:text-sm font-medium text-[#F0D784]/95 tracking-wide">
            {tx(UI_COPY.competitionTag, language)}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-white leading-[1.15] [text-wrap:balance]">
              {tx(UI_COPY.brandTitle, language)}
              <span className="block text-[#E5C55A] mt-1 font-serif font-normal text-2xl sm:text-4xl">
                {tx(UI_COPY.brandSubtitle, language)}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              {tx(UI_COPY.slogan, language)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("simulator")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E5C55A] text-[#060D1F] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sliders className="w-4 h-4" />
              {isAr ? "ابدأ محاكاة المستقبل" : "Launch Future Simulator"}
              <ForwardArrow className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("map")}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B152B]/85 hover:bg-[#132445] text-white border border-slate-500/40 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-[#D4AF37]" />
              {isAr ? "استكشف الخريطة الذكية" : "Explore Smart Map"}
            </button>
            <button
              type="button"
              onClick={() => onNavigate("ai")}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0B152B]/70 hover:bg-[#132445] text-[#F0D784] border border-[#D4AF37]/35 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bot className="w-4 h-4" />
              {isAr ? "اسأل EGYPT AI" : "Ask EGYPT AI"}
            </button>
          </div>
        </div>
      </section>

      {/* Full-width KPI Strip with honest data disclaimer */}
      <section className="space-y-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs text-slate-400">
              {isAr ? "المحافظات المغطاة جغرافياً" : "Mapped Governorates"}
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-white mt-1.5">
              {GOVERNORATES.length}
            </div>
            <div className="text-xs text-[#D4AF37] mt-1">
              {isAr ? "الإسماعيلية كنموذج بداية" : "Ismailia pilot flagship"}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs text-slate-400">
              {isAr ? "متوسط الجاهزية (الإسماعيلية)" : "Ismailia Readiness Avg"}
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#F0D784] mt-1.5">
              {ismailiaAvg}
              <span className="text-sm text-slate-400 font-normal">/100</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {isAr ? "مؤشر افتراضي مركّب" : "Illustrative composite"}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs text-slate-400">
              {isAr ? "المتوسط الوطني الافتراضي" : "National Illustrative Avg"}
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-sky-300 mt-1.5">
              {nationalAvg}
              <span className="text-sm text-slate-400 font-normal">/100</span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {isAr ? "عبر 6 قطاعات تنموية" : "Across 6 dev sectors"}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-5">
            <div className="text-xs text-slate-400">
              {isAr ? "مراكز الإسماعيلية المفصلة" : "Ismailia Districts Modeled"}
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-300 mt-1.5">
              {ISMAILIA_DISTRICTS.length}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {isAr ? "شرق وغرب القناة" : "East & West Canal"}
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400">
          {tx(UI_COPY.illustrativeNotice, language)}
        </p>
      </section>

      {/* Pilot Spotlight + Live Geographic Map Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="relative h-56 sm:h-64 overflow-hidden">
            <SafeImage
              src={ASSETS.ismailiaCanal}
              alt={isAr ? "واجهة الإسماعيلية وبحيرة التمساح" : "Ismailia Lake Timsah waterfront"}
              className="w-full h-full object-cover"
              fallbackTitle={isAr ? "محافظة الإسماعيلية" : "Ismailia Governorate"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B152B] via-[#0B152B]/25 to-transparent" />
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
            <div className="space-y-2.5">
              <div className="text-xs text-[#D4AF37] font-medium">
                {isAr ? "نموذج البداية المتكامل · إقليم القناة" : "Pilot Model · Suez Canal Region"}
              </div>
              <h2 className="text-2xl font-bold text-white">
                {isAr
                  ? "لماذا نبدأ بمحافظة الإسماعيلية؟"
                  : "Why Start with Ismailia Governorate?"}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {tx(ismailia.summary, language)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-700/40">
              <button
                type="button"
                onClick={() => onSelectGovAndSimulate("ismailia")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E5C55A] text-[#060D1F] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-4 h-4" />
                {isAr ? "محاكاة سيناريو للإسماعيلية" : "Simulate Ismailia Scenario"}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("services")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-slate-200 hover:text-[#F0D784] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isAr ? "فحص توزيع الخدمات في 7 مراكز" : "Inspect 7 Districts Services"}
                <ForwardArrow className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">
                {isAr ? "الخريطة الجغرافية الحية لمصر" : "Live Geographic Map of Egypt"}
              </h2>
              <p className="text-xs text-slate-400">
                {isAr
                  ? "إحداثيات حقيقية لـ 27 محافظة ومسار قناة السويس"
                  : "Real coordinates for 27 governorates & Suez Canal"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("map")}
              className="text-xs font-semibold text-[#F0D784] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAr ? "فتح بالحجم الكامل" : "Open Full Map"}
              <ForwardArrow className="w-3.5 h-3.5" />
            </button>
          </div>
          <EgyptMapView
            language={language}
            selectedGovId="ismailia"
            onSelectGov={(id) => onSelectGovAndSimulate(id)}
            heightClass="h-[340px]"
            compact
            initialFocus="egypt"
          />
        </div>
      </section>

      {/* Specialized Interactive Sector Laboratories */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {isAr ? "مختبرات التخطيط التفاعلية" : "Interactive Sector Laboratories"}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {isAr
                ? "أدوات عملية قابلة للتجربة المباشرة وتغيير المدخلات ومقارنة النتائج"
                : "Hands-on tools for testing policy choices and comparing modeled outcomes"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("reports")}
            className="flex items-center gap-1.5 text-sm font-semibold text-[#F0D784] hover:text-[#F8E4A0] transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4" />
            {isAr ? "استعراض التقارير والتصدير PDF" : "Open Reports & PDF Export"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {showcaseModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="group glass-panel rounded-2xl overflow-hidden text-start hover:border-[#D4AF37]/45 transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <SafeImage
                    src={mod.image}
                    alt={mod.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={mod.title}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B152B] via-[#0B152B]/20 to-transparent" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#D4AF37] font-medium flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5" />
                      {mod.kicker}
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-[#F0D784] transition-colors">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{mod.desc}</p>
                  </div>
                  <div className="text-xs font-semibold text-[#F0D784] flex items-center gap-1">
                    {isAr ? "فتح الأداة" : "Open Module"}
                    <ForwardArrow className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
