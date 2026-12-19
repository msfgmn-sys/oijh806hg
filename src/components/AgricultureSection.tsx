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
import { ASSETS } from "../data/database";
import { tx, UI_COPY } from "../data/translations";
import { Language } from "../types/platform";
import { SafeImage } from "./SafeImage";

interface AgricultureSectionProps {
  language: Language;
}

const CROPS = [
  { id: "mango", label: { ar: "مانجو الإسماعيلية", en: "Ismailia Mango" }, baseWaterM3: 5200, baseYield: 100 },
  { id: "citrus", label: { ar: "الموالح التصديرية", en: "Export Citrus" }, baseWaterM3: 4600, baseYield: 100 },
  { id: "wheat", label: { ar: "القمح الاستراتيجي", en: "Strategic Wheat" }, baseWaterM3: 2400, baseYield: 100 },
  { id: "olives", label: { ar: "الزيتون (تحمل الجفاف)", en: "Drought-Tolerant Olives" }, baseWaterM3: 2100, baseYield: 100 },
];

const IRRIGATION_MODES = [
  { id: "flood", label: { ar: "الري التقليدي بالغمر", en: "Traditional Flood" }, waterFactor: 1.0, yieldFactor: 1.0 },
  { id: "drip", label: { ar: "الري بالتنقيط", en: "Drip Irrigation" }, waterFactor: 0.68, yieldFactor: 1.18 },
  { id: "smart_iot", label: { ar: "تنقيط ذكي + حساسات رطوبة", en: "Smart IoT Sub-surface" }, waterFactor: 0.54, yieldFactor: 1.31 },
];

export const AgricultureSection: React.FC<AgricultureSectionProps> = ({ language }) => {
  const isAr = language === "ar";
  const [cropId, setCropId] = useState("mango");
  const [irrigationId, setIrrigationId] = useState("smart_iot");
  const [feddans, setFeddans] = useState(120);
  const [solarPumping, setSolarPumping] = useState(true);
  const [salinityControl, setSalinityControl] = useState(true);

  const calc = useMemo(() => {
    const crop = CROPS.find((c) => c.id === cropId) ?? CROPS[0];
    const irr = IRRIGATION_MODES.find((m) => m.id === irrigationId) ?? IRRIGATION_MODES[2];

    const waterPerFeddan = Math.round(crop.baseWaterM3 * irr.waterFactor);
    const savedPerFeddan = crop.baseWaterM3 - waterPerFeddan;
    const totalSavedThousandM3 = Math.round((savedPerFeddan * feddans) / 100) / 10;
    const yieldIndex = Math.round(
      crop.baseYield * irr.yieldFactor * (salinityControl ? 1.08 : 1.0)
    );
    const energyCostReduction = solarPumping ? 38 : 0;

    const chart = CROPS.map((c) => ({
      crop: tx(c.label, language),
      traditional: c.baseWaterM3,
      selected: Math.round(c.baseWaterM3 * irr.waterFactor),
    }));

    return {
      crop,
      irr,
      waterPerFeddan,
      savedPct: Math.round((savedPerFeddan / crop.baseWaterM3) * 100),
      totalSavedThousandM3,
      yieldIndex,
      energyCostReduction,
      chart,
    };
  }, [cropId, irrigationId, feddans, solarPumping, salinityControl, language]);

  return (
    <div className="space-y-6 pb-8">
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/40 min-h-[190px] flex items-end">
        <SafeImage
          src={ASSETS.smartAgri}
          alt={isAr ? "مزارع ذكية بنظام الري بالتنقيط في الإسماعيلية" : "Precision drip-irrigated farms in Ismailia"}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1F] via-[#060D1F]/70 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8 space-y-1.5">
          <div className="text-xs text-[#F0D784] font-medium">
            {isAr ? "مختبر كفاءة المياه وإنتاجية المحاصيل" : "Water Efficiency & Crop Yield Lab"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "SMART AGRICULTURE — الزراعة الذكية" : "SMART AGRICULTURE — Precision Farming"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">{tx(UI_COPY.illustrativeNotice, language)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel-gold rounded-xl p-4">
          <div className="text-xs text-slate-300">{isAr ? "استهلاك الفدان المقدر" : "Est. Water / Feddan"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784] mt-1">
            {calc.waterPerFeddan.toLocaleString()} <span className="text-xs font-normal text-slate-300">m³</span>
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "نسبة ترشيد المياه" : "Water Savings"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-sky-300 mt-1">-{calc.savedPct}%</div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "وفورات المساحة (ألف م³)" : "Total Saved (K m³)"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
            {calc.totalSavedThousandM3}
          </div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "مؤشر الإنتاجية النسبي" : "Relative Yield Index"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {calc.yieldIndex}
            <span className="text-xs text-slate-400 font-normal ms-1">({isAr ? "الأساس 100" : "base 100"})</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              {isAr ? "اختر المحصول" : "Select Crop"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {CROPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCropId(c.id)}
                  className={`p-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    cropId === c.id
                      ? "bg-[#D4AF37] text-[#060D1F] border-[#D4AF37]"
                      : "bg-[#060D1F]/70 text-slate-300 border-slate-700/50 hover:border-slate-500"
                  }`}
                >
                  {tx(c.label, language)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              {isAr ? "نظام الري المقترح" : "Irrigation System"}
            </label>
            <div className="space-y-2">
              {IRRIGATION_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setIrrigationId(m.id)}
                  className={`w-full text-start p-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    irrigationId === m.id
                      ? "bg-[#132445] border-[#34D399] text-emerald-200"
                      : "bg-[#060D1F]/70 border-slate-700/50 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  {tx(m.label, language)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-semibold">
                {isAr ? "المساحة التجريبية (فدان)" : "Pilot Farm Area (Feddans)"}
              </span>
              <span className="font-mono font-bold text-[#F0D784]">{feddans}</span>
            </div>
            <input
              type="range"
              min={20}
              max={500}
              step={10}
              value={feddans}
              onChange={(e) => setFeddans(Number(e.target.value))}
              className="egypt-slider w-full"
            />
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-700/40 text-xs">
            <label className="flex items-center gap-2.5 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={solarPumping}
                onChange={(e) => setSolarPumping(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              {isAr
                ? "تشغيل المضخات بالطاقة الشمسية (تقدير خفض تكلفة الضخ ~38%)"
                : "Solar-powered pumping (~38% energy cost reduction)"}
            </label>
            <label className="flex items-center gap-2.5 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={salinityControl}
                onChange={(e) => setSalinityControl(e.target.checked)}
                className="accent-[#D4AF37]"
              />
              {isAr
                ? "معالجة ملوحة التربة واختيار أصناف محسّنة (+8% إنتاجية افتراضية)"
                : "Soil salinity management & resilient seeds (+8% est. yield)"}
            </label>
          </div>
        </div>

        <div className="xl:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">
              {isAr
                ? "مقارنة استهلاك المياه للمحاصيل (م³ / فدان / موسم)"
                : "Crop Water Demand Comparison (m³ / feddan / season)"}
            </h2>
            {solarPumping && (
              <span className="text-xs text-emerald-300 font-mono">
                {isAr ? "خفض تكلفة الضخ:" : "Pumping cut:"} -{calc.energyCostReduction}%
              </span>
            )}
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={calc.chart} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="crop" tick={{ fill: "#CBD5E1", fontSize: 11 }} />
                <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0B152B",
                    borderColor: "rgba(212,175,55,0.4)",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="traditional"
                  name={isAr ? "الري التقليدي" : "Traditional Flood"}
                  fill="#475569"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="selected"
                  name={tx(calc.irr.label, language)}
                  fill="#34D399"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
