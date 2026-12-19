import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import {
  EGYPT_BORDER_POLYGON,
  GOVERNORATES,
  ISMAILIA_DISTRICTS,
  SUEZ_CANAL_LINE,
} from "../data/database";
import { avgGovScore, tx, UI_COPY } from "../data/translations";
import { GovernorateMetrics, Language } from "../types/platform";
import { Layers, LocateFixed, Map as MapIcon } from "lucide-react";

interface EgyptMapViewProps {
  language: Language;
  selectedGovId: string;
  onSelectGov?: (govId: string) => void;
  metricKey?: keyof GovernorateMetrics | "average";
  showIsmailiaDistricts?: boolean;
  heightClass?: string;
  compact?: boolean;
  initialFocus?: "egypt" | "ismailia";
}

function getMetricValue(
  gov: (typeof GOVERNORATES)[number],
  metricKey: keyof GovernorateMetrics | "average"
): number {
  if (metricKey === "average") return avgGovScore(gov.metrics);
  return gov.metrics[metricKey];
}

function getMarkerColor(value: number, isSelected: boolean, isPilot?: boolean): string {
  if (isSelected) return "#F0D784";
  if (isPilot) return "#D4AF37";
  if (value >= 68) return "#34D399";
  if (value >= 55) return "#38BDF8";
  return "#FB923C";
}

