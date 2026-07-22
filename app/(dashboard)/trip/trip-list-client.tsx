"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";
import {
  Route, MapPin, User, Clock, Gauge,
  Ambulance, Bus, Car, Search, X, Crosshair,
} from "lucide-react";
import { CompleteTripButton } from "./complete-trip-button";

const catIcon: Record<string, React.ReactNode> = {
  AMBULANS:          <Ambulance className="w-4 h-4 text-red-500" />,
  BUS:               <Bus className="w-4 h-4 text-blue-500" />,
  MOBIL_OPERASIONAL: <Car className="w-4 h-4 text-emerald-600" />,
  MOBIL_DIREKSI:     <Car className="w-4 h-4 text-purple-600" />,
};
const catBg: Record<string, string> = {
  AMBULANS: "bg-red-50", BUS: "bg-blue-50",
  MOBIL_OPERASIONAL: "bg-emerald-50", MOBIL_DIREKSI: "bg-purple-50",
};
const purposeLabel: Record<string, string> = {
  ANTAR_PASIEN: "Antar Pasien", JEMPUT_PASIEN: "Jemput Pasien",
  EMERGENCY: "Emergency", OPERASIONAL: "Operasional",
  KUNJUNGAN_DINAS: "Kunjungan Dinas", ANTAR_JEMPUT_KARYAWAN: "Antar Jemput",
  LOGISTIK: "Logistik", LAINNYA: "Lainnya",
};

type Trip = {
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
};

interface Props {
  trips: Trip[];
  total: number;
  isDriver?: boolean;
  /** Called when user clicks "Lacak di Peta" on an ongoing trip */
  onFocusVehicle?: (vehicleId: string) => void;
}

export function TripListClient({ trips, total, isDriver = false, onFocusVehicle }: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const filtered = useMemo(() => {
    return trips.filter((t) => {
      const matchSearch = !search ||
        t.vehicle.name.toLowerCase().includes(search.toLowerCase()) ||
        t.origin.toLowerCase().includes(search.toLowerCase()) ||
        t.destination.toLowerCase().includes(search.toLowerCase()) ||
        t.driver.user.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !status || t.status === status;
      return matchSearch && matchStatus;
    });
  }, [trips, search, status]);

  const hasFilter = search || status;

  return (
    <div className="flex flex-col h-full">
      {/* Filters */}
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kendaraan atau rute..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none"
        >
          <option value="">Semua Status</option>
          <option value="ONGOING">Berjalan</option>
          <option value="COMPLETED">Selesai</option>
          <option value="PLANNED">Dijadwalkan</option>
          <option value="CANCELLED">Dibatalkan</option>
        </select>
        {hasFilter && (
          <button
            onClick={() => { setSearch(""); setStatus(""); }}
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="text-[11px] text-slate-400 px-4 py-2 border-b border-slate-100">
        {filtered.length} dari {total} trip
      </div>

      {/* List */}
      <div className="overflow-y-auto flex-1" style={{ maxHeight: 440 }}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-slate-400">
            <Route className="w-8 h-8 mb-2 opacity-30" />
            <p className="text-xs">{hasFilter ? "Tidak ada trip yang cocok" : "Belum ada trip"}</p>
          </div>
        ) : filtered.map((t) => (
          <div key={t.id} className="flex flex-col gap-1.5 px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${catBg[t.vehicle.category] ?? "bg-slate-100"}`}>
                  {catIcon[t.vehicle.category] ?? <Car className="w-3.5 h-3.5 text-slate-500" />}
                </div>
                <span className="text-xs font-semibold text-slate-800 truncate">{t.vehicle.name}</span>
                {t.isEmergency && (
                  <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">EMERGENCY</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Badge status={t.status} />
                {t.status === "ONGOING" && onFocusVehicle && (
                  <button
                    onClick={() => onFocusVehicle(t.vehicleId)}
                    title="Lacak di peta"
                    className="text-[10px] bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
                  >
                    <Crosshair className="w-2.5 h-2.5" /> Lacak
                  </button>
                )}
                {t.status === "ONGOING" && (
                  <CompleteTripButton
                    tripId={t.id}
                    startKm={t.startKm}
                    vehicleName={t.vehicle.name}
                  />
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-9">
              <MapPin className="w-3 h-3 text-slate-400 flex-shrink-0" />
              <span className="truncate">{t.origin} → {t.destination}</span>
            </div>

            <div className="flex items-center gap-3 ml-9 text-[11px] text-slate-400 flex-wrap">
              {!isDriver && (
                <span className="flex items-center gap-1">
                  <User className="w-2.5 h-2.5" /> {t.driver.user.name}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" /> {formatDate(t.departureTime, "d MMM, HH:mm")}
              </span>
              {t.totalDistance != null && (
                <span className="flex items-center gap-1">
                  <Gauge className="w-2.5 h-2.5" /> {formatNumber(Math.round(t.totalDistance))} km
                </span>
              )}
            </div>

            <div className="ml-9">
              <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                {purposeLabel[t.purpose] ?? t.purpose}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
