import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Compass, MapPin, Search, Sliders } from "lucide-react";
import { GOVERNORATES, ISMAILIA_DISTRICTS, SECTORS } from "../data/database";
import { avgGovScore, tx, UI_COPY } from "../data/translations";
import { GovernorateMetrics, Language, RegionId } from "../types/platform";
import { EgyptMapView } from "./EgyptMapView";

interface SmartMapSectionProps {
  language: Language;
  selectedGovId: string;
  onSelectGov: (govId: string) => void;
  onSimulateGov: (govId: string) => void;
}

type MetricOption = "average" | keyof GovernorateMetrics;

export const SmartMapSection: React.FC<SmartMapSectionProps> = ({
  language,
  selectedGovId,
  onSelectGov,
  onSimulateGov,
}) => {
  const isAr = language === "ar";
  const [metricKey, setMetricKey] = useState<MetricOption>("average");
  const [regionFilter, setRegionFilter] = useState<RegionId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const selectedGov =
    GOVERNORATES.find((g) => g.id === selectedGovId) ?? GOVERNORATES[0];

  const filteredGovernorates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GOVERNORATES.filter((g) => {
      const regionMatch = regionFilter === "all" || g.region === regionFilter;
      const textMatch =
        !q ||
        g.name.ar.toLowerCase().includes(q) ||
        g.name.en.toLowerCase().includes(q) ||
        g.regionLabel.ar.toLowerCase().includes(q) ||
        g.regionLabel.en.toLowerCase().includes(q);
      return regionMatch && textMatch;
    });
  }, [regionFilter, searchQuery]);

  const metricChartData = SECTORS.map((sec) => ({
    sector: tx(sec.name, language),
    value: selectedGov.metrics[sec.metricKey],
  }));

  const metricTabs: { id: MetricOption; label: string }[] = [
    { id: "average", label: isAr ? "المؤشر العام" : "Overall Avg" },
    { id: "waterEfficiency", label: isAr ? "المياه" : "Water" },
    { id: "cleanEnergy", label: isAr ? "الطاقة النظيفة" : "Clean Energy" },
    { id: "infrastructure", label: isAr ? "البنية التحتية" : "Infrastructure" },
    { id: "agriculture", label: isAr ? "الزراعة" : "Agriculture" },
    { id: "publicServices", label: isAr ? "الخدمات" : "Services" },
  ];

  const regions: { id: RegionId | "all"; label: string }[] = [
    { id: "all", label: isAr ? "كل الأقاليم" : "All Regions" },
    { id: "canal", label: isAr ? "إقليم القناة" : "Suez Canal" },
    { id: "delta", label: isAr ? "الدلتا" : "Delta" },
    { id: "greater_cairo", label: isAr ? "القاهرة الكبرى" : "Greater Cairo" },
    { id: "north_coast", label: isAr ? "الساحل الشمالي" : "North Coast" },
    { id: "upper_egypt", label: isAr ? "الصعيد" : "Upper Egypt" },
    { id: "sinai_redsea", label: isAr ? "سيناء والبحر الأحمر" : "Sinai & Red Sea" },
    { id: "frontier", label: isAr ? "الحدودية" : "Frontier" },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Layer Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "الخريطة الذكية لمصر" : "Smart Geographic Map of Egypt"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAr
              ? "اضغط على أي محافظة لعرض ملفها التنموي والتحديات والموارد · مؤشرات افتراضية تعليمية"
              : "Click any governorate to inspect resources, challenges & readiness indices · illustrative values"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B152B] border border-slate-700/40">
          {metricTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMetricKey(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                metricKey === tab.id
                  ? "bg-[#D4AF37] text-[#060D1F]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Real Leaflet Map + Governorate Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <EgyptMapView
            language={language}
            selectedGovId={selectedGov.id}
            onSelectGov={onSelectGov}
            metricKey={metricKey}
            heightClass="h-[520px]"
            initialFocus="egypt"
          />

          {/* Search & quick selector list */}
          <div className="glass-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 ${
                    isAr ? "right-3" : "left-3"
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isAr ? "ابحث عن محافظة..." : "Search governorate..."}
                  className={`w-full bg-[#060D1F] border border-slate-700/50 rounded-lg py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#D4AF37]/60 ${
                    isAr ? "pr-9 pl-3" : "pl-9 pr-3"
                  }`}
                />
              </div>
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value as RegionId | "all")}
                aria-label={isAr ? "تصفية حسب الإقليم" : "Filter by region"}
                className="bg-[#060D1F] border border-slate-700/50 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-[#D4AF37]/60"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="max-h-44 overflow-y-auto flex flex-wrap gap-2">
              {filteredGovernorates.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  {isAr ? "لا توجد محافظات مطابقة للبحث." : "No matching governorates found."}
                </p>
              ) : (
                filteredGovernorates.map((g) => {
                  const active = g.id === selectedGov.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onSelectGov(g.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? "bg-[#D4AF37] text-[#060D1F] border-[#D4AF37]"
                          : "bg-[#060D1F]/70 text-slate-300 border-slate-700/50 hover:border-[#D4AF37]/50 hover:text-white"
                      }`}
                    >
                      {tx(g.name, language)}
                      {g.isPilot ? (isAr ? " · نموذج" : " · Pilot") : ""}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Governorate Detail Panel */}
        <div className="xl:col-span-5 glass-panel-gold rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-[#F0D784] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {tx(selectedGov.regionLabel, language)}
                {selectedGov.isPilot && (
                  <span>· {isAr ? "نموذج البداية" : "Pilot Model"}</span>
                )}
              </div>
              <h2 className="text-2xl font-bold text-white mt-1">
                {tx(selectedGov.name, language)}
              </h2>
            </div>
            <div className="text-end shrink-0">
              <div className="text-xs text-slate-400">
                {isAr ? "المتوسط" : "Average"}
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784]">
                {avgGovScore(selectedGov.metrics)}
              </div>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {tx(selectedGov.summary, language)}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-700/40 py-3">
            <div>
              <span className="text-slate-400 block">
                {isAr ? "السكان (تقدير افتراضي)" : "Population (Est.)"}
              </span>
              <span className="text-white font-mono tabular-nums font-semibold text-sm">
                {(selectedGov.populationThousandsEst / 1000).toFixed(2)}{" "}
                {isAr ? "مليون" : "M"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">
                {isAr ? "المساحة التقريبية" : "Approx. Area"}
              </span>
              <span className="text-white font-mono tabular-nums font-semibold text-sm">
                {selectedGov.areaKm2Approx.toLocaleString()} {isAr ? "كم²" : "km²"}
              </span>
            </div>
          </div>

          {/* Sector readiness Bar Chart */}
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metricChartData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis
                  dataKey="sector"
                  type="category"
                  width={118}
                  tick={{ fill: "#E2E8F0", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B152B",
                    borderColor: "rgba(212,175,55,0.4)",
                    borderRadius: "8px",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="value" fill="#D4AF37" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <h3 className="font-bold text-emerald-300">
                {isAr ? "الموارد والمزايا" : "Key Resources"}
              </h3>
              <ul className="space-y-1.5 text-slate-300">
                {selectedGov.keyResources.map((res, idx) => (
                  <li key={idx} className="leading-snug">
                    • {tx(res, language)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-amber-300">
                {isAr ? "التحديات ذات الأولوية" : "Priority Challenges"}
              </h3>
              <ul className="space-y-1.5 text-slate-300">
                {selectedGov.keyChallenges.map((ch, idx) => (
                  <li key={idx} className="leading-snug">
                    • {tx(ch, language)}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSimulateGov(selectedGov.id)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E5C55A] text-[#060D1F] font-bold text-sm transition-colors cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            {tx(UI_COPY.simulateGov, language)} — {tx(selectedGov.name, language)}
          </button>
        </div>
      </div>

      {/* Deep District Table for Ismailia Pilot */}
      {selectedGov.id === "ismailia" && (
        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#D4AF37]" />
              <h2 className="text-lg font-bold text-white">
                {isAr
                  ? "تفاصيل مراكز محافظة الإسماعيلية (بيانات افتراضية قابلة للتحديث)"
                  : "Ismailia Districts Detail (Illustrative Extensible Schema)"}
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              {tx(UI_COPY.illustrativeNotice, language)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50 text-xs text-slate-400">
                  <th className="py-3 px-3 text-start">{isAr ? "المركز / المدينة" : "District"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "السكان (ألف)" : "Pop. (K)"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "المدارس" : "Schools"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "الوحدات الصحية" : "Clinics"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "زمن الوصول (د)" : "Travel Time (m)"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "تغطية المياه %" : "Water Coverage"}</th>
                  <th className="py-3 px-3 text-start">{isAr ? "الطابع الزراعي %" : "Agri Share"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {ISMAILIA_DISTRICTS.map((d) => (
                  <tr key={d.id} className="hover:bg-[#132445]/45 transition-colors">
                    <td className="py-3 px-3 font-semibold text-white">{tx(d.name, language)}</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-300">{d.populationThousandsEst}</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-300">{d.schoolsCountEst}</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-300">{d.clinicsCountEst}</td>
                    <td className="py-3 px-3 font-mono tabular-nums">
                      <span
                        className={
                          d.avgTravelTimeMin >= 27
                            ? "text-amber-300 font-semibold"
                            : "text-emerald-300"
                        }
                      >
                        {d.avgTravelTimeMin} {isAr ? "د" : "m"}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-sky-300">{d.waterCoveragePct}%</td>
                    <td className="py-3 px-3 font-mono tabular-nums text-emerald-300">{d.agriSharePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
