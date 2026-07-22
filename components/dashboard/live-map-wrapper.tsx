"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const LiveMap = dynamic(
  () => import("./live-map").then(m => ({ default: m.LiveMap })),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full bg-slate-100 animate-pulse rounded-b-2xl flex flex-col items-center justify-center gap-2"
        style={{ height: 380 }}
      >
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Memuat peta...</p>
      </div>
    ),
  }
);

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

interface Props {
  vehicles: Vehicle[];
  height?: number;
  focusVehicleId?: string | null;
  /** Polling interval ms — default 4000 */
  pollInterval?: number;
}

export function LiveMapWrapper({ vehicles, height = 380, focusVehicleId, pollInterval = 4000 }: Props) {
  return (
    <div style={{ height, width: "100%" }} className="overflow-hidden rounded-b-2xl">
      <LiveMap
        vehicles={vehicles}
        height={height}
        focusVehicleId={focusVehicleId}
        pollInterval={pollInterval}
      />
    </div>
  );
}
