import { notFound } from "next/navigation";
import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { formatDate, formatNumber, formatCurrency } from "@/lib/utils";
import {
  Car, Fuel, Gauge, Calendar, User, MapPin,
  Route, Wrench, AlertTriangle, ChevronLeft,
  Ambulance, Bus, Truck, Phone, Activity,
} from "lucide-react";
import Link from "next/link";
import { EditVehicleButton } from "../edit-vehicle-button";
import { LiveMapWrapper } from "@/components/dashboard/live-map-wrapper";

type Params = { params: Promise<{ id: string }> };

const catBg: Record<string, string> = {
  AMBULANS: "bg-red-50", BUS: "bg-blue-50",
  MOBIL_OPERASIONAL: "bg-emerald-50", MOBIL_DIREKSI: "bg-purple-50",
  KENDARAAN_LOGISTIK: "bg-amber-50", KENDARAAN_MAINTENANCE: "bg-slate-100",
};
const catEmoji: Record<string, string> = {
  AMBULANS: "🚑", BUS: "🚌", MOBIL_OPERASIONAL: "🚗",
  MOBIL_DIREKSI: "🚙", KENDARAAN_LOGISTIK: "🚛", KENDARAAN_MAINTENANCE: "🔧",
};

export default async function VehicleDetailPage({ params }: Params) {
  const { id } = await params;

  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      currentDriver: { include: { user: { select: { name: true, phone: true, email: true } } } },
      trips: {
        take: 8, orderBy: { departureTime: "desc" },
        include: { driver: { include: { user: { select: { name: true } } } } },
      },
      fuelLogs:    { take: 8, orderBy: { date: "desc" } },
      maintenance: { take: 6, orderBy: { scheduledDate: "desc" } },
    },
  }).catch(() => null);

  if (!vehicle) notFound();

  const effLogs = vehicle.fuelLogs.filter(l => l.efficiency !== null);
  const avgEff  = effLogs.length > 0
    ? (effLogs.reduce((s, l) => s + (l.efficiency ?? 0), 0) / effLogs.length).toFixed(1)
    : "—";

  const totalFuelCost = vehicle.fuelLogs.reduce((s, l) => s + l.totalCost, 0);
  const lastSeen = vehicle.lastSeenAt
    ? formatDate(vehicle.lastSeenAt, "d MMM yyyy, HH:mm")
    : "—";

  // Pass to map
  const mapVehicle = [{
    id:             vehicle.id,
    name:           vehicle.name,
    category:       vehicle.category,
    status:         vehicle.status,
    lastLatitude:   vehicle.lastLatitude,
    lastLongitude:  vehicle.lastLongitude,
    lastSpeed:      vehicle.lastSpeed,
    lastLocation:   vehicle.lastLocation,
    currentDriver:  vehicle.currentDriver
      ? { user: { name: vehicle.currentDriver.user.name } }
      : null,
  }];

  return (
    <div>
      <Topbar
        title={vehicle.name}
        subtitle={`${vehicle.brand} ${vehicle.model} · ${vehicle.plateNumber}`}
        actions={
          <div className="flex items-center gap-2">
            <EditVehicleButton vehicle={{
              id: vehicle.id, name: vehicle.name, code: vehicle.code,
              plateNumber: vehicle.plateNumber, brand: vehicle.brand,
              model: vehicle.model, year: vehicle.year, color: vehicle.color,
              fuelCapacity: vehicle.fuelCapacity, currentKm: vehicle.currentKm,
              status: vehicle.status, category: vehicle.category,
            }} />
            <Link
              href="/kendaraan"
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl px-3 py-1.5 bg-white hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Kembali
            </Link>
          </div>
        }
      />
      <div className="p-6 space-y-5">

        {/* ── Header card ── */}
        <Card>
          <CardContent className="p-5">
            <div className="flex items-start gap-5 flex-wrap">
              {/* Category icon */}
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0 ${catBg[vehicle.category] ?? "bg-slate-100"}`}>
                {catEmoji[vehicle.category] ?? "🚗"}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap mb-3">
                  <h2 className="text-xl font-extrabold text-slate-900">{vehicle.name}</h2>
                  <Badge status={vehicle.status} />
                  <span className="text-xs bg-slate-100 text-slate-600 font-mono px-2 py-0.5 rounded-full">
                    {vehicle.code}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-1.5 text-sm">
                  {[
                    ["Plat Nomor",    vehicle.plateNumber],
                    ["Merk / Model",  `${vehicle.brand} ${vehicle.model}`],
                    ["Tahun",         vehicle.year.toString()],
                    ["Warna",         vehicle.color],
                    ["Kapasitas BBM", `${vehicle.fuelCapacity} L`],
                    ["Terakhir Aktif", lastSeen],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <span className="text-slate-400 text-xs">{k}</span>
                      <p className="font-semibold text-slate-800 text-sm">{v}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* KPI mini */}
              <div className="grid grid-cols-3 gap-3 flex-shrink-0">
                {[
                  { label: "KM Saat Ini",  value: `${formatNumber(Math.round(vehicle.currentKm))}`, unit: "km",    icon: <Gauge className="w-4 h-4" />,  color: "text-emerald-600", bg: "bg-emerald-50" },
                  { label: "Avg Efisiensi", value: avgEff,                                            unit: "km/L", icon: <Fuel className="w-4 h-4" />,   color: "text-amber-600",   bg: "bg-amber-50"   },
                  { label: "Total Trip",   value: vehicle.trips.length.toString(),                    unit: "trip", icon: <Route className="w-4 h-4" />,  color: "text-blue-600",    bg: "bg-blue-50"    },
                ].map(({ label, value, unit, icon, color, bg }) => (
                  <div key={label} className={`rounded-2xl p-3.5 text-center ${bg}`}>
                    <div className={`flex justify-center mb-1 ${color}`}>{icon}</div>
                    <p className={`text-lg font-extrabold ${color}`}>{value}</p>
                    <p className="text-[10px] text-slate-500">{unit}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Driver + location row */}
            <div className="flex items-center gap-6 mt-4 pt-4 border-t border-slate-100 flex-wrap text-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-medium">
                  {vehicle.currentDriver?.user.name ?? "Belum ditugaskan"}
                </span>
                {vehicle.currentDriver?.user.phone && (
                  <a href={`tel:${vehicle.currentDriver.user.phone}`}
                     className="flex items-center gap-1 text-slate-400 hover:text-emerald-600 transition-colors">
                    <Phone className="w-3 h-3" />
                    {vehicle.currentDriver.user.phone}
                  </a>
                )}
              </div>
              {vehicle.lastLocation && (
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>{vehicle.lastLocation}</span>
                  {vehicle.lastSpeed != null && vehicle.lastSpeed > 0 && (
                    <span className="text-emerald-600 font-semibold">· {vehicle.lastSpeed} km/h</span>
                  )}
                </div>
              )}
              {vehicle.status === "BERJALAN" && (
                <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold">
                  <Activity className="w-3 h-3 animate-pulse" /> Sedang Berjalan
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── GPS Map (jika ada koordinat) ── */}
        {vehicle.lastLatitude && vehicle.lastLongitude && (
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Posisi GPS Terakhir
              </CardTitle>
              <span className="text-xs text-slate-500">{lastSeen}</span>
            </CardHeader>
            <LiveMapWrapper vehicles={mapVehicle} height={280} autoRefresh={false} />
          </Card>
        )}

        {/* ── Trips + Fuel + Maintenance ── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

          {/* Trip */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route className="w-4 h-4 text-blue-500" /> Trip Terbaru
              </CardTitle>
              <span className="text-xs text-slate-500">{vehicle.trips.length} data</span>
            </CardHeader>
            <CardContent className="p-0 pb-2">
              {vehicle.trips.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada trip</p>
              ) : vehicle.trips.map(t => (
                <div key={t.id} className="px-4 py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-800 truncate max-w-[160px]">
                      {t.origin} → {t.destination}
                    </span>
                    <Badge status={t.status} dot={false} />
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span>{t.driver.user.name}</span>
                    <span>·</span>
                    <span>{formatDate(t.departureTime, "d MMM, HH:mm")}</span>
                    {t.totalDistance && (
                      <span className="text-slate-600 font-medium">{formatNumber(Math.round(t.totalDistance))} km</span>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Fuel */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fuel className="w-4 h-4 text-amber-500" /> Pengisian BBM
              </CardTitle>
              <span className="text-xs text-slate-500">{formatCurrency(totalFuelCost)} total</span>
            </CardHeader>
            <CardContent className="p-0 pb-2">
              {vehicle.fuelLogs.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada data BBM</p>
              ) : vehicle.fuelLogs.map(l => (
                <div key={l.id} className="px-4 py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-slate-800">
                      {l.liters} L · {formatCurrency(l.totalCost)}
                    </span>
                    {l.isAnomaly ? (
                      <span className="text-[10px] bg-red-100 text-red-700 font-semibold px-1.5 py-0.5 rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" /> Anomali
                      </span>
                    ) : l.efficiency ? (
                      <span className={`text-[10px] font-semibold ${
                        l.efficiency >= 8 ? "text-emerald-700" : l.efficiency >= 6 ? "text-amber-700" : "text-red-700"
                      }`}>{l.efficiency} km/L</span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-500">{l.spbu} · {formatDate(l.date)}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Maintenance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-4 h-4 text-cyan-600" /> Riwayat Perawatan
              </CardTitle>
              <Link href="/perawatan" className="text-xs text-emerald-600 font-medium hover:underline">
                Jadwalkan
              </Link>
            </CardHeader>
            <CardContent className="p-0 pb-2">
              {vehicle.maintenance.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">Belum ada jadwal perawatan</p>
              ) : vehicle.maintenance.map(m => {
                const overdue = m.scheduledDate < new Date() && m.status !== "COMPLETED";
                const statusCls =
                  m.status === "COMPLETED"  ? "bg-emerald-100 text-emerald-700" :
                  m.status === "IN_PROGRESS"? "bg-purple-100 text-purple-700" :
                  overdue                   ? "bg-red-100 text-red-700" :
                                              "bg-blue-100 text-blue-700";
                const statusLbl =
                  m.status === "COMPLETED"  ? "Selesai" :
                  m.status === "IN_PROGRESS"? "Proses" :
                  overdue                   ? "Overdue" : "Terjadwal";
                return (
                  <div key={m.id} className="px-4 py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-slate-800">
                        {m.type.replace(/_/g, " ")}
                      </span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${statusCls}`}>
                        {statusLbl}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5" />
                        {formatDate(m.scheduledDate)}
                      </span>
                      {m.workshop && <span>🔧 {m.workshop}</span>}
                      {m.cost && <span className="font-medium text-slate-700">{formatCurrency(m.cost)}</span>}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
