"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Car, Search, Fuel, Gauge, Calendar,
  MapPin, User, Wrench, Ambulance, Bus, Truck, X,
} from "lucide-react";
import Link from "next/link";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { EditVehicleButton } from "./edit-vehicle-button";
import { AssignDriverButton } from "./assign-driver-button";

const catIcon: Record<string, React.ReactNode> = {
  AMBULANS:              <Ambulance className="w-5 h-5 text-red-500" />,
  BUS:                   <Bus className="w-5 h-5 text-blue-500" />,
  MOBIL_OPERASIONAL:     <Car className="w-5 h-5 text-emerald-600" />,
  MOBIL_DIREKSI:         <Car className="w-5 h-5 text-purple-600" />,
  KENDARAAN_LOGISTIK:    <Truck className="w-5 h-5 text-amber-600" />,
  KENDARAAN_MAINTENANCE: <Wrench className="w-5 h-5 text-slate-600" />,
};
const catBg: Record<string, string> = {
  AMBULANS: "bg-red-50", BUS: "bg-blue-50",
  MOBIL_OPERASIONAL: "bg-emerald-50", MOBIL_DIREKSI: "bg-purple-50",
  KENDARAAN_LOGISTIK: "bg-amber-50", KENDARAAN_MAINTENANCE: "bg-slate-100",
};
const effColor = (e: number) =>
  e >= 10 ? "text-emerald-700 bg-emerald-50" :
  e >= 7  ? "text-amber-700 bg-amber-50" :
            "text-red-700 bg-red-50";

type Vehicle = {
  id: string;
  code: string;
  name: string;
  category: string;
  plateNumber: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  fuelCapacity: number;
  status: string;
  currentKm: number;
  lastLocation?: string | null;
  currentDriver?: { id: string; user: { name: string } } | null;
  _count: { trips: number; fuelLogs: number };
  avgEfficiency?: number | null;
};

interface Props {
  vehicles: Vehicle[];
  drivers: { id: string; user: { name: string } }[];
}

export function KendaraanClient({ vehicles, drivers }: Props) {
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus]     = useState("");

  const filtered = useMemo(() => {
    return vehicles.filter((v) => {
      const matchSearch =
        !search ||
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
        v.code.toLowerCase().includes(search.toLowerCase());
      const matchCategory = !category || v.category === category;
      const matchStatus   = !status   || v.status === status;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [vehicles, search, category, status]);

  const hasFilter = search || category || status;

  return (
    <div className="space-y-4">
      {/* Search + Filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, plat, atau kode..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
        >
          <option value="">Semua Kategori</option>
          <option value="AMBULANS">Ambulans</option>
          <option value="BUS">Bus</option>
          <option value="MOBIL_OPERASIONAL">Mobil Operasional</option>
          <option value="MOBIL_DIREKSI">Mobil Direksi</option>
          <option value="KENDARAAN_LOGISTIK">Kendaraan Logistik</option>
          <option value="KENDARAAN_MAINTENANCE">Kendaraan Maintenance</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
        >
          <option value="">Semua Status</option>
          <option value="BERJALAN">Berjalan</option>
          <option value="AKTIF">Aktif</option>
          <option value="STANDBY">Standby</option>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="TIDAK_AKTIF">Tidak Aktif</option>
        </select>
        {hasFilter && (
          <button
            onClick={() => { setSearch(""); setCategory(""); setStatus(""); }}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl px-3 py-2 hover:bg-slate-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Reset
          </button>
        )}
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} dari {vehicles.length} kendaraan
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-slate-400">
          <Car className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {hasFilter ? "Tidak ada kendaraan yang cocok" : "Belum ada kendaraan terdaftar"}
          </p>
          {hasFilter && (
            <button
              onClick={() => { setSearch(""); setCategory(""); setStatus(""); }}
              className="mt-2 text-xs text-emerald-600 hover:underline"
            >
              Hapus filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filtered.map((v) => {
            const eff = v.avgEfficiency ?? 0;
            return (
              <Link key={v.id} href={`/kendaraan/${v.id}`}>
                <Card className="hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer h-full">
                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0", catBg[v.category] ?? "bg-slate-100")}>
                          {catIcon[v.category] ?? <Car className="w-5 h-5 text-slate-500" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">{v.name}</p>
                          <p className="text-xs text-slate-400 font-mono">{v.plateNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge status={v.status} />
                        <EditVehicleButton vehicle={v} />
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 mb-3">
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-900">{formatNumber(Math.round(v.currentKm))}</p>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
                          <Gauge className="w-2.5 h-2.5" /> KM
                        </p>
                      </div>
                      <div className="text-center">
                        {eff > 0 ? (
                          <p className={cn("text-sm font-bold px-1.5 py-0.5 rounded-full", effColor(eff))}>
                            {eff}
                          </p>
                        ) : (
                          <p className="text-sm font-bold text-slate-400">—</p>
                        )}
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
                          <Fuel className="w-2.5 h-2.5" /> km/L
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-900">{v.year}</p>
                        <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
                          <Calendar className="w-2.5 h-2.5" /> Tahun
                        </p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs mb-2">
                      <div className="flex items-center gap-1 text-slate-500 truncate">
                        <User className="w-3 h-3 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{v.currentDriver?.user.name ?? "Belum ditugaskan"}</span>
                      </div>
                      {v.lastLocation && (
                        <div className="flex items-center gap-1 text-slate-400 flex-shrink-0">
                          <MapPin className="w-3 h-3" />
                          <span className="text-[10px] truncate max-w-[80px]">{v.lastLocation}</span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-3">
                        <span>{v._count.trips} Trip</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span>{v._count.fuelLogs} Isi BBM</span>
                      </div>
                      <AssignDriverButton
                        vehicleId={v.id}
                        vehicleName={v.name}
                        currentDriverId={v.currentDriver?.id ?? null}
                        drivers={drivers}
                      />
                    </div>                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
