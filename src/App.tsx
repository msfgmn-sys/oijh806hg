import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bot,
  Compass,
  Droplets,
  Globe,
  Home,
  Leaf,
  Map as MapIcon,
  Menu,
  Sliders,
  Train,
  Users,
  X,
} from "lucide-react";
import { NAV_ITEMS, tx, UI_COPY } from "./data/translations";
import {
  Language,
  NavSection,
  SavedScenario,
  SimulationInput,
  SimulationResult,
} from "./types/platform";
import { runSimulation } from "./utils/simulationEngine";
import { HomeSection } from "./components/HomeSection";
import { SmartMapSection } from "./components/SmartMapSection";
import { SimulatorSection } from "./components/SimulatorSection";
import { AssistantSection } from "./components/AssistantSection";
import { GreenEgyptSection } from "./components/GreenEgyptSection";
import { InfrastructureSection } from "./components/InfrastructureSection";
import { AgricultureSection } from "./components/AgricultureSection";
import { ServicesSection } from "./components/ServicesSection";
import { ReportsSection } from "./components/ReportsSection";

const STORAGE_KEY_SCENARIOS = "egypt_2035_saved_scenarios_v1";

const ICON_MAP: Record<NavSection, React.ElementType> = {
  home: Home,
  map: MapIcon,
  simulator: Sliders,
  ai: Bot,
  green: Leaf,
  infrastructure: Train,
  agriculture: Droplets,
  services: Users,
  reports: BarChart3,
};

