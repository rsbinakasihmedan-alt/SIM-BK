"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { MapPin, Navigation, Loader2, RefreshCw } from "lucide-react";

interface Vehicle {
  id: string;
  name: string;
  category: string;
  status: string;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
  lastSpeed?: number | null;
  lastLocation?: string | null;
  currentDriver?: { user: { name: string } } | null;
}

interface LiveMapProps {
  /** Initial vehicle list from SSR. Map will self-update via polling after mount. */
  vehicles?: Vehicle[];
  height?: number;
  /** If set, map pans to this vehicleId and follows it */
  focusVehicleId?: string | null;
  /** Polling interval in ms (default 4s) */
  pollInterval?: number;
}

const RS_BINA_KASIH: [number, number] = [3.5860, 98.6147];
const FALLBACK_ZOOM = 14;

const CATEGORY_ICON: Record<string, string> = {
  AMBULANS:              "🚑",
  BUS:                   "🚌",
  MOBIL_OPERASIONAL:     "🚗",
  MOBIL_DIREKSI:         "🚙",
  KENDARAAN_LOGISTIK:    "🚛",
  KENDARAAN_MAINTENANCE: "🔧",
};

const STATUS_COLOR: Record<string, string> = {
  BERJALAN:    "#10b981",
  AKTIF:       "#10b981",
  STANDBY:     "#f59e0b",
  MAINTENANCE: "#ef4444",
  TIDAK_AKTIF: "#94a3b8",
};

const STATUS_LABEL: Record<string, string> = {
  BERJALAN:    "🟢 Berjalan",
  AKTIF:       "🟢 Aktif",
  STANDBY:     "🟡 Standby",
  MAINTENANCE: "🔴 Maintenance",
  TIDAK_AKTIF: "⚫ Tidak Aktif",
};

