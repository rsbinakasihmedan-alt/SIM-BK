"use client";

/**
 * GpsTracker
 * Mounted when a DRIVER is on an active trip.
 * Uses navigator.geolocation.watchPosition to stream GPS to /api/gps
 * every GPS_INTERVAL ms (or whenever device reports a new position).
 */
import { useEffect, useRef, useState, useCallback } from "react";
import { Navigation, WifiOff, Loader2, MapPin } from "lucide-react";

interface Props {
  vehicleId: string;
  tripId:    string;
  /** ms between forced GPS pushes even if position hasn't changed */
  interval?: number;
}

type TrackStatus = "starting" | "active" | "paused" | "error" | "unsupported";

const GPS_INTERVAL = 5000; // push every 5 seconds max

export function GpsTracker({ vehicleId, tripId, interval = GPS_INTERVAL }: Props) {
  const watchIdRef  = useRef<number | null>(null);
  const lastPushRef = useRef<number>(0);
  const lastPosRef  = useRef<{ lat: number; lng: number } | null>(null);

  const [status,    setStatus]    = useState<TrackStatus>("starting");
  const [accuracy,  setAccuracy]  = useState<number | null>(null);
  const [speed,     setSpeed]     = useState<number | null>(null);
  const [errorMsg,  setErrorMsg]  = useState<string>("");

  const pushLocation = useCallback(async (lat: number, lng: number, spd: number, acc: number) => {
    const now = Date.now();
    // Throttle: don't push more often than interval
    if (now - lastPushRef.current < interval) return;
    lastPushRef.current = now;

    // Skip if position hasn't changed (< 5m threshold)
    const last = lastPosRef.current;
    if (last) {
      const dLat = Math.abs(lat - last.lat);
      const dLng = Math.abs(lng - last.lng);
      if (dLat < 0.00004 && dLng < 0.00004) return; // ~5m
    }
    lastPosRef.current = { lat, lng };

    try {
      await fetch("/api/gps", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId,
          latitude:  lat,
          longitude: lng,
          speed:     Math.round(spd * 3.6), // m/s → km/h
          accuracy:  Math.round(acc),
        }),
      });
      setStatus("active");
    } catch {
      // Network error — will retry on next position event
      setStatus("paused");
    }
  }, [vehicleId, interval]);

  useEffect(() => {
    if (!vehicleId || !tripId) return;

    if (!("geolocation" in navigator)) {
      setStatus("unsupported");
      setErrorMsg("Perangkat tidak mendukung GPS");
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, speed: spd, accuracy: acc } = pos.coords;
        setAccuracy(Math.round(acc));
        setSpeed(spd != null ? Math.round(spd * 3.6) : null);
        pushLocation(latitude, longitude, spd ?? 0, acc);
      },
      (err) => {
        setStatus("error");
        switch (err.code) {
          case 1: setErrorMsg("Izin GPS ditolak. Aktifkan di pengaturan browser."); break;
          case 2: setErrorMsg("Sinyal GPS tidak tersedia."); break;
          case 3: setErrorMsg("Timeout mendapatkan GPS."); break;
          default: setErrorMsg("GPS error.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout:            10000,
        maximumAge:         2000,
      }
    );

    return () => {
      if (watchIdRef.current != null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [vehicleId, tripId, pushLocation]);

  // ── UI ──
  if (status === "unsupported") {
    return (
      <div className="flex items-center gap-2 bg-slate-100 text-slate-500 text-xs px-3 py-2 rounded-xl">
        <WifiOff className="w-3.5 h-3.5 flex-shrink-0" />
        <span>{errorMsg}</span>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col gap-1.5 bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2.5 rounded-xl max-w-sm">
        <div className="flex items-center gap-2 font-semibold">
          <WifiOff className="w-3.5 h-3.5 flex-shrink-0" />
          <span>GPS ditolak</span>
        </div>
        {errorMsg.includes("Izin") ? (
          <div className="text-[11px] text-red-600 space-y-1 pl-5">
            <p>Browser memblokir GPS karena koneksi <b>HTTP</b> (bukan HTTPS).</p>
            <p>Solusi di Chrome Android:</p>
            <p className="font-mono bg-red-100 px-1.5 py-1 rounded text-[10px] break-all">
              chrome://flags/#unsafely-treat-insecure-origin-as-secure
            </p>
            <p>Tambahkan <b>http://192.168.137.95:3000</b> lalu Relaunch.</p>
          </div>
        ) : (
          <p className="text-[11px] text-red-600 pl-5">{errorMsg}</p>
        )}
      </div>
    );
  }

  if (status === "starting") {
    return (
      <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs px-3 py-2 rounded-xl">
        <Loader2 className="w-3.5 h-3.5 flex-shrink-0 animate-spin" />
        <span>Menghubungkan GPS...</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl border ${
      status === "active"
        ? "bg-emerald-50 border-emerald-200 text-emerald-700"
        : "bg-amber-50 border-amber-200 text-amber-700"
    }`}>
      {status === "active" ? (
        <Navigation className="w-3.5 h-3.5 flex-shrink-0 animate-pulse" />
      ) : (
        <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
      )}
      <span className="font-medium">
        {status === "active" ? "GPS Aktif" : "GPS Tertunda"}
      </span>
      {speed != null && speed > 0 && (
        <span className="text-[10px] opacity-70">· {speed} km/h</span>
      )}
      {accuracy != null && (
        <span className="text-[10px] opacity-60">· ±{accuracy}m</span>
      )}
    </div>
  );
}
