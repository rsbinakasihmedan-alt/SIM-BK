"use client";

import { useState, useMemo } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Fuel, AlertTriangle, CheckCircle2, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ── Fuel type badge colors ─────────────────────────────────────────
const FUEL_TYPE_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  "Pertalite":        { bg: "bg-green-100",  text: "text-green-800",  dot: "bg-green-500"  },
  "Pertamax":         { bg: "bg-blue-100",   text: "text-blue-800",   dot: "bg-blue-500"   },
  "Pertamax Turbo":   { bg: "bg-purple-100", text: "text-purple-800", dot: "bg-purple-500" },
  "Dexlite":          { bg: "bg-yellow-100", text: "text-yellow-800", dot: "bg-yellow-500" },
  "Pertamina Dex":    { bg: "bg-orange-100", text: "text-orange-800", dot: "bg-orange-500" },
  "Solar":            { bg: "bg-amber-100",  text: "text-amber-800",  dot: "bg-amber-500"  },
  "Pertamax Racing":  { bg: "bg-red-100",    text: "text-red-800",    dot: "bg-red-500"    },
};

function FuelTypeBadge({ type }: { type: string }) {
  const style = FUEL_TYPE_STYLE[type] ?? { bg: "bg-slate-100", text: "text-slate-700", dot: "bg-slate-400" };
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap", style.bg, style.text)}>
      <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", style.dot)} />
      {type}
    </span>
  );
}

type FuelLog = {
  id: string;
  liters: number;
  totalCost: number;
  efficiency?: number | null;
  isAnomaly: boolean;
  date: Date;
  spbu: string;
  fuelType: string;
  vehicle: { name: string; code: string };
  driver: { user: { name: string } };
};

export function BBMTableClient({ logs }: { logs: FuelLog[] }) {
  const [search,   setSearch]   = useState("");
  const [filter,   setFilter]   = useState<"all" | "anomali" | "normal">("all");
  const [fuelType, setFuelType] = useState("");

  const filtered = useMemo(() => {
    return logs.filter((l) => {
      const matchSearch = !search ||
        l.vehicle.name.toLowerCase().includes(search.toLowerCase()) ||
        l.driver.user.name.toLowerCase().includes(search.toLowerCase()) ||
        l.spbu.toLowerCase().includes(search.toLowerCase());
      const matchFilter =
        filter === "all"     ? true :
        filter === "anomali" ? l.isAnomaly :
        !l.isAnomaly;
      const matchFuelType = !fuelType || l.fuelType === fuelType;
      return matchSearch && matchFilter && matchFuelType;
    });
  }, [logs, search, filter, fuelType]);

  const hasFilter = search || filter !== "all" || fuelType;

  // Unique fuel types from data
  const fuelTypes = Array.from(new Set(logs.map(l => l.fuelType))).sort();

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-100 flex-wrap">
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kendaraan atau SPBU..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center gap-1">
          {(["all", "normal", "anomali"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "text-xs px-3 py-1.5 rounded-lg font-medium transition-colors",
                filter === f
                  ? f === "anomali" ? "bg-red-100 text-red-700" : "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              )}
            >
              {f === "all" ? "Semua" : f === "normal" ? "Normal" : "Anomali"}
            </button>
          ))}
        </div>
        {/* Jenis BBM filter */}
        <select
          value={fuelType}
          onChange={(e) => setFuelType(e.target.value)}
          className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500/30"
        >
          <option value="">Semua Jenis BBM</option>
          {fuelTypes.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        {hasFilter && (
          <button
            onClick={() => { setSearch(""); setFilter("all"); setFuelType(""); }}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700"
          >
            <X className="w-3 h-3" /> Reset
          </button>
        )}
        <span className="text-xs text-slate-400 ml-auto">{filtered.length} data</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {["Kendaraan", "Pengemudi", "Tanggal", "SPBU", "Jenis BBM", "Volume", "Total Biaya", "km/L", "Status"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                  <Fuel className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  {search ? "Tidak ada data yang cocok" : "Belum ada data BBM"}
                </td>
              </tr>
            ) : filtered.map((l) => (
              <tr key={l.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-semibold text-slate-900">{l.vehicle.name}</span>
                  <span className="text-slate-400 text-xs ml-1.5">({l.vehicle.code})</span>
                </td>
                <td className="px-4 py-3 text-slate-600">{l.driver.user.name}</td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{formatDate(l.date)}</td>
                <td className="px-4 py-3 text-slate-600 max-w-[140px] truncate">{l.spbu}</td>
                <td className="px-4 py-3">
                  <FuelTypeBadge type={l.fuelType} />
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">{l.liters} L</td>
                <td className="px-4 py-3 font-medium text-slate-900">{formatCurrency(l.totalCost)}</td>
                <td className="px-4 py-3">
                  {l.efficiency != null ? (
                    <span className={cn("font-bold text-sm",
                      l.efficiency >= 8 ? "text-emerald-700" :
                      l.efficiency >= 6 ? "text-amber-700" : "text-red-700"
                    )}>
                      {l.efficiency}
                    </span>
                  ) : "—"}
                </td>
                <td className="px-4 py-3">
                  {l.isAnomaly ? (
                    <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      <AlertTriangle className="w-3 h-3" /> Anomali
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Normal
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