export function LiveMap({
  vehicles: initialVehicles = [],
  height = 380,
  focusVehicleId,
  pollInterval = 4000,
}: LiveMapProps) {
  const containerRef   = useRef<HTMLDivElement>(null);
  const mapRef         = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerMapRef   = useRef<Map<string, L.Marker>>(new Map());
  // Do NOT use a module-level or persistent ref for initialized —
  // use a ref that resets on every mount so Fast Refresh works correctly
  const initializedRef = useRef(false);
  const pollTimerRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  const [vehicles,   setVehicles]   = useState<Vehicle[]>(initialVehicles);
  const [locStatus,  setLocStatus]  = useState<"pending"|"granted"|"denied"|"unsupported">("pending");
  const [mapReady,   setMapReady]   = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [polling,    setPolling]    = useState(false);

  // ── Poll /api/gps/live ──────────────────────────────────────
  const fetchLive = useCallback(async () => {
    try {
      setPolling(true);
      const res = await fetch("/api/gps/live", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        setVehicles(json.data);
        setLastUpdate(new Date());
      }
    } catch {
      // network blip — ignore, retry next interval
    } finally {
      setPolling(false);
    }
  }, []);

  // ── Init map once ───────────────────────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!mapRef.current) return;
    // Prevent double-init from React Strict Mode or Fast Refresh
    if (mapInstanceRef.current) return;

    let cancelled = false;

    async function run() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current || mapInstanceRef.current) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!document.getElementById("map-custom-style")) {
        const s = document.createElement("style");
        s.id = "map-custom-style";
        s.textContent = `
          .leaflet-container { font-family: Inter,ui-sans-serif,sans-serif !important; background:#f8fafc; }
          .leaflet-control-zoom { border:1px solid #e2e8f0 !important; border-radius:10px !important; overflow:hidden; box-shadow:0 2px 8px rgba(0,0,0,.08) !important; }
          .leaflet-control-zoom-in, .leaflet-control-zoom-out { width:30px !important; height:30px !important; line-height:30px !important; font-size:16px !important; color:#475569 !important; background:white !important; }
          .leaflet-control-zoom-in:hover, .leaflet-control-zoom-out:hover { background:#f1f5f9 !important; color:#0f172a !important; }
          .leaflet-popup-content-wrapper { border-radius:14px !important; box-shadow:0 8px 30px rgba(0,0,0,.15) !important; border:none !important; padding:0 !important; }
          .leaflet-popup-content { margin:0 !important; }
          .leaflet-popup-tip-container { display:none !important; }
          @keyframes vPulse { 0%,100%{transform:scale(1);opacity:.5} 50%{transform:scale(2);opacity:0} }
          @keyframes uPulse { 0%,100%{transform:scale(1);opacity:.4} 50%{transform:scale(2.5);opacity:0} }
        `;
        document.head.appendChild(s);
      }

      if (!mapRef.current || mapInstanceRef.current) return;

      let initCenter: [number, number] = RS_BINA_KASIH;
      let initZoom = FALLBACK_ZOOM;
      let gotUserLoc = false;

      if ("geolocation" in navigator) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true, timeout: 6000, maximumAge: 30000,
            })
          );
          initCenter = [pos.coords.latitude, pos.coords.longitude];
          initZoom   = 14;
          gotUserLoc = true;
          setLocStatus("granted");
        } catch {
          setLocStatus("denied");
          const vWithCoords = initialVehicles.filter(v => v.lastLatitude && v.lastLongitude);
          if (vWithCoords.length > 0) {
            initCenter = [vWithCoords[0].lastLatitude!, vWithCoords[0].lastLongitude!];
            initZoom   = 13;
          }
        }
      } else {
        setLocStatus("unsupported");
      }

      if (cancelled || !mapRef.current) return;

      const map = L.map(mapRef.current, {
        center: initCenter, zoom: initZoom,
        zoomControl: true, attributionControl: false,
        scrollWheelZoom: true, preferCanvas: true,
      });
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, crossOrigin: "anonymous",
      }).addTo(map);

      L.control.attribution({ prefix: false, position: "bottomright" })
        .addAttribution("© <a href='https://openstreetmap.org'>OSM</a>")
        .addTo(map);

      // RS marker
      const rsIcon = L.divIcon({
        html: `<div style="width:40px;height:40px;background:linear-gradient(135deg,#10b981,#0d9488);border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 14px rgba(16,185,129,.45);border:2.5px solid white">🏥</div>`,
        iconSize: [40,40], iconAnchor: [20,20], className: "",
      });
      L.marker(RS_BINA_KASIH, { icon: rsIcon })
        .bindPopup(`<div style="font-family:Inter,sans-serif;padding:8px 4px"><b style="font-size:13px">RS. Bina Kasih</b><br><span style="font-size:11px;color:#64748b">Jl. TB Simatupang No.148, Medan Sunggal</span></div>`)
        .addTo(map);

      if (gotUserLoc) {
        const userIcon = L.divIcon({
          html: `<div style="position:relative;width:22px;height:22px"><div style="position:absolute;inset:-10px;border-radius:50%;background:#3b82f630;animation:uPulse 2s ease infinite"></div><div style="width:22px;height:22px;border-radius:50%;background:#3b82f6;border:3px solid white;box-shadow:0 2px 10px rgba(59,130,246,.6);position:relative;z-index:1"></div></div>`,
          iconSize: [22,22], iconAnchor: [11,11], className: "",
        });
        L.marker(initCenter, { icon: userIcon, zIndexOffset: 1000 })
          .bindPopup(`<div style="padding:10px 14px;font-family:Inter,sans-serif"><b style="color:#1d4ed8;font-size:12px">📍 Lokasi Anda</b></div>`)
          .addTo(map);
      }

      setTimeout(() => { map.invalidateSize(); setMapReady(true); }, 100);
    }

    run();
    return () => {
      cancelled = true;
      initializedRef.current = false;
      markerMapRef.current.clear();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Start polling after map is ready ────────────────────────
  useEffect(() => {
    if (!mapReady) return;
    // Use a ref for pollInterval so changing the prop doesn't restart the effect
    fetchLive(); // immediate first fetch
    const id = setInterval(fetchLive, pollInterval);
    pollTimerRef.current = id;
    return () => {
      clearInterval(id);
      pollTimerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, fetchLive]);

  // ── Update markers when vehicles state changes ────────────────
  useEffect(() => {
    if (!mapInstanceRef.current || !mapReady) return;

    async function syncMarkers() {
      const L   = (await import("leaflet")).default;
      const map = mapInstanceRef.current!;
      const mm  = markerMapRef.current;

      const withCoords = vehicles.filter(v => v.lastLatitude && v.lastLongitude);
      const currentIds = new Set(withCoords.map(v => v.id));

      // Remove markers for vehicles no longer present
      mm.forEach((marker, id) => {
        if (!currentIds.has(id)) { marker.remove(); mm.delete(id); }
      });

      withCoords.forEach(v => {
        const running = v.status === "BERJALAN";
        const color   = STATUS_COLOR[v.status]  ?? "#94a3b8";
        const emoji   = CATEGORY_ICON[v.category] ?? "🚗";
        const latlng: [number, number] = [v.lastLatitude!, v.lastLongitude!];

        const iconHtml = `
          <div style="position:relative;width:38px;height:38px">
            ${running ? `<div style="position:absolute;inset:-7px;border-radius:50%;background:${color}28;animation:vPulse 2s ease infinite"></div>` : ""}
            <div style="width:38px;height:38px;border-radius:50%;background:${running ? color+"15":"#f8fafc"};border:2.5px solid ${color};display:flex;align-items:center;justify-content:center;font-size:17px;position:relative;z-index:1;box-shadow:0 3px 12px rgba(0,0,0,.18)">${emoji}</div>
          </div>`;

        const popup = `
          <div style="padding:14px 16px;min-width:210px;font-family:Inter,sans-serif">
            <div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:3px">${v.name}</div>
            <div style="font-size:11px;color:#64748b;margin-bottom:10px">${STATUS_LABEL[v.status] ?? v.status}</div>
            ${v.lastLocation  ? `<div style="font-size:11px;color:#475569;margin-bottom:5px">📍 ${v.lastLocation}</div>` : ""}
            ${v.lastSpeed && v.lastSpeed > 0 ? `<div style="font-size:11px;color:#10b981;font-weight:600;margin-bottom:5px">⚡ ${v.lastSpeed} km/jam</div>` : ""}
            ${v.currentDriver ? `<div style="font-size:11px;color:#475569;margin-bottom:10px">👤 ${v.currentDriver.user.name}</div>` : ""}
            <a href="/kendaraan/${v.id}" style="display:block;padding:7px 10px;background:#f0fdf4;border-radius:8px;text-align:center;font-size:11px;font-weight:600;color:#047857;text-decoration:none">Lihat Detail →</a>
          </div>`;

        const icon = L.divIcon({ html: iconHtml, iconSize:[38,38], iconAnchor:[19,19], className:"" });

        if (mm.has(v.id)) {
          // Existing marker — move it smoothly
          const existing = mm.get(v.id)!;
          const cur = existing.getLatLng();
          // Only animate if position actually changed
          if (Math.abs(cur.lat - latlng[0]) > 0.000001 || Math.abs(cur.lng - latlng[1]) > 0.000001) {
            existing.setLatLng(latlng);
          }
          existing.setIcon(icon);
          existing.setPopupContent(popup);
        } else {
          // New marker
          const m = L.marker(latlng, { icon })
            .bindPopup(popup, { maxWidth: 250, closeButton: false })
            .addTo(map);
          mm.set(v.id, m);
        }
      });

      // Focus / follow logic
      if (focusVehicleId) {
        const target = withCoords.find(v => v.id === focusVehicleId);
        if (target) {
          map.setView([target.lastLatitude!, target.lastLongitude!], Math.max(map.getZoom(), 16), { animate: true });
          mm.get(focusVehicleId)?.openPopup();
        }
        return;
      }

      // On first load only, fit bounds to running vehicles
      const running = withCoords.filter(v => v.status === "BERJALAN");
      const src = running.length > 0 ? running : withCoords;
      if (src.length === 1 && mm.size === withCoords.length) {
        // only fit on very first sync (all markers are new)
        map.setView([src[0].lastLatitude!, src[0].lastLongitude!], 15, { animate: true });
      } else if (src.length > 1 && mm.size <= withCoords.length) {
        const bounds = L.latLngBounds(src.map(v => [v.lastLatitude!, v.lastLongitude!] as [number,number]));
        map.fitBounds(bounds.pad(0.2), { animate: true });
      }
    }

    syncMarkers();
  }, [vehicles, mapReady, focusVehicleId]);

  // ── Resize observer ─────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || !mapInstanceRef.current) return;
    const obs = new ResizeObserver(() => mapInstanceRef.current?.invalidateSize());
    obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [mapReady]);

  const liveCount = vehicles.filter(v => v.lastLatitude && v.lastLongitude && v.status === "BERJALAN").length;
  const totalCount = vehicles.filter(v => v.lastLatitude && v.lastLongitude).length;

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden rounded-b-2xl" style={{ height }}>
      <div ref={mapRef} style={{ width:"100%", height:"100%", minHeight: height }} />

      {/* Loading overlay */}
      {!mapReady && (
        <div className="absolute inset-0 bg-slate-100 flex flex-col items-center justify-center gap-2 z-[999]">
          <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
          <p className="text-xs text-slate-500 font-medium">
            {locStatus === "pending" ? "Mendeteksi lokasi Anda..." : "Memuat peta..."}
          </p>
        </div>
      )}

      {/* Overlay badges */}
      {mapReady && (
        <div className="absolute bottom-3 left-3 z-[1000] flex flex-col gap-1.5 pointer-events-none">
          {locStatus === "granted" && (
            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-xs text-blue-700 font-semibold px-3 py-1.5 rounded-full shadow-md border border-blue-100">
              <Navigation className="w-3 h-3 text-blue-500" /> Lokasi Anda Aktif
            </div>
          )}
          {locStatus === "denied" && (
            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-xs text-slate-500 px-3 py-1.5 rounded-full shadow-md border border-slate-200">
              <MapPin className="w-3 h-3 text-slate-400" /> Izin lokasi ditolak
            </div>
          )}
          {liveCount > 0 && (
            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-xs text-emerald-700 font-semibold px-3 py-1.5 rounded-full shadow-md border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
              {liveCount} berjalan · {totalCount} live
            </div>
          )}
          {lastUpdate && (
            <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-[10px] text-slate-400 px-2.5 py-1 rounded-full shadow-sm border border-slate-100 pointer-events-auto">
              <RefreshCw className={`w-2.5 h-2.5 ${polling ? "animate-spin text-emerald-400" : "text-slate-300"}`} />
              Update {lastUpdate.toLocaleTimeString("id-ID", { hour:"2-digit", minute:"2-digit", second:"2-digit" })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
