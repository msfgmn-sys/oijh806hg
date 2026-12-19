import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ASSETS } from "../data/database";
import { tx, UI_COPY } from "../data/translations";
import { Language } from "../types/platform";
import { SafeImage } from "./SafeImage";

interface GreenEgyptSectionProps {
  language: Language;
}

export const GreenEgyptSection: React.FC<GreenEgyptSectionProps> = ({ language }) => {
  const isAr = language === "ar";
  const [solarShare, setSolarShare] = useState(28);
  const [windShare, setWindShare] = useState(22);
  const [waterReuse, setWaterReuse] = useState(35);
  const [recyclingRate, setRecyclingRate] = useState(40);
  const [irrigationModern, setIrrigationModern] = useState(55);

  const metrics = useMemo(() => {
    const hydroAndOther = 8;
    const totalClean = Math.min(92, solarShare + windShare + hydroAndOther);
    const fossilShare = Math.max(8, 100 - totalClean);

    // Illustrative environmental outputs (normalized model index)
    const co2CutPct = Math.min(
      68,
      Math.round((solarShare * 0.62 + windShare * 0.6 + recyclingRate * 0.28) * 10) / 10
    );
    const waterSavedPct = Math.min(
      52,
      Math.round((irrigationModern * 0.42 + waterReuse * 0.34) * 10) / 10
    );
    const wasteRecoveredPct = Math.min(85, Math.round(recyclingRate * 0.92));

    const energyMix = [
      { name: isAr ? "طاقة شمسية" : "Solar", value: solarShare, color: "#D4AF37" },
      { name: isAr ? "طاقة رياح" : "Wind", value: windShare, color: "#38BDF8" },
      { name: isAr ? "مائية ومصادر نظيفة أخرى" : "Hydro & Other", value: hydroAndOther, color: "#34D399" },
      { name: isAr ? "وقود أحفوري متبقٍ" : "Remaining Fossil", value: fossilShare, color: "#334155" },
    ];

    const emissionsTrajectory = Array.from({ length: 10 }, (_, i) => {
      const year = 2026 + i;
      const progress = i / 9;
      const sCurve = Math.pow(progress, 1.15);
      return {
        year,
        baseline: Math.round((100 + i * 1.4) * 10) / 10,
        greenPath: Math.max(28, Math.round((100 - co2CutPct * sCurve) * 10) / 10),
      };
    });

    return { totalClean, fossilShare, co2CutPct, waterSavedPct, wasteRecoveredPct, energyMix, emissionsTrajectory };
  }, [solarShare, windShare, waterReuse, recyclingRate, irrigationModern, isAr]);

  const sliders = [
    {
      label: isAr ? "حصة الطاقة الشمسية في المزيج (%)" : "Solar Energy Share (%)",
      value: solarShare,
      set: setSolarShare,
      min: 5,
      max: 50,
      accent: "text-[#F0D784]",
    },
    {
      label: isAr ? "حصة طاقة الرياح (%)" : "Wind Energy Share (%)",
      value: windShare,
      set: setWindShare,
      min: 5,
      max: 40,
      accent: "text-sky-300",
    },
    {
      label: isAr ? "تطوير نظم الري الحديث (%)" : "Modern Irrigation Adoption (%)",
      value: irrigationModern,
      set: setIrrigationModern,
      min: 10,
      max: 95,
      accent: "text-emerald-300",
    },
    {
      label: isAr ? "إعادة استخدام المياه المعالجة (%)" : "Treated Water Reuse (%)",
      value: waterReuse,
      set: setWaterReuse,
      min: 5,
      max: 80,
      accent: "text-cyan-300",
    },
    {
      label: isAr ? "إعادة التدوير وتحويل المخلفات لطاقة (%)" : "Recycling & Waste-to-Energy (%)",
      value: recyclingRate,
      set: setRecyclingRate,
      min: 10,
      max: 85,
      accent: "text-amber-300",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/40 min-h-[200px] flex items-end">
        <SafeImage
          src={ASSETS.greenSolar}
          alt={isAr ? "محطة طاقة شمسية ورياح في صحراء مصر" : "Solar and wind park in Egyptian desert"}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1F] via-[#060D1F]/70 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8 max-w-3xl space-y-1.5">
          <div className="text-xs text-[#F0D784] font-medium">
            {isAr ? "مختبر الاستدامة والطاقة النظيفة" : "Sustainability & Clean Energy Lab"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "GREEN EGYPT — التنمية الخضراء" : "GREEN EGYPT — Sustainable Transition"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {tx(UI_COPY.illustrativeNotice, language)}
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel-gold rounded-xl p-4">
          <div className="text-xs text-slate-300">
            {isAr ? "حصة الطاقة النظيفة" : "Clean Energy Mix"}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784] mt-1">
            {metrics.totalClean}%
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">
            {isAr ? "خفض الانبعاثات المقدر" : "Est. CO₂ Reduction"}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
            -{metrics.co2CutPct}%
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">
            {isAr ? "وفر المياه الافتراضي" : "Est. Water Savings"}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-300 mt-1">
            {metrics.waterSavedPct}%
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">
            {isAr ? "استرداد المخلفات" : "Waste Recovery Rate"}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-300 mt-1">
            {metrics.wasteRecoveredPct}%
          </div>
        </div>
      </div>

      {/* Controls + Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-4 glass-panel rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-bold text-white">
            {isAr ? "مغيرات السيناريو الأخضر" : "Green Pathway Controls"}
          </h2>
          {sliders.map((s) => (
            <div key={s.label} className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">{s.label}</span>
                <span className={`font-mono tabular-nums font-bold ${s.accent}`}>
                  {s.value}%
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="egypt-slider w-full"
              />
            </div>
          ))}
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">
              {isAr ? "مزيج توليد الكهرباء 2035" : "2035 Power Generation Mix"}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.energyMix}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {metrics.energyMix.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B152B",
                      borderColor: "rgba(212,175,55,0.4)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-white">
              {isAr ? "مؤشر الانبعاثات مقارنة بالمسار الأساسي" : "Emissions Index vs. Baseline"}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.emissionsTrajectory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="year" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                  <YAxis domain={[20, 120]} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B152B",
                      borderColor: "rgba(212,175,55,0.4)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Area
                    type="monotone"
                    dataKey="baseline"
                    name={isAr ? "بدون تدخل" : "Business as Usual"}
                    stroke="#64748B"
                    fill="transparent"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="greenPath"
                    name={isAr ? "المسار الأخضر" : "Green Pathway"}
                    stroke="#34D399"
                    fill="#34D399"
                    fillOpacity={0.22}
                    strokeWidth={2.5}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