export default function App() {
  const [language, setLanguage] = useState<Language>("ar");
  const [activeSection, setActiveSection] = useState<NavSection>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedGovId, setSelectedGovId] = useState("ismailia");
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  const [simInput, setSimInput] = useState<SimulationInput>({
    governorateId: "ismailia",
    sectorId: "water",
    problemId: "p_water_loss",
    solutionIds: ["s_drip_iot", "s_canal_lining"],
    investmentLevelPct: 100,
    durationYears: 6,
  });

  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SCENARIOS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access errors
    }
    return [];
  });

  const latestSimulation = useMemo(() => runSimulation(simInput), [simInput]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCENARIOS, JSON.stringify(savedScenarios));
    } catch {
      // Ignore quota issues
    }
  }, [savedScenarios]);

  const navigate = (section: NavSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSimulateGov = (govId: string) => {
    setSelectedGovId(govId);
    setSimInput((prev) => ({ ...prev, governorateId: govId }));
    navigate("simulator");
  };

  const handleSaveScenario = (label: string, result: SimulationResult) => {
    const newItem: SavedScenario = {
      id: `sc_${Date.now()}`,
      label,
      createdAt: new Date().toISOString(),
      input: { ...result.input, solutionIds: [...result.input.solutionIds] },
      result,
    };
    setSavedScenarios((prev) => [newItem, ...prev.slice(0, 14)]);
  };

  const handleDeleteScenario = (id: string) => {
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const handleLoadScenario = (scenario: SavedScenario) => {
    setSimInput({ ...scenario.input });
    setSelectedGovId(scenario.input.governorateId);
  };

  const handleExplainWithAi = (result: SimulationResult) => {
    const prompt =
      language === "ar"
        ? `فسّر لي نتائج المحاكاة الحالية لمحافظة ${tx(result.governorateName, "ar")} في قطاع ${tx(
            result.sectorName,
            "ar"
          )}: التحسن من ${result.baselineScore} إلى ${result.projectedScore} بتكلفة تقديرية ${
            result.estimatedCostMEgp
          } مليون جنيه خلال ${result.input.durationYears} سنوات. ما أبرز نقاط القوة والمخاطر؟`
        : `Interpret the active simulation for ${tx(result.governorateName, "en")} in ${tx(
            result.sectorName,
            "en"
          )}: index moves from ${result.baselineScore} to ${
            result.projectedScore
          } at an estimated ${result.estimatedCostMEgp}M EGP over ${
            result.input.durationYears
          } years. What are the key trade-offs and risks?`;
    setPendingAiPrompt(prompt);
    navigate("ai");
  };

  const isAr = language === "ar";

  const renderNavGroup = (group: "core" | "sectors" | "output", title: string) => (
    <div className="space-y-1">
      <div className="px-3 text-[11px] font-medium text-slate-500 pb-1">{title}</div>
      {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
        const Icon = ICON_MAP[item.id];
        const active = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => navigate(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? "bg-[#D4AF37]/16 text-[#F0D784] border border-[#D4AF37]/35"
                : "text-slate-300 hover:bg-[#132445]/60 hover:text-white border border-transparent"
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#D4AF37]" : "text-slate-400"}`} />
            <span className="truncate">{tx(item.label, language)}</span>
          </button>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 gap-6">
      <div className="space-y-6 overflow-y-auto">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate("home")}
          className="w-full flex items-center gap-2.5 px-2 text-start cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/18 border border-[#D4AF37]/45 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-[#F0D784]" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-bold tracking-tight text-white whitespace-nowrap">
              {tx(UI_COPY.brandTitle, language)}
            </div>
            <div className="text-[11px] text-[#D4AF37] truncate">
              {tx(UI_COPY.brandSubtitle, language)}
            </div>
          </div>
        </button>

        <nav className="space-y-5">
          {renderNavGroup("core", tx(UI_COPY.groupCore, language))}
          {renderNavGroup("sectors", tx(UI_COPY.groupSectors, language))}
          {renderNavGroup("output", tx(UI_COPY.groupOutput, language))}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <button
          type="button"
          onClick={() => setLanguage((l) => (l === "ar" ? "en" : "ar"))}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-200 border border-slate-700/60 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-4 h-4 text-[#D4AF37]" />
          {tx(UI_COPY.langToggle, language)}
        </button>
        <p className="text-[10px] text-slate-500 text-center leading-snug px-1">
          {isAr
            ? "مسابقة «نعم نستطيع» · نموذج الإسماعيلية"
            : "Yes We Can Competition · Ismailia Pilot"}
        </p>
      </div>
    </div>
  );

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-[#060D1F] text-[#F1F5F9] flex flex-col lg:flex-row"
    >
      {/* Desktop Sidebar */}
      <aside
        className={`no-print hidden lg:block w-64 shrink-0 bg-[#070E20] ${
          isAr ? "border-l" : "border-r"
        } border-slate-800/80 sticky top-0 h-screen`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Compact Header (<= 56px height, respects 15% mobile sticky cap) */}
      <header className="no-print lg:hidden sticky top-0 z-40 h-14 px-4 bg-[#070E20]/95 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate("home")}
          className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Compass className="w-5 h-5 text-[#D4AF37]" />
          <span className="font-bold text-sm text-white">EGYPT 2035 AI</span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage((l) => (l === "ar" ? "en" : "ar"))}
            className="px-2.5 py-1.5 rounded-lg bg-[#0B152B] border border-slate-700/60 text-xs font-semibold text-[#F0D784] cursor-pointer whitespace-nowrap"
          >
            {tx(UI_COPY.langToggle, language)}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={isAr ? "فتح القائمة" : "Toggle menu"}
            className="p-2 rounded-lg bg-[#0B152B] border border-slate-700/60 text-slate-200 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/65"
            />
            <motion.aside
              initial={{ x: isAr ? 280 : -280 }}
              animate={{ x: 0 }}
              exit={{ x: isAr ? 280 : -280 }}
              transition={{ duration: 0.2 }}
              className="relative w-72 max-w-[82vw] h-full bg-[#070E20] border-slate-700/60 shadow-2xl z-10"
            >
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isAr ? "إغلاق القائمة" : "Close menu"}
                className={`absolute top-4 ${isAr ? "left-4" : "right-4"} p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer`}
              >
                <X className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pt-6 pb-8 max-w-[1440px] w-full mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeSection === "home" && (
              <HomeSection
                language={language}
                onNavigate={navigate}
                onSelectGovAndSimulate={handleSimulateGov}
              />
            )}
            {activeSection === "map" && (
              <SmartMapSection
                language={language}
                selectedGovId={selectedGovId}
                onSelectGov={setSelectedGovId}
                onSimulateGov={handleSimulateGov}
              />
            )}
            {activeSection === "simulator" && (
              <SimulatorSection
                language={language}
                simInput={simInput}
                onChangeInput={setSimInput}
                savedScenarios={savedScenarios}
                onSaveScenario={handleSaveScenario}
                onDeleteScenario={handleDeleteScenario}
                onLoadScenario={handleLoadScenario}
                onExplainWithAi={handleExplainWithAi}
                onOpenReport={() => navigate("reports")}
              />
            )}
            {activeSection === "ai" && (
              <AssistantSection
                language={language}
                latestSimulation={latestSimulation}
                pendingPrompt={pendingAiPrompt}
                onClearPendingPrompt={() => setPendingAiPrompt(null)}
              />
            )}
            {activeSection === "green" && <GreenEgyptSection language={language} />}
            {activeSection === "infrastructure" && (
              <InfrastructureSection language={language} />
            )}
            {activeSection === "agriculture" && <AgricultureSection language={language} />}
            {activeSection === "services" && <ServicesSection language={language} />}
            {activeSection === "reports" && (
              <ReportsSection
                language={language}
                latestSimulation={latestSimulation}
                savedScenarios={savedScenarios}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Quiet Institutional Footer */}
        <footer className="no-print mt-10 pt-5 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            EGYPT 2035 AI — {tx(UI_COPY.brandSubtitle, language)} ·{" "}
            {isAr ? "نموذج تعليمي لمسابقة «نعم نستطيع»" : "Yes We Can Educational Model"}
          </div>
          <div>{tx(UI_COPY.illustrativeNotice, language)}</div>
        </footer>
      </main>
    </div>
  );
}
