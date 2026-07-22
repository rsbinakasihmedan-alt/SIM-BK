"use client";

/**
 * GPS Simulator — hanya untuk demo/testing.
 * Menggerakkan posisi kendaraan secara simulasi di sekitar koordinat RS.
 * Hapus komponen ini di production jika menggunakan GPS tracker hardware.
 */

import { useEffect, useRef, useState } from "react";
import { Activity, Pause, Play } from "lucide-react";

interface Vehicle {
  id: string;
  name: string;
  status: string;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
}

interface Props {
  vehicles: Vehicle[];
  onUpdate?: () => void;
}

// Routes around Yogyakarta for simulation
const ROUTES: [number, number][][] = [
  // Route 1: Around Kaliurang
  [[-7.773, 110.352], [-7.770, 110.358], [-7.765, 110.362], [-7.760, 110.355], [-7.765, 110.348], [-7.773, 110.352]],
  // Route 2: Ring Road
  [[-7.810, 110.340], [-7.815, 110.355], [-7.820, 110.368], [-7.815, 110.378], [-7.808, 110.370], [-7.810, 110.340]],
  // Route 3: Solo road
  [[-7.780, 110.380], [-7.785, 110.390], [-7.790, 110.400], [-7.785, 110.395], [-7.780, 110.382], [-7.780, 110.380]],
];

export function GpsSimulator({ vehicles, onUpdate }: Props) {
  const [running, setRunning]   = useState(false);
  const [tick, setTick]         = useState(0);
  const routeIdxRef             = useRef<Record<string, number>>({});
  const waypointIdxRef          = useRef<Record<string, number>>({});
  const intervalRef             = useRef<ReturnType<typeof setInterval> | null>(null);

  const activeVehicles = vehicles.filter(v => v.status === "BERJALAN");

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(async () => {
      for (let i = 0; i < activeVehicles.length; i++) {
        const v = activeVehicles[i];
        if (!routeIdxRef.current[v.id]) routeIdxRef.current[v.id] = i % ROUTES.length;
        if (waypointIdxRef.current[v.id] == null) waypointIdxRef.current[v.id] = 0;

        const route    = ROUTES[routeIdxRef.current[v.id]];
        const wpIdx    = waypointIdxRef.current[v.id];
        const waypoint = route[wpIdx];

        // Move slightly towards next waypoint
        const nextWp  = route[(wpIdx + 1) % route.length];
        const lat     = waypoint[0] + (nextWp[0] - waypoint[0]) * 0.3 + (Math.random() - 0.5) * 0.0003;
        const lng     = waypoint[1] + (nextWp[1] - waypoint[1]) * 0.3 + (Math.random() - 0.5) * 0.0003;
        const speed   = 30 + Math.round(Math.random() * 40);

        // Advance waypoint
        waypointIdxRef.current[v.id] = (wpIdx + 1) % route.length;

        try {
          await fetch(`/api/gps`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ vehicleId: v.id, latitude: lat, longitude: lng, speed }),
          });
        } catch {/* ignore */}
      }
      setTick(t => t + 1);
      onUpdate?.();
    }, 4000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, activeVehicles, onUpdate]);

  if (activeVehicles.length === 0) return null;

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
      <Activity className={`w-3.5 h-3.5 ${running ? "text-emerald-500 animate-pulse" : "text-slate-400"}`} />
      <span className="text-slate-600 font-medium">GPS Sim</span>
      {running && <span className="text-slate-400">tick {tick}</span>}
      <button
        onClick={() => setRunning(r => !r)}
        className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold transition-colors ${
          running ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
        }`}
      >
        {running ? <><Pause className="w-2.5 h-2.5" /> Stop</> : <><Play className="w-2.5 h-2.5" /> Start</>}
      </button>
    </div>
  );
}
