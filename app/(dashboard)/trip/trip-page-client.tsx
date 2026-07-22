"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { LiveMapWrapper } from "@/components/dashboard/live-map-wrapper";
import { TripListClient } from "./trip-list-client";
import { GpsTracker } from "@/components/gps/gps-tracker";
import { Route, Ambulance, Play, Square } from "lucide-react";

interface Vehicle {
  id: string;
  code: string;
  name: string;
  category: string;
  status: string;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
  lastSpeed?: number | null;
  lastLocation?: string | null;
  currentDriver?: { user: { name: string } } | null;
}

interface Trip {
  id: string;
  vehicleId: string;
  status: string;
  isEmergency: boolean;
  origin: string;
  destination: string;
  purpose: string;
  departureTime: Date;
  totalDistance?: number | null;
  startKm: number;
  vehicle: { name: string; code: string; category: string };
  driver: { user: { name: string } };
}

interface Props {
  trips: Trip[];
  activeVehicles: Vehicle[];
  isDriver: boolean;
  ongoing: number;
}

export function TripPageClient({ trips, activeVehicles, isDriver, ongoing }: Props) {
  const [focusVehicleId, setFocusVehicleId] = useState<string | null>(null);
  const [simRunning,     setSimRunning]     = useState(false);
  const simTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ongoingTrip = isDriver ? trips.find(t => t.status === "ONGOING") : null;

  async function tickSimulation() {
    try {
      await fetch("/api/gps/simulate", { method: "POST" });
    } catch { /* silent */ }
  }

  function startSimulation() {
    setSimRunning(true);
    tickSimulation();
    simTimerRef.current = setInterval(tickSimulation, 3000);
  }

  function stopSimulation() {
    setSimRunning(false);
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
  }

  useEffect(() => {
    return () => { if (simTimerRef.current) clearInterval(simTimerRef.current); };
  }, []);

  return (
    <div className="space-y-4">

      {/* GPS tracker bar — driver with active trip only */}
      {isDriver && ongoingTrip && (
        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-700 truncate">
              Mengirim GPS untuk: <span className="text-emerald-700">{ongoingTrip.vehicle.name}</span>
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {ongoingTrip.origin} → {ongoingTrip.destination}
            </p>
          </div>
          <GpsTracker vehicleId={ongoingTrip.vehicleId} tripId={ongoingTrip.id} />
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-5">

        {/* Live Map */}
        <Card className="overflow-hidden">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <CardTitle>Peta Tracking Realtime</CardTitle>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 text-xs font-medium bg-emerald-600 text-white rounded-full">Live</span>
              {ongoing > 0 && (
                <span className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
                  <Ambulance className="w-3 h-3" />
                  {ongoing} berjalan
                </span>
              )}
              {/* Simulation toggle — admin only */}
              {!isDriver && (
                <button
                  onClick={simRunning ? stopSimulation : startSimulation}
                  className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                    simRunning
                      ? "bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {simRunning ? (
                    <><Square className="w-3 h-3 fill-current" /> Stop Simulasi</>
                  ) : (
                    <><Play className="w-3 h-3 fill-current" /> Simulasi GPS</>
                  )}
                </button>
              )}
              {focusVehicleId && (
                <button
                  onClick={() => setFocusVehicleId(null)}
                  className="text-xs text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-full transition-colors"
                >
                  ✕ Reset fokus
                </button>
              )}
            </div>
          </CardHeader>
          <LiveMapWrapper
            vehicles={activeVehicles}
            height={440}
            focusVehicleId={focusVehicleId}
            pollInterval={3000}
          />
        </Card>

        {/* Trip list */}
        <Card className="overflow-hidden flex flex-col">
          <CardHeader>
            <CardTitle>{isDriver ? "Perjalanan Saya" : "Daftar Trip"}</CardTitle>
            <span className="text-xs text-slate-500">
              {trips.length} {isDriver ? "trip saya" : "total"}
            </span>
          </CardHeader>
          {trips.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-slate-400">
              <Route className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">
                {isDriver ? "Anda belum memiliki riwayat perjalanan" : "Belum ada trip"}
              </p>
            </div>
          ) : (
            <TripListClient
              trips={trips}
              total={trips.length}
              isDriver={isDriver}
              onFocusVehicle={setFocusVehicleId}
            />
          )}
        </Card>
      </div>
    </div>
  );
}
