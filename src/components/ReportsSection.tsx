import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Download, FileSpreadsheet, Printer } from "lucide-react";
import { DATA_SOURCES, GOVERNORATES } from "../data/database";
import { avgGovScore, tx, UI_COPY } from "../data/translations";
import { Language, SavedScenario, SimulationResult } from "../types/platform";

interface ReportsSectionProps {
  language: Language;
  latestSimulation: SimulationResult;
  savedScenarios: SavedScenario[];
}

export const ReportsSection: React.FC<ReportsSectionProps> = ({
  language,
  latestSimulation,
  savedScenarios,
}) => {
  const isAr = language === "ar";
  const [selectedGovIds, setSelectedGovIds] = useState<string[]>([
    "ismailia",
    "port_said",
    "suez",
    "aswan",
  ]);

  const comparedGovs = useMemo(
    () => GOVERNORATES.filter((g) => selectedGovIds.includes(g.id)),
    [selectedGovIds]
  );

  const comparisonChart = useMemo(() => {
    return [
      {
        sector: isAr ? "المياه" : "Water",
        ...Object.fromEntries(comparedGovs.map((g) => [g.id, g.metrics.waterEfficiency])),
      },
      {
        sector: isAr ? "الطاقة النظيفة" : "Clean Energy",
        ...Object.fromEntries(comparedGovs.map((g) => [g.id, g.metrics.cleanEnergy])),
      },
      {
        sector: isAr ? "البنية التحتية" : "Infrastructure",
        ...Object.fromEntries(comparedGovs.map((g) => [g.id, g.metrics.infrastructure])),
      },
      {
        sector: isAr ? "الزراعة" : "Agriculture",
        ...Object.fromEntries(comparedGovs.map((g) => [g.id, g.metrics.agriculture])),
      },
      {
        sector: isAr ? "الخدمات" : "Services",
        ...Object.fromEntries(comparedGovs.map((g) => [g.id, g.metrics.publicServices])),
      },
    ];
  }, [comparedGovs, isAr]);

  const barPalette = ["#D4AF37", "#38BDF8", "#34D399", "#F472B6"];

  const toggleGov = (id: string) => {
    setSelectedGovIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadCsv = () => {
    const headers = [
      "Governorate",
      "Region",
      "Water",
      "CleanEnergy",
      "Infrastructure",
      "Agriculture",
      "Services",
      "Economy",
      "Average",
      "DataType",
    ];
    const rows = comparedGovs.map((g) => [
      `"${tx(g.name, language)}"`,
      `"${tx(g.regionLabel, language)}"`,
      g.metrics.waterEfficiency,
      g.metrics.cleanEnergy,
      g.metrics.infrastructure,
      g.metrics.agriculture,
      g.metrics.publicServices,
      g.metrics.economicVitality,
      avgGovScore(g.metrics),
      g.dataTag,
    ]);
    // UTF-8 BOM ensures Excel opens Arabic cleanly
    const csv = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `egypt-2035-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJson = () => {
    const payload = {
      platform: "EGYPT 2035 AI",
      exportedAt: new Date().toISOString(),
      disclaimer: tx(UI_COPY.illustrativeNotice, language),
      activeSimulation: latestSimulation,
      comparedGovernorates: comparedGovs,
      savedScenariosCount: savedScenarios.length,
      sources: DATA_SOURCES,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `egypt-2035-report-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const todayStr = new Date().toLocaleDateString(isAr ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Screen Header & Export Actions */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "التقارير الوطنية التفاعلية" : "National Interactive Reports"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAr
              ? "مقارنة المحافظات، توثيق نتائج المحاكاة، سجل المصادر، وتصدير PDF عربي واضح"
              : "Compare governorates, document simulation runs, cite sources, and export clean PDFs"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C55A] text-[#060D1F] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            {isAr ? "طباعة / تصدير PDF" : "Print / Export PDF"}
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-200 border border-slate-600/40 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
            CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-200 border border-slate-600/40 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-sky-300" />
            JSON
          </button>
        </div>
      </div>

      {/* Governorate Selector for Comparison */}
      <div className="no-print glass-panel rounded-2xl p-4 space-y-2.5">
        <div className="text-xs font-semibold text-slate-300">
          {isAr ? "اختر حتى 4 محافظات للمقارنة:" : "Select up to 4 governorates to compare:"}
        </div>
        <div className="flex flex-wrap gap-2">
          {GOVERNORATES.slice(0, 14).map((g) => {
            const active = selectedGovIds.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGov(g.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#D4AF37] text-[#060D1F] border-[#D4AF37]"
                    : "bg-[#060D1F]/70 text-slate-300 border-slate-700/50 hover:border-slate-500"
                }`}
              >
                {tx(g.name, language)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Printable Institutional Report Document */}
      <div className="space-y-6">
        {/* Print-only Letterhead */}
        <div className="hidden print-only border-b-2 border-slate-800 pb-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                EGYPT 2035 AI — مصر تصنع المستقبل
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                {tx(UI_COPY.competitionTag, language)}
              </p>
            </div>
            <div className="text-xs text-slate-600 text-end">
              <div>{isAr ? "تاريخ الإصدار:" : "Report Date:"} {todayStr}</div>
              <div>{isAr ? "النوع: تقرير محاكاة استرشادي" : "Type: Illustrative Simulation Report"}</div>
            </div>
          </div>
        </div>

        {/* Active Simulation Summary */}
        <section className="glass-panel-gold print-surface print-break-inside-avoid rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/40 pb-3">
            <h2 className="text-lg font-bold text-white print-text-dark">
              {isAr ? "1. ملخص سيناريو المحاكاة النشط" : "1. Active Simulation Scenario Summary"}
            </h2>
            <span className="text-xs text-[#F0D784] print-text-muted">
              {todayStr} · {isAr ? "بيانات افتراضية" : "Illustrative"}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-400 print-text-muted">{isAr ? "المحافظة" : "Governorate"}</div>
              <div className="font-bold text-white print-text-dark mt-0.5">{tx(latestSimulation.governorateName, language)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 print-text-muted">{isAr ? "القطاع التنموي" : "Sector"}</div>
              <div className="font-bold text-white print-text-dark mt-0.5">{tx(latestSimulation.sectorName, language)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 print-text-muted">{isAr ? "تغير المؤشر" : "Index Shift"}</div>
              <div className="font-bold font-mono tabular-nums text-[#F0D784] print-text-dark mt-0.5">
                {latestSimulation.baselineScore} → {latestSimulation.projectedScore} (+{latestSimulation.deltaPoints})
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 print-text-muted">{isAr ? "التكلفة التقديرية" : "Est. Cost"}</div>
              <div className="font-bold font-mono tabular-nums text-white print-text-dark mt-0.5">
                {latestSimulation.estimatedCostMEgp.toLocaleString()} {isAr ? "م.ج" : "M EGP"}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-300 print-text-muted space-y-1 pt-2 border-t border-slate-700/30">
            <div>
              <strong>{isAr ? "المشكلة المستهدفة:" : "Challenge:"}</strong>{" "}
              {tx(latestSimulation.problemName, language)}
            </div>
            <div>
              <strong>{isAr ? "الحلول المختارة:" : "Solutions:"}</strong>{" "}
              {latestSimulation.solutionNames.map((n) => tx(n, language)).join(" · ")}
            </div>
            <div className="text-slate-400 print-text-muted pt-1">
              {tx(latestSimulation.assumptionsNote, language)}
            </div>
          </div>
        </section>

        {/* Cross-Governorate Comparison Chart + Table */}
        <section className="glass-panel print-surface print-break-inside-avoid rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white print-text-dark">
            {isAr ? "2. مقارنة مؤشرات المحافظات المختارة" : "2. Cross-Governorate Benchmark Comparison"}
          </h2>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChart} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="sector" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B152B",
                    borderColor: "rgba(212,175,55,0.4)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {comparedGovs.map((g, idx) => (
                  <Bar
                    key={g.id}
                    dataKey={g.id}
                    name={tx(g.name, language)}
                    fill={barPalette[idx % barPalette.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-700/50 text-slate-400 print-text-muted">
                  <th className="py-2.5 px-3 text-start">{isAr ? "المحافظة" : "Governorate"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "المياه" : "Water"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "الطاقة" : "Energy"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "البنية التحتية" : "Infra"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "الزراعة" : "Agri"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "الخدمات" : "Services"}</th>
                  <th className="py-2.5 px-3 text-start">{isAr ? "المتوسط" : "Avg"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {comparedGovs.map((g) => (
                  <tr key={g.id}>
                    <td className="py-2.5 px-3 font-semibold text-white print-text-dark">{tx(g.name, language)}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300 print-text-dark">{g.metrics.waterEfficiency}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300 print-text-dark">{g.metrics.cleanEnergy}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300 print-text-dark">{g.metrics.infrastructure}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300 print-text-dark">{g.metrics.agriculture}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300 print-text-dark">{g.metrics.publicServices}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-[#F0D784] print-text-dark">
                      {avgGovScore(g.metrics)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sources, Dates & Assumptions Registry */}
        <section className="glass-panel print-surface print-break-inside-avoid rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-white print-text-dark">
            {isAr ? "3. سجل المصادر والتواريخ والافتراضات العلمية" : "3. Data Sources, Dates & Assumptions Registry"}
          </h2>

          <div className="divide-y divide-slate-800/70 text-xs">
            {DATA_SOURCES.map((src) => (
              <div key={src.id} className="py-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-white print-text-dark text-sm">
                    {tx(src.dataset, language)}
                  </span>
                  <span className="font-mono text-slate-400 print-text-muted">
                    {src.dateLabel} ·{" "}
                    {src.confidence === "illustrative"
                      ? isAr
                        ? "بيانات افتراضية"
                        : "Illustrative Data"
                      : src.confidence === "reference_estimate"
                      ? isAr
                        ? "مرجع جغرافي"
                        : "Geo Reference"
                      : isAr
                      ? "افتراض نمذجة"
                      : "Model Assumption"}
                  </span>
                </div>
                <div className="text-[#F0D784] print-text-muted">
                  {tx(src.sourceName, language)}
                </div>
                <p className="text-slate-300 print-text-muted leading-relaxed">
                  {tx(src.notes, language)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
