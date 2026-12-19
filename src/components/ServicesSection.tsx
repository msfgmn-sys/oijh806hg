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
import { Plus, RotateCcw } from "lucide-react";
import { ISMAILIA_DISTRICTS } from "../data/database";
import { tx, UI_COPY } from "../data/translations";
import { Language } from "../types/platform";
import { EgyptMapView } from "./EgyptMapView";

interface ServicesSectionProps {
  language: Language;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ language }) => {
  const isAr = language === "ar";
  const [addedClinics, setAddedClinics] = useState<Record<string, number>>({});
  const [addedSchools, setAddedSchools] = useState<Record<string, number>>({});

  const districts = useMemo(() => {
    return ISMAILIA_DISTRICTS.map((d) => {
      const extraClinics = addedClinics[d.id] || 0;
      const extraSchools = addedSchools[d.id] || 0;
      const newTravel = Math.max(
        9,
        Math.round((d.avgTravelTimeMin - extraClinics * 3.2 - extraSchools * 1.4) * 10) / 10
      );
      return {
        ...d,
        extraClinics,
        extraSchools,
        totalClinics: d.clinicsCountEst + extraClinics,
        totalSchools: d.schoolsCountEst + extraSchools,
        projectedTravelTime: newTravel,
      };
    });
  }, [addedClinics, addedSchools]);

  const avgBefore =
    Math.round(
      (ISMAILIA_DISTRICTS.reduce((a, d) => a + d.avgTravelTimeMin, 0) /
        ISMAILIA_DISTRICTS.length) *
        10
    ) / 10;
  const avgAfter =
    Math.round(
      (districts.reduce((a, d) => a + d.projectedTravelTime, 0) / districts.length) * 10
    ) / 10;
  const totalAddedClinics = Object.values(addedClinics).reduce((a, b) => a + b, 0);
  const totalAddedSchools = Object.values(addedSchools).reduce((a, b) => a + b, 0);

  const chartData = districts.map((d) => ({
    name: tx(d.name, language),
    before: d.avgTravelTimeMin,
    after: d.projectedTravelTime,
  }));

  const bumpClinic = (id: string) => {
    setAddedClinics((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const bumpSchool = (id: string) => {
    setAddedSchools((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "SMART SERVICES — عدالة الخدمات الذكية" : "SMART SERVICES — Equity & Access"}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {isAr
              ? "اختبر إضافة مدارس ووحدات صحية متنقلة لمراكز الإسماعيلية وقِس أثرها على تقليص زمن الوصول"
              : "Add schools and mobile clinics across Ismailia districts to measure travel-time reductions"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setAddedClinics({});
            setAddedSchools({});
          }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B152B] hover:bg-[#132445] text-slate-300 border border-slate-700/50 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {isAr ? "إعادة الضبط" : "Reset Allocation"}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "متوسط زمن الوصول قبل" : "Avg Travel Before"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-200 mt-1">
            {avgBefore} <span className="text-xs text-slate-400 font-normal">{isAr ? "د" : "min"}</span>
          </div>
        </div>
        <div className="glass-panel-gold rounded-xl p-4">
          <div className="text-xs text-[#F0D784]">{isAr ? "متوسط زمن الوصول بعد" : "Avg Travel After"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784] mt-1">
            {avgAfter} <span className="text-xs text-emerald-300 font-normal ms-1">({Math.round((avgAfter - avgBefore) * 10) / 10})</span>
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "وحدات صحية مضافة" : "Added Clinics"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">+{totalAddedClinics}</div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "مدارس مضافة" : "Added Schools"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-300 mt-1">+{totalAddedSchools}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 glass-panel rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold text-white px-1">
            {isAr ? "خريطة توزيع مراكز الإسماعيلية (شرق وغرب القناة)" : "Ismailia Districts Accessibility Map"}
          </h2>
          <EgyptMapView
            language={language}
            selectedGovId="ismailia"
            showIsmailiaDistricts
            heightClass="h-[360px]"
            initialFocus="ismailia"
          />
          <p className="text-[11px] text-slate-400 px-1">
            {tx(UI_COPY.illustrativeNotice, language)}
          </p>
        </div>

        <div className="xl:col-span-6 glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-white">
            {isAr ? "فجوة زمن الوصول بالمحاور السبعة (دقيقة)" : "Travel-Time Gap Across 7 Districts (min)"}
          </h2>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#CBD5E1", fontSize: 10 }}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B152B",
                    borderColor: "rgba(212,175,55,0.4)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="before" name={isAr ? "الوضع الحالي" : "Baseline"} fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="after" name={isAr ? "بعد التحسين" : "Optimized"} fill="#D4AF37" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Allocation Table */}
      <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50 text-xs text-slate-400">
              <th className="py-3 px-3 text-start">{isAr ? "المركز" : "District"}</th>
              <th className="py-3 px-3 text-start">{isAr ? "المدارس" : "Schools"}</th>
              <th className="py-3 px-3 text-start">{isAr ? "الوحدات الصحية" : "Clinics"}</th>
              <th className="py-3 px-3 text-start">{isAr ? "زمن الوصول المتوقع" : "Projected Time"}</th>
              <th className="py-3 px-3 text-start">{isAr ? "اقتراح تحسين فوري" : "Add Facility"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {districts.map((d) => (
              <tr key={d.id} className="hover:bg-[#132445]/40 transition-colors">
                <td className="py-3 px-3 font-semibold text-white">{tx(d.name, language)}</td>
                <td className="py-3 px-3 font-mono tabular-nums text-sky-300">
                  {d.totalSchools}
                  {d.extraSchools > 0 && <span className="text-emerald-300 ms-1">(+{d.extraSchools})</span>}
                </td>
                <td className="py-3 px-3 font-mono tabular-nums text-emerald-300">
                  {d.totalClinics}
                  {d.extraClinics > 0 && <span className="text-[#F0D784] ms-1">(+{d.extraClinics})</span>}
                </td>
                <td className="py-3 px-3 font-mono tabular-nums">
                  <span className={d.projectedTravelTime >= 25 ? "text-amber-300" : "text-emerald-300"}>
                    {d.projectedTravelTime} {isAr ? "دقيقة" : "min"}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => bumpClinic(d.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D4AF37]/15 hover:bg-[#D4AF37]/30 text-[#F0D784] text-xs font-medium cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      {isAr ? "وحدة صحية" : "Clinic"}
                    </button>
                    <button
                      type="button"
                      onClick={() => bumpSchool(d.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 text-sky-300 text-xs font-medium cursor-pointer transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      {isAr ? "مدرسة" : "School"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
