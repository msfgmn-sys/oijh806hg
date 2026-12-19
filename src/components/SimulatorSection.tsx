import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  BookmarkPlus,
  Bot,
  Check,
  FileText,
  GitCompare,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { GOVERNORATES, PROBLEMS, SECTORS, SOLUTIONS } from "../data/database";
import { tx, UI_COPY } from "../data/translations";
import {
  Language,
  SavedScenario,
  SimulationInput,
  SimulationResult,
} from "../types/platform";
import { runSimulation } from "../utils/simulationEngine";

interface SimulatorSectionProps {
  language: Language;
  simInput: SimulationInput;
  onChangeInput: (next: SimulationInput) => void;
  savedScenarios: SavedScenario[];
  onSaveScenario: (label: string, result: SimulationResult) => void;
  onDeleteScenario: (id: string) => void;
  onLoadScenario: (scenario: SavedScenario) => void;
  onExplainWithAi: (result: SimulationResult) => void;
  onOpenReport: () => void;
}

export const SimulatorSection: React.FC<SimulatorSectionProps> = ({
  language,
  simInput,
  onChangeInput,
  savedScenarios,
  onSaveScenario,
  onDeleteScenario,
  onLoadScenario,
  onExplainWithAi,
  onOpenReport,
}) => {
  const isAr = language === "ar";
  const [scenarioLabel, setScenarioLabel] = useState("");
  const [compareScenarioId, setCompareScenarioId] = useState<string>("");
  const [saveFeedback, setSaveFeedback] = useState(false);

  const sectorProblems = useMemo(
    () => PROBLEMS.filter((p) => p.sectorId === simInput.sectorId),
    [simInput.sectorId]
  );

  // Show solutions prioritizing the selected sector + matching cross-sector solutions
  const availableSolutions = useMemo(() => {
    const inSector = SOLUTIONS.filter((s) => s.sectorId === simInput.sectorId);
    const cross = SOLUTIONS.filter(
      (s) => s.sectorId !== simInput.sectorId && s.problemIds.includes(simInput.problemId)
    );
    return [...inSector, ...cross];
  }, [simInput.sectorId, simInput.problemId]);

  const result = useMemo(() => runSimulation(simInput), [simInput]);

  const compareScenario = useMemo(
    () => savedScenarios.find((s) => s.id === compareScenarioId) ?? null,
    [savedScenarios, compareScenarioId]
  );

  const trajectoryChartData = useMemo(() => {
    return result.trajectory.map((pt, idx) => ({
      year: pt.year,
      baseline: pt.baseline,
      projected: pt.projected,
      compareB: compareScenario?.result.trajectory[idx]?.projected ?? undefined,
    }));
  }, [result, compareScenario]);

  const radarData = useMemo(
    () => [
      { axis: isAr ? "البيئة" : "Environment", value: result.environmentalImpact },
      { axis: isAr ? "الاقتصاد" : "Economy", value: result.economicImpact },
      { axis: isAr ? "المجتمع" : "Social", value: result.socialImpact },
      {
        axis: isAr ? "المياه" : "Water",
        value: Math.min(98, Math.round(35 + result.waterSavedPct * 1.15)),
      },
      {
        axis: isAr ? "خفض الكربون" : "Carbon Cut",
        value: Math.min(98, Math.round(35 + result.emissionsCutPct * 1.05)),
      },
      {
        axis: isAr ? "كفاءة التكلفة" : "Cost Eff.",
        value: Math.min(98, Math.round(result.costEfficiencyRatio * 14)),
      },
    ],
    [result, isAr]
  );

  const comparisonBarData = useMemo(() => {
    const rows = [
      {
        name: isAr ? "الوضع الأساسي" : "Baseline",
        score: result.baselineScore,
      },
      {
        name: isAr ? "السيناريو الحالي" : "Active Scenario",
        score: result.projectedScore,
      },
    ];
    if (compareScenario) {
      rows.push({
        name: compareScenario.label.slice(0, 18),
        score: compareScenario.result.projectedScore,
      });
    }
    return rows;
  }, [result, compareScenario, isAr]);

  const handleSectorChange = (sectorId: string) => {
    const firstProb = PROBLEMS.find((p) => p.sectorId === sectorId) ?? PROBLEMS[0];
    const firstSol = SOLUTIONS.find((s) => s.sectorId === sectorId) ?? SOLUTIONS[0];
    onChangeInput({
      ...simInput,
      sectorId,
      problemId: firstProb.id,
      solutionIds: [firstSol.id],
    });
  };

  const handleToggleSolution = (solId: string) => {
    const exists = simInput.solutionIds.includes(solId);
    let next: string[];
    if (exists) {
      next = simInput.solutionIds.length > 1 ? simInput.solutionIds.filter((id) => id !== solId) : simInput.solutionIds;
    } else {
      next = [...simInput.solutionIds.slice(0, 3), solId];
    }
    onChangeInput({ ...simInput, solutionIds: next });
  };

  const handleSave = () => {
    const fallbackLabel = `${tx(result.governorateName, language)} · ${tx(
      result.sectorName,
      language
    )} (${simInput.investmentLevelPct}%)`;
    onSaveScenario(scenarioLabel.trim() || fallbackLabel, result);
    setScenarioLabel("");
    setSaveFeedback(true);
    window.setTimeout(() => setSaveFeedback(false), 1800);
  };

  const handleReset = () => {
    onChangeInput({
      governorateId: "ismailia",
      sectorId: "water",
      problemId: "p_water_loss",
      solutionIds: ["s_drip_iot"],
      investmentLevelPct: 100,
      durationYears: 5,
    });
    setCompareScenarioId("");
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "محاكي المستقبل التنموي 2035" : "Future Development Simulator 2035"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAr
              ? "جرّب تركيبات مختلفة من الحلول ومستوى الاستثمار والمدة الزمنية ولاحظ تغيّر النتائج لحظياً"
              : "Combine solutions, funding levels, and horizons to compute real-time modeled trajectories"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onExplainWithAi(result)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C55A] text-[#060D1F] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bot className="w-4 h-4" />
            {isAr ? "فسّر النتائج بـ EGYPT AI" : "Explain with EGYPT AI"}
          </button>
          <button
            type="button"
            onClick={onOpenReport}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-200 border border-slate-600/40 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-[#D4AF37]" />
            {isAr ? "إدراج في التقرير" : "Open in Report"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-300 border border-slate-700/50 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isAr ? "إعادة ضبط" : "Reset"}
          </button>
        </div>
      </div>

      {/* Scientific Honesty Banner */}
      <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#132445]/60 border border-[#D4AF37]/30 text-xs text-slate-200">
        <AlertTriangle className="w-4 h-4 text-[#F0D784] shrink-0 mt-0.5" />
        <p className="leading-relaxed">{tx(UI_COPY.simulatorDisclaimer, language)}</p>
      </div>

      {/* Main Split: Controls Panel + Results Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Controls Column */}
        <div className="xl:col-span-4 glass-panel rounded-2xl p-5 space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isAr ? "1. المحافظة" : "1. Governorate"}
              </label>
              <select
                value={simInput.governorateId}
                onChange={(e) => onChangeInput({ ...simInput, governorateId: e.target.value })}
                className="w-full bg-[#060D1F] border border-slate-700/60 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                {GOVERNORATES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {tx(g.name, language)}
                    {g.isPilot ? (isAr ? " (نموذج البداية)" : " (Pilot)") : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isAr ? "2. القطاع التنموي" : "2. Development Sector"}
              </label>
              <select
                value={simInput.sectorId}
                onChange={(e) => handleSectorChange(e.target.value)}
                className="w-full bg-[#060D1F] border border-slate-700/60 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {tx(s.name, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {isAr ? "3. المشكلة المستهدفة" : "3. Target Challenge"}
              </label>
              <select
                value={simInput.problemId}
                onChange={(e) => onChangeInput({ ...simInput, problemId: e.target.value })}
                className="w-full bg-[#060D1F] border border-slate-700/60 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              >
                {sectorProblems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {tx(p.title, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  {isAr ? "4. الحلول المقترحة (اختر 1–4)" : "4. Proposed Solutions (pick 1–4)"}
                </label>
                <span className="text-[11px] font-mono text-[#D4AF37]">
                  {simInput.solutionIds.length}/4
                </span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {availableSolutions.map((sol) => {
                  const selected = simInput.solutionIds.includes(sol.id);
                  return (
                    <button
                      key={sol.id}
                      type="button"
                      onClick={() => handleToggleSolution(sol.id)}
                      className={`w-full text-start p-3 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? "bg-[#D4AF37]/14 border-[#D4AF37] text-white"
                          : "bg-[#060D1F]/70 border-slate-700/50 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold leading-snug">
                          {tx(sol.title, language)}
                        </span>
                        <span
                          className={`w-4 h-4 rounded shrink-0 flex items-center justify-center border mt-0.5 ${
                            selected
                              ? "bg-[#D4AF37] border-[#D4AF37] text-[#060D1F]"
                              : "border-slate-500"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                        {isAr ? "تكلفة مرجعية:" : "Base cost:"} {sol.baseCostMEgp}{" "}
                        {isAr ? "م.ج" : "M EGP"} · {isAr ? "وفر مياه" : "Water"} {sol.waterSavedPct}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Investment Slider */}
            <div className="pt-2 border-t border-slate-700/40 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">
                  {isAr ? "5. مستوى الاستثمار والتمويل" : "5. Investment Intensity"}
                </label>
                <span className="font-mono tabular-nums font-bold text-[#F0D784]">
                  {simInput.investmentLevelPct}%
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={200}
                step={5}
                value={simInput.investmentLevelPct}
                onChange={(e) =>
                  onChangeInput({ ...simInput, investmentLevelPct: Number(e.target.value) })
                }
                className="egypt-slider w-full"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>20%</span>
                <span>100%</span>
                <span>200%</span>
              </div>
            </div>

            {/* Duration Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">
                  {isAr ? "6. مدة تنفيذ السيناريو" : "6. Implementation Horizon"}
                </label>
                <span className="font-mono tabular-nums font-bold text-sky-300">
                  {simInput.durationYears} {isAr ? "سنوات" : "years"}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={simInput.durationYears}
                onChange={(e) =>
                  onChangeInput({ ...simInput, durationYears: Number(e.target.value) })
                }
                className="egypt-slider w-full"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                <span>2</span>
                <span>6</span>
                <span>10</span>
              </div>
            </div>

            {/* Save Scenario */}
            <div className="pt-3 border-t border-slate-700/40 space-y-2">
              <input
                type="text"
                value={scenarioLabel}
                onChange={(e) => setScenarioLabel(e.target.value)}
                placeholder={
                  isAr ? "اسم السيناريو (اختياري)..." : "Scenario name (optional)..."
                }
                className="w-full bg-[#060D1F] border border-slate-700/50 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]"
              />
              <button
                type="button"
                onClick={handleSave}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#132445] hover:bg-[#1B315D] text-[#F0D784] border border-[#D4AF37]/35 text-xs font-bold transition-colors cursor-pointer"
              >
                {saveFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    {isAr ? "تم الحفظ للمقارنة!" : "Saved for comparison!"}
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4" />
                    {isAr ? "حفظ السيناريو في السجل المحلي" : "Save Scenario Locally"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Results Column */}
        <div className="xl:col-span-8 space-y-6">
          {/* Top KPI Outcomes */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAr ? "الوضع الأساسي" : "Baseline Index"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-200 mt-1">
                {result.baselineScore}
                <span className="text-xs text-slate-500 font-normal">/100</span>
              </div>
            </div>
            <div className="glass-panel-gold rounded-xl p-4">
              <div className="text-xs text-[#F0D784]">
                {isAr ? "بعد الحل الافتراضي" : "Projected Index"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784] mt-1">
                {result.projectedScore}
                <span className="text-xs text-emerald-300 font-semibold ms-1.5">
                  +{result.deltaPoints}
                </span>
              </div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAr ? "التكلفة التقديرية" : "Est. Cost"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
                {result.estimatedCostMEgp.toLocaleString()}
                <span className="text-xs text-slate-400 font-normal ms-1">
                  {isAr ? "م.ج" : "M"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {isAr ? "استرداد:" : "Payback:"} ~{result.estimatedPaybackYears}{" "}
                {isAr ? "سنة" : "yr"}
              </div>
            </div>
            <div className="glass-panel rounded-xl p-4">
              <div className="text-xs text-slate-400">
                {isAr ? "فرص عمل تقديرية" : "Est. Jobs"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
                {result.estimatedJobs.toLocaleString()}
              </div>
              <div className="text-[11px] text-sky-300 mt-0.5 font-mono">
                {isAr ? "مياه" : "Water"} -{result.waterSavedPct}% · CO₂ -
                {result.emissionsCutPct}%
              </div>
            </div>
          </div>

          {/* Trajectory AreaChart 2026-2035 */}
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  {isAr
                    ? "المسار التقديري حتى عام 2035 (منحنى التبني اللوجستي)"
                    : "Projected Trajectory through 2035 (Logistic Adoption)"}
                </h2>
                <p className="text-xs text-slate-400">
                  {tx(result.governorateName, language)} · {tx(result.sectorName, language)}
                </p>
              </div>
              {savedScenarios.length > 0 && (
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#D4AF37]" />
                  <select
                    value={compareScenarioId}
                    onChange={(e) => setCompareScenarioId(e.target.value)}
                    aria-label={isAr ? "مقارنة بسيناريو محفوظ" : "Compare with saved scenario"}
                    className="bg-[#060D1F] border border-slate-700/60 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="">
                      {isAr ? "بدون سيناريو مقارن" : "No comparison"}
                    </option>
                    {savedScenarios.map((sc) => (
                      <option key={sc.id} value={sc.id}>
                        {sc.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trajectoryChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.38} />
                      <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="skyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="year" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <YAxis domain={[20, 100]} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B152B",
                      borderColor: "rgba(212,175,55,0.4)",
                      borderRadius: "10px",
                      color: "#F8FAFC",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="baseline"
                    name={isAr ? "الوضع الأساسي" : "Baseline"}
                    stroke="#64748B"
                    strokeDasharray="5 4"
                    fill="transparent"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="projected"
                    name={isAr ? "السيناريو الحالي" : "Current Scenario"}
                    stroke="#D4AF37"
                    fill="url(#goldFill)"
                    strokeWidth={2.5}
                  />
                  {compareScenario && (
                    <Area
                      type="monotone"
                      dataKey="compareB"
                      name={`${isAr ? "مقارنة:" : "Compare:"} ${compareScenario.label}`}
                      stroke="#38BDF8"
                      fill="url(#skyFill)"
                      strokeWidth={2}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar + Comparison Bar Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <h3 className="text-sm font-bold text-white">
                {isAr ? "الأثر البيئي والاقتصادي والاجتماعي" : "Triple-Impact Profile"}
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(148,163,184,0.2)" />
                    <PolarAngleAxis dataKey="axis" tick={{ fill: "#CBD5E1", fontSize: 11 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      dataKey="value"
                      stroke="#D4AF37"
                      fill="#D4AF37"
                      fillOpacity={0.28}
                      strokeWidth={2}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B152B",
                        borderColor: "rgba(212,175,55,0.4)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2">
              <h3 className="text-sm font-bold text-white">
                {isAr ? "مقارنة السيناريوهات" : "Scenario Score Comparison"}
              </h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonBarData} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="name" tick={{ fill: "#CBD5E1", fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B152B",
                        borderColor: "rgba(212,175,55,0.4)",
                        borderRadius: "8px",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="score" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Assumptions Note */}
          <div className="text-xs text-slate-400 leading-relaxed px-1">
            {tx(result.assumptionsNote, language)}
          </div>

          {/* Saved Scenarios List */}
          {savedScenarios.length > 0 && (
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-white">
                {isAr ? "السيناريوهات المحفوظة للمقارنة" : "Saved Scenarios"} ({savedScenarios.length})
              </h3>
              <div className="divide-y divide-slate-800/70">
                {savedScenarios.map((sc) => (
                  <div
                    key={sc.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{sc.label}</div>
                      <div className="text-xs text-slate-400 font-mono tabular-nums">
                        {sc.result.baselineScore} → {sc.result.projectedScore} (+
                        {sc.result.deltaPoints}) · {sc.result.estimatedCostMEgp}{" "}
                        {isAr ? "م.ج" : "M EGP"} · {sc.input.durationYears}{" "}
                        {isAr ? "سنوات" : "yrs"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadScenario(sc)}
                        className="px-3 py-1.5 rounded-lg bg-[#132445] hover:bg-[#1B315D] text-xs text-slate-200 transition-colors cursor-pointer"
                      >
                        {isAr ? "تحميل" : "Load"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareScenarioId(sc.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-xs text-[#F0D784] transition-colors cursor-pointer"
                      >
                        {isAr ? "مقارنة" : "Compare"}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScenario(sc.id)}
                        aria-label={isAr ? "حذف السيناريو" : "Delete scenario"}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
