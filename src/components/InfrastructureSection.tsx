import React, { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Check } from "lucide-react";
import { ASSETS, CANAL_CORRIDOR_NODES, SUEZ_CANAL_LINE } from "../data/database";
import { tx, UI_COPY } from "../data/translations";
import { Language } from "../types/platform";
import { SafeImage } from "./SafeImage";

interface InfrastructureSectionProps {
  language: Language;
}

const PROJECTS = [
  {
    id: "rail_east",
    label: { ar: "سكة حديد كهربائية (الإسماعيلية – العريش)", en: "Electrified Rail (Ismailia – Arish)" },
    timeCutPct: 24,
    costMEgp: 980,
    emissionsPct: 18,
    line: [
      [30.6, 32.27],
      [30.86, 32.33],
      [31.14, 33.81],
    ] as [number, number][],
    color: "#D4AF37",
  },
  {
    id: "dry_port",
    label: { ar: "ميناء جاف ذكي بالعاشر – الإسماعيلية", en: "Smart Dry Port (10th Ramadan – Ismailia)" },
    timeCutPct: 19,
    costMEgp: 620,
    emissionsPct: 12,
    line: [
      [30.03, 31.73],
      [30.29, 31.74],
      [30.6, 32.27],
    ] as [number, number][],
    color: "#38BDF8",
  },
  {
    id: "port_automation",
    label: { ar: "أتمتة موانئ شرق بورسعيد والعين السخنة", en: "Smart Port Automation (Port Said – Sokhna)" },
    timeCutPct: 22,
    costMEgp: 740,
    emissionsPct: 14,
    line: [
      [31.26, 32.36],
      [30.6, 32.27],
      [29.97, 32.55],
      [29.6, 32.36],
    ] as [number, number][],
    color: "#34D399",
  },
  {
    id: "smart_highway",
    label: { ar: "محاور طرق ذكية وحساسات لوجستية", en: "Smart Sensor Highways & Freight Lanes" },
    timeCutPct: 15,
    costMEgp: 410,
    emissionsPct: 9,
    line: [
      [30.29, 31.74],
      [30.86, 32.33],
      [31.26, 32.36],
    ] as [number, number][],
    color: "#A78BFA",
  },
];

