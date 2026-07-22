"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber, initials } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { UserCheck, Star, Route, Gauge, Phone, CreditCard, Search, X, Car } from "lucide-react";
import { EditDriverButton } from "./edit-driver-button";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} className={cn("w-3.5 h-3.5", rating >= s ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200")} />
      ))}
      <span className="ml-1.5 text-xs font-semibold text-slate-700">{rating.toFixed(1)}</span>
    </div>
  );
}

const gradients = [
  "from-emerald-500 to-teal-600",
  "from-blue-500 to-cyan-600",
  "from-purple-500 to-violet-600",
  "from-amber-500 to-orange-500",
  "from-red-500 to-rose-600",
  "from-slate-600 to-slate-700",
];

type Driver = {
  id: string;
  userId: string;
  nik: string;
  simNumber: string;
  simType: string;
  simExpiry: Date;
  rating: number;
  totalTrips: number;
  totalKm: number;
  status: string;
  user: { name: string; email: string; phone?: string | null };
  currentVehicle?: { name: string; code: string; category: string } | null;
};

export function DriverGridClient({ drivers }: { drivers: Driver[] }) {
  const [search, setSearch]   = useState("");
  const [status, setStatus]   = useState("");

  const filtered = useMemo(() => {
    return drivers.filter((d) => {
      const matchSearch = !search ||
        d.user.name.toLowerCase().includes(search.toLowerCase()) ||
        d.user.email.toLowerCase().includes(search.toLowerCase()) ||
        d.simNumber.toLowerCase().includes(search.toLowerCase()) ||
        d.nik.includes(search);
      const matchStatus = !status || d.status === status;
      return matchSearch && matchStatus;
    });
  }, [drivers, search, status]);

  const hasFilter = search || status;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau NIK..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none"
        >
          <option value="">Semua Status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="ON_LEAVE">Cuti</option>
          <option value="INACTIVE">Tidak Aktif</option>
        </select>
        {hasFilter && (
          <button
            onClick={() => { setSearch(""); setStatus(""); }}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl px-3 py-2 hover:bg-slate-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Reset
          </button>
        )}
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} dari {drivers.length} pengemudi
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-slate-400">
          <UserCheck className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {hasFilter ? "Tidak ada pengemudi yang cocok" : "Belum ada pengemudi terdaftar"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filtered.map((d, i) => (
            <Card key={d.id} className="hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="p-5">
                {/* Avatar + name */}
                <div className="flex items-start gap-3 mb-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-base flex-shrink-0 bg-gradient-to-br shadow-md",
                    gradients[i % gradients.length]
                  )}>
                    {initials(d.user.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">{d.user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{d.user.email}</p>
                    <div className="mt-1">
                      <Badge
                        status={d.status === "ACTIVE" ? "AKTIF" : d.status === "ON_LEAVE" ? "STANDBY" : "TIDAK_AKTIF"}
                        dot={false}
                      >
                        {d.status === "ACTIVE" ? "Aktif" : d.status === "ON_LEAVE" ? "Cuti" : "Tidak Aktif"}
                      </Badge>
                    </div>
                  </div>
                  <EditDriverButton driver={d} />
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 mb-3">
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-900">{formatNumber(d.totalTrips)}</p>
                    <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5 mt-0.5">
                      <Route className="w-2.5 h-2.5" /> Trip
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-900">
                      {d.totalKm >= 1000 ? `${(d.totalKm / 1000).toFixed(1)}K` : formatNumber(Math.round(d.totalKm))}
                    </p>
                    <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5 mt-0.5">
                      <Gauge className="w-2.5 h-2.5" /> km
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-900">{d.rating.toFixed(1)}</p>
                    <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5 mt-0.5">
                      <Star className="w-2.5 h-2.5" /> Rating
                    </p>
                  </div>
                </div>

                <div className="mb-3"><RatingStars rating={d.rating} /></div>

                {/* Info */}
                <div className="space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>SIM {d.simType} · {d.simNumber}</span>
                    <span className="ml-auto text-slate-400 flex-shrink-0">s/d {formatDate(d.simExpiry, "MMM yyyy")}</span>
                  </div>
                  {d.user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span>{d.user.phone}</span>
                    </div>
                  )}
                </div>

                {/* Assigned vehicle */}
                {d.currentVehicle && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-[11px] text-slate-400 mb-1">Kendaraan Ditugaskan</p>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 flex items-center gap-2">
                      <span className="text-base">
                        {d.currentVehicle.category === "AMBULANS" ? "🚑" :
                         d.currentVehicle.category === "BUS" ? "🚌" : "🚗"}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-emerald-800 truncate">{d.currentVehicle.name}</p>
                        <p className="text-[10px] text-emerald-600">{d.currentVehicle.code}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