export const EgyptMapView: React.FC<EgyptMapViewProps> = ({
  language,
  selectedGovId,
  onSelectGov,
  metricKey = "average",
  showIsmailiaDistricts = false,
  heightClass = "h-[460px]",
  compact = false,
  initialFocus = "egypt",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [tileMode, setTileMode] = useState<"dark" | "osm">("dark");

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      initialFocus === "ismailia" ? [30.5965, 32.16] : [26.9, 30.8];
    const initialZoom = initialFocus === "ismailia" ? 9 : compact ? 5 : 6;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      minZoom: 4,
      maxZoom: 13,
      zoomControl: !compact,
      scrollWheelZoom: !compact,
    });

    const tileUrl =
      tileMode === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

    const tileLayer = L.tileLayer(tileUrl, {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 18,
    }).addTo(map);

    // Real geographic Egypt border polygon
    L.polygon(EGYPT_BORDER_POLYGON, {
      color: "#D4AF37",
      weight: 1.5,
      opacity: 0.6,
      fillColor: "#0F1D38",
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(map);

    // Real geographic Suez Canal trace
    L.polyline(SUEZ_CANAL_LINE, {
      color: "#38BDF8",
      weight: 3,
      opacity: 0.9,
      interactive: false,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersGroup;

    // Ensure Leaflet sizes properly inside flex/animated containers
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 220);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Swap tile layer when user switches dark/street map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const url =
      tileMode === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    tileLayerRef.current = L.tileLayer(url, {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 18,
    }).addTo(map);
  }, [tileMode]);

  // Render governorate markers and optional Ismailia districts
  useEffect(() => {
    const group = markersLayerRef.current;
    if (!group) return;
    group.clearLayers();

    if (showIsmailiaDistricts) {
      ISMAILIA_DISTRICTS.forEach((d) => {
        const travelColor =
          d.avgTravelTimeMin >= 27
            ? "#FB923C"
            : d.avgTravelTimeMin >= 20
            ? "#D4AF37"
            : "#34D399";

        const marker = L.circleMarker([d.lat, d.lng], {
          radius: 9,
          color: "#060D1F",
          weight: 2,
          fillColor: travelColor,
          fillOpacity: 0.92,
        });

        marker.bindTooltip(
          `<div dir="${language === "ar" ? "rtl" : "ltr"}" style="font-family:Cairo,sans-serif;padding:2px 4px;">
            <strong style="color:#F0D784;">${tx(d.name, language)}</strong><br/>
            <span style="font-size:11px;color:#CBD5E1;">${language === "ar" ? "زمن الوصول" : "Travel time"}: ${d.avgTravelTimeMin} ${language === "ar" ? "دقيقة" : "min"}</span><br/>
            <span style="font-size:11px;color:#94A3B8;">${language === "ar" ? "مدارس" : "Schools"}: ${d.schoolsCountEst} · ${language === "ar" ? "وحدات صحية" : "Clinics"}: ${d.clinicsCountEst}</span>
          </div>`,
          { direction: "top", opacity: 0.98 }
        );
        marker.addTo(group);
      });
      return;
    }

    GOVERNORATES.forEach((gov) => {
      const val = getMetricValue(gov, metricKey);
      const isSelected = gov.id === selectedGovId;
      const color = getMarkerColor(val, isSelected, gov.isPilot);

      if (gov.isPilot || isSelected) {
        L.circleMarker([gov.lat, gov.lng], {
          radius: isSelected ? 18 : 14,
          color: "#D4AF37",
          weight: 1.5,
          opacity: isSelected ? 0.85 : 0.45,
          fillColor: "#D4AF37",
          fillOpacity: 0.14,
          interactive: false,
        }).addTo(group);
      }

      const marker = L.circleMarker([gov.lat, gov.lng], {
        radius: isSelected ? 10 : gov.isPilot ? 9 : 6.5,
        color: isSelected ? "#FFFFFF" : "#060D1F",
        weight: isSelected ? 2 : 1.5,
        fillColor: color,
        fillOpacity: 0.94,
      });

      const pilotLabel = gov.isPilot
        ? `<div style="font-size:10px;color:#D4AF37;margin-bottom:2px;">${
            language === "ar" ? "نموذج البداية" : "Pilot Model"
          }</div>`
        : "";

      marker.bindTooltip(
        `<div dir="${language === "ar" ? "rtl" : "ltr"}" style="font-family:Cairo,sans-serif;padding:2px 4px;">
          ${pilotLabel}
          <strong style="color:#F8FAFC;">${tx(gov.name, language)}</strong><br/>
          <span style="font-size:11px;color:#CBD5E1;">${tx(gov.regionLabel, language)} · ${val}/100</span>
        </div>`,
        { direction: "top", opacity: 0.98 }
      );

      if (onSelectGov) {
        marker.on("click", () => {
          onSelectGov(gov.id);
        });
      }
      marker.addTo(group);
    });
  }, [selectedGovId, metricKey, language, showIsmailiaDistricts, onSelectGov]);

  const handleFocusIsmailia = () => {
    mapRef.current?.flyTo([30.5965, 32.16], 9, { duration: 0.9 });
    onSelectGov?.("ismailia");
  };

  const handleViewEgypt = () => {
    mapRef.current?.flyTo([26.9, 30.8], 6, { duration: 0.9 });
  };

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-700/40 bg-[#071126]">
      <div ref={containerRef} className={`w-full ${heightClass} z-0`} />

      {!compact && (
        <div
          className={`absolute top-3 ${
            language === "ar" ? "left-3" : "right-3"
          } z-[400] flex flex-wrap items-center gap-2`}
        >
          <button
            type="button"
            onClick={handleFocusIsmailia}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B152B]/90 hover:bg-[#132445] text-[#F0D784] border border-[#D4AF37]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            {tx(UI_COPY.focusIsmailia, language)}
          </button>
          <button
            type="button"
            onClick={handleViewEgypt}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B152B]/90 hover:bg-[#132445] text-[#F1F5F9] border border-slate-600/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapIcon className="w-3.5 h-3.5" />
            {tx(UI_COPY.viewAllEgypt, language)}
          </button>
          <button
            type="button"
            onClick={() => setTileMode((m) => (m === "dark" ? "osm" : "dark"))}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0B152B]/90 hover:bg-[#132445] text-[#CBD5E1] border border-slate-600/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5" />
            {tileMode === "dark"
              ? tx(UI_COPY.streetMap, language)
              : tx(UI_COPY.darkMap, language)}
          </button>
        </div>
      )}

      {/* Clean legend bar */}
      <div className="absolute bottom-2 left-2 z-[400] flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-lg bg-[#060D1F]/88 border border-slate-700/40 text-[11px] text-slate-300">
        {showIsmailiaDistricts ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
              {language === "ar" ? "وصول سريع (<20 د)" : "Fast (<20m)"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
              {language === "ar" ? "متوسط (20-26 د)" : "Moderate (20-26m)"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" />
              {language === "ar" ? "فجوة وصول (≥27 د)" : "High Gap (≥27m)"}
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
              {language === "ar" ? "الإسماعيلية (نموذج البداية)" : "Ismailia (Pilot)"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
              {language === "ar" ? "≥ 68" : "≥ 68"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
              {language === "ar" ? "55 – 67" : "55 – 67"}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FB923C]" />
              {language === "ar" ? "< 55" : "< 55"}
            </span>
          </>
        )}
      </div>
    </div>
  );
};