export const InfrastructureSection: React.FC<InfrastructureSectionProps> = ({
  language,
}) => {
  const isAr = language === "ar";
  const [activeIds, setActiveIds] = useState<string[]>(["rail_east", "dry_port"]);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      center: [30.48, 32.45],
      zoom: 8,
      minZoom: 6,
      maxZoom: 12,
    });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
    }).addTo(map);
    L.polyline(SUEZ_CANAL_LINE, {
      color: "#38BDF8",
      weight: 3.5,
      opacity: 0.75,
    }).addTo(map);

    CANAL_CORRIDOR_NODES.forEach((n) => {
      L.circleMarker([n.lat, n.lng], {
        radius: n.id === "ismailia_hub" ? 9 : 6.5,
        color: "#060D1F",
        weight: 2,
        fillColor: n.id === "ismailia_hub" ? "#D4AF37" : "#F8FAFC",
        fillOpacity: 0.95,
      })
        .bindTooltip(
          `<div dir="${isAr ? "rtl" : "ltr"}" style="font-family:Cairo,sans-serif;"><strong>${tx(
            n.name,
            language
          )}</strong></div>`,
          { direction: "top" }
        )
        .addTo(map);
    });

    const overlay = L.layerGroup().addTo(map);
    mapRef.current = map;
    overlayRef.current = overlay;
    const t = window.setTimeout(() => map.invalidateSize(), 220);
    return () => {
      window.clearTimeout(t);
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = overlayRef.current;
    if (!group) return;
    group.clearLayers();
    PROJECTS.filter((p) => activeIds.includes(p.id)).forEach((p) => {
      L.polyline(p.line, {
        color: p.color,
        weight: 4,
        dashArray: p.id === "smart_highway" ? "7 6" : undefined,
        opacity: 0.92,
      })
        .bindTooltip(tx(p.label, language))
        .addTo(group);
    });
  }, [activeIds, language]);

  const toggleProject = (id: string) => {
    setActiveIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const summary = useMemo(() => {
    const active = PROJECTS.filter((p) => activeIds.includes(p.id));
    const totalCost = active.reduce((a, p) => a + p.costMEgp, 0);
    const totalTimeCut = Math.min(58, Math.round(active.reduce((a, p) => a + p.timeCutPct * 0.78, 0)));
    const totalEmissionsCut = Math.min(44, Math.round(active.reduce((a, p) => a + p.emissionsPct * 0.85, 0)));

    const chart = [
      { route: isAr ? "إسماعيلية ← شرق بورسعيد" : "Ismailia → E. Port Said", base: 85, opt: Math.round(85 * (1 - totalTimeCut / 100)) },
      { route: isAr ? "إسماعيلية ← العين السخنة" : "Ismailia → Ain Sokhna", base: 115, opt: Math.round(115 * (1 - totalTimeCut / 100)) },
      { route: isAr ? "القنطرة ← العريش" : "Qantara → Arish", base: 165, opt: Math.round(165 * (1 - totalTimeCut / 100)) },
    ];
    return { totalCost, totalTimeCut, totalEmissionsCut, chart };
  }, [activeIds, isAr]);

  return (
    <div className="space-y-6 pb-8">
      <div className="relative rounded-2xl overflow-hidden border border-slate-700/40 min-h-[190px] flex items-end">
        <SafeImage
          src={ASSETS.infrastructure}
          alt={isAr ? "قطار كهربائي سريع ومركز لوجستي" : "High-speed rail viaduct and logistics hub"}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060D1F] via-[#060D1F]/70 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8 space-y-1.5">
          <div className="text-xs text-[#F0D784] font-medium">
            {isAr ? "مثلث النقل والموانئ والمناطق الصناعية" : "Ports, Rail & Industrial Corridors"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {isAr ? "SMART INFRASTRUCTURE — البنية التحتية الذكية" : "SMART INFRASTRUCTURE — Logistics Hub"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">{tx(UI_COPY.illustrativeNotice, language)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel-gold rounded-xl p-4">
          <div className="text-xs text-slate-300">{isAr ? "تخفيض زمن الشحن الافتراضي" : "Est. Freight Time Cut"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#F0D784] mt-1">-{summary.totalTimeCut}%</div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "خفض انبعاثات النقل" : "Transport Emissions Cut"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">-{summary.totalEmissionsCut}%</div>
        </div>
        <div className="glass-panel rounded-xl p-4">
          <div className="text-xs text-slate-400">{isAr ? "التكلفة المرجعية التقديرية" : "Illustrative CapEx"}</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {summary.totalCost.toLocaleString()} <span className="text-xs text-slate-400 font-normal">{isAr ? "م.ج" : "M EGP"}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-white">
            {isAr ? "فعّل مشروعات الربط الإقليمي" : "Toggle Regional Corridor Upgrades"}
          </h2>
          <div className="space-y-2.5">
            {PROJECTS.map((p) => {
              const active = activeIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProject(p.id)}
                  className={`w-full text-start p-3.5 rounded-xl border transition-colors cursor-pointer ${
                    active ? "bg-[#132445] border-[#D4AF37]/60 text-white" : "bg-[#060D1F]/70 border-slate-700/50 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                      <span className="text-xs font-semibold">{tx(p.label, language)}</span>
                    </div>
                    <span
                      className={`w-4 h-4 rounded shrink-0 flex items-center justify-center border ${
                        active ? "bg-[#D4AF37] border-[#D4AF37] text-[#060D1F]" : "border-slate-500"
                      }`}
                    >
                      {active && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1.5">
                    {isAr ? "تكلفة افتراضية:" : "Est.:"} {p.costMEgp} {isAr ? "م.ج" : "M"} ·{" "}
                    {isAr ? "وفر وقت:" : "Time:"} -{p.timeCutPct}%
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <h3 className="text-xs font-semibold text-slate-300 mb-2">
              {isAr ? "مقارنة زمن الشحن (بالدقيقة)" : "Freight Transit Time (minutes)"}
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.chart} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="route" tick={{ fill: "#CBD5E1", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#94A3B8", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B152B",
                      borderColor: "rgba(212,175,55,0.4)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="base" name={isAr ? "الحالي" : "Current"} fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="opt" name={isAr ? "بعد التطوير" : "Upgraded"} fill="#D4AF37" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 glass-panel rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold text-white px-1">
            {isAr ? "خريطة محاور قناة السويس واللوجستيات" : "Suez Canal & Logistics Corridor Map"}
          </h2>
          <div className="rounded-xl overflow-hidden border border-slate-700/40">
            <div ref={mapElRef} className="w-full h-[480px]" />
          </div>
        </div>
      </div>
    </div>
  );
};
