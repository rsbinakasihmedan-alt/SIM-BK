import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { KpiCard } from "@/components/dashboard/kpi-card";
export const dynamic = "force-dynamic";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FuelTrendChart, EfficiencyChart, type FuelDay, type EffCat } from "@/components/dashboard/fuel-chart";
import { LiveMapWrapper } from "@/components/dashboard/live-map-wrapper";
import {
  Car, Route, Fuel, TrendingUp,
  Bell, MapPin, Clock, ChevronRight, Activity, AlertTriangle, Ambulance,
  CheckCircle2, Flag, User, Gauge, Star,
} from "lucide-react";
import { formatCurrency, formatNumber, timeAgo, formatDate } from "@/lib/utils";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDriverContext } from "@/lib/driver-context";

/* ─── Admin data fetching ─────────────────────────────────── */

async function getAdminDashboardData() {
  try {
    const now = new Date();
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - 7);
    const startOfLastWeek = new Date(now); startOfLastWeek.setDate(now.getDate() - 14);

    const [
      totalVehicles, vehiclesByStatus,
      tripsThisWeek, tripsLastWeek,
      fuelThisWeek, fuelLastWeek,
      recentTrips, activeVehicles, notifications,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.groupBy({ by: ["status"], _count: true }),
      prisma.trip.count({ where: { departureTime: { gte: startOfWeek } } }),
      prisma.trip.count({ where: { departureTime: { gte: startOfLastWeek, lt: startOfWeek } } }),
      prisma.fuelLog.aggregate({
        where: { date: { gte: startOfWeek } },
        _sum: { liters: true, totalCost: true },
        _count: true,
      }),
      prisma.fuelLog.aggregate({
        where: { date: { gte: startOfLastWeek, lt: startOfWeek } },
        _sum: { liters: true },
      }),
      prisma.trip.findMany({
        take: 5, orderBy: { departureTime: "desc" },
        include: {
          vehicle: { select: { name: true, code: true, category: true } },
          driver: { select: { user: { select: { name: true } } } },
        },
      }),
      prisma.vehicle.findMany({
        where: { status: { in: ["BERJALAN", "AKTIF", "STANDBY"] } },
        take: 8, orderBy: { updatedAt: "desc" },
        select: {
          id: true, code: true, name: true, category: true, status: true,
          lastLatitude: true, lastLongitude: true, lastSpeed: true, lastLocation: true,
          currentDriver: { select: { user: { select: { name: true } } } },
        },
      }),
      prisma.notification.findMany({
        take: 5, orderBy: { createdAt: "desc" },
        where: { isRead: false },
      }),
    ]);

    const statusMap = Object.fromEntries(vehiclesByStatus.map((v) => [v.status, v._count]));
    const fuelLiters = fuelThisWeek._sum.liters ?? 0;
    const fuelCost   = fuelThisWeek._sum.totalCost ?? 0;
    const prevFuel   = fuelLastWeek._sum.liters ?? 1;
    const fuelTrend  = prevFuel > 0 ? Math.round(((fuelLiters - prevFuel) / prevFuel) * 100) : 0;
    const tripTrend  = tripsLastWeek > 0 ? Math.round(((tripsThisWeek - tripsLastWeek) / tripsLastWeek) * 100) : 0;

    const effLogs = await prisma.fuelLog.findMany({
      where: { date: { gte: startOfWeek }, efficiency: { not: null } },
      select: { efficiency: true }, take: 50,
    });
    const avgEff = effLogs.length > 0
      ? Math.round((effLogs.reduce((s, l) => s + (l.efficiency ?? 0), 0) / effLogs.length) * 10) / 10
      : 0;

    const days = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
    const fuelByDay = await prisma.fuelLog.findMany({
      where: { date: { gte: startOfWeek } },
      select: { date: true, liters: true },
    });
    const fuelDayMap: Record<number, number> = {};
    fuelByDay.forEach(f => {
      const d = new Date(f.date).getDay();
      fuelDayMap[d] = (fuelDayMap[d] ?? 0) + f.liters;
    });
    const fuelChartData: FuelDay[] = Array.from({ length: 7 }, (_, i) => {
      const dayIdx = (new Date().getDay() - 6 + i + 7) % 7;
      return { day: days[dayIdx], konsumsi: Math.round(fuelDayMap[dayIdx] ?? 0) };
    });

    const catColors: Record<string, string> = {
      AMBULANS: "#ef4444", BUS: "#3b82f6",
      MOBIL_OPERASIONAL: "#10b981", MOBIL_DIREKSI: "#8b5cf6",
      KENDARAAN_LOGISTIK: "#f59e0b",
    };
    const catLabels: Record<string, string> = {
      AMBULANS: "Ambulans", BUS: "Bus",
      MOBIL_OPERASIONAL: "Mobil Ops", MOBIL_DIREKSI: "Direksi",
      KENDARAAN_LOGISTIK: "Logistik",
    };
    const effByCategory = await prisma.fuelLog.findMany({
      where: { date: { gte: startOfWeek }, efficiency: { not: null } },
      include: { vehicle: { select: { category: true } } },
    });
    const catEffMap: Record<string, number[]> = {};
    effByCategory.forEach(l => {
      const cat = l.vehicle.category;
      if (!catEffMap[cat]) catEffMap[cat] = [];
      catEffMap[cat].push(l.efficiency!);
    });
    const effChartData: EffCat[] = Object.entries(catEffMap).map(([cat, vals]) => ({
      name:  catLabels[cat] ?? cat,
      value: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10,
      fill:  catColors[cat] ?? "#94a3b8",
    }));

    return {
      totalVehicles,
      activeVehicles: (statusMap["BERJALAN"] ?? 0) + (statusMap["AKTIF"] ?? 0),
      maintenanceVehicles: statusMap["MAINTENANCE"] ?? 0,
      tripsThisWeek, tripTrend,
      fuelLiters, fuelCost, fuelTrend,
      avgEff, recentTrips, activeVehiclesList: activeVehicles, notifications,
      fuelChartData, effChartData,
    };
  } catch {
    return null;
  }
}

/* ─── Driver data fetching ────────────────────────────────── */

async function getDriverDashboardData(driverId: string) {
  try {
    const now = new Date();
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      tripsThisWeek,
      tripsThisMonth,
      ongoingTrip,
      recentTrips,
      driverInfo,
      fuelThisMonth,
    ] = await Promise.all([
      prisma.trip.count({
        where: { driverId, departureTime: { gte: startOfWeek } },
      }),
      prisma.trip.count({
        where: { driverId, departureTime: { gte: startOfMonth } },
      }),
      prisma.trip.findFirst({
        where: { driverId, status: "ONGOING" },
        include: {
          vehicle: { select: { name: true, code: true, category: true, lastLocation: true, lastSpeed: true } },
        },
      }),
      prisma.trip.findMany({
        where: { driverId },
        take: 8,
        orderBy: { departureTime: "desc" },
        include: {
          vehicle: { select: { name: true, code: true, category: true } },
        },
      }),
      prisma.driver.findUnique({
        where: { id: driverId },
        select: {
          rating: true,
          totalTrips: true,
          totalKm: true,
          simNumber: true,
          simExpiry: true,
          status: true,
          currentVehicle: { select: { name: true, code: true, category: true, status: true } },
        },
      }),
      prisma.fuelLog.aggregate({
        where: { driverId, date: { gte: startOfMonth } },
        _sum: { liters: true, totalCost: true },
        _avg: { efficiency: true },
      }),
    ]);

    // Total distance this week
    const distanceThisWeek = await prisma.trip.aggregate({
      where: { driverId, departureTime: { gte: startOfWeek }, totalDistance: { not: null } },
      _sum: { totalDistance: true },
    });

    return {
      tripsThisWeek,
      tripsThisMonth,
      ongoingTrip,
      recentTrips,
      driverInfo,
      distanceThisWeek: distanceThisWeek._sum.totalDistance ?? 0,
      fuelThisMonth: {
        liters: fuelThisMonth._sum.liters ?? 0,
        cost: fuelThisMonth._sum.totalCost ?? 0,
        avgEfficiency: fuelThisMonth._avg.efficiency ?? 0,
      },
    };
  } catch {
    return null;
  }
}

/* ─── Shared helpers ──────────────────────────────────────── */

const notifIcons: Record<string, React.ReactNode> = {
  BBM_ANOMALI:          <Fuel className="w-4 h-4 text-red-500" />,
  MAINTENANCE_REMINDER: <AlertTriangle className="w-4 h-4 text-amber-500" />,
  DOCUMENT_EXPIRED:     <AlertTriangle className="w-4 h-4 text-red-500" />,
  GEOFENCE_ALERT:       <MapPin className="w-4 h-4 text-blue-500" />,
  EMERGENCY:            <Ambulance className="w-4 h-4 text-red-600" />,
  GPS_OFFLINE:          <Activity className="w-4 h-4 text-slate-500" />,
};
const notifBg: Record<string, string> = {
  BBM_ANOMALI: "bg-red-50", MAINTENANCE_REMINDER: "bg-amber-50",
  DOCUMENT_EXPIRED: "bg-red-50", GEOFENCE_ALERT: "bg-blue-50",
  EMERGENCY: "bg-red-50", GPS_OFFLINE: "bg-slate-50",
};
const categoryIcon: Record<string, string> = {
  AMBULANS: "🚑", BUS: "🚌",
  MOBIL_OPERASIONAL: "🚗", MOBIL_DIREKSI: "🚙", KENDARAAN_LOGISTIK: "🚛",
};
const purposeLabel: Record<string, string> = {
  ANTAR_PASIEN: "Antar Pasien", JEMPUT_PASIEN: "Jemput Pasien",
  EMERGENCY: "Emergency", OPERASIONAL: "Operasional",
  KUNJUNGAN_DINAS: "Kunjungan Dinas", ANTAR_JEMPUT_KARYAWAN: "Antar Jemput",
  LOGISTIK: "Logistik", LAINNYA: "Lainnya",
};

/* ─── Page ────────────────────────────────────────────────── */

export default async function DashboardPage() {
  const ctx = await getDriverContext();

  // ── DRIVER VIEW ──────────────────────────────────────────
  if (ctx?.isDriver) {
    const driverId = ctx.driverId;

    if (!driverId) {
      // Driver account exists but has no Driver profile yet
      return (
        <div>
          <Topbar title="Dashboard" subtitle={`Selamat datang, ${ctx.name}`} />
          <div className="p-6 flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-amber-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Profil Driver Belum Dibuat</h2>
            <p className="text-sm text-slate-500 max-w-sm">
              Akun Anda terdaftar sebagai Driver, namun profil driver belum dibuat oleh administrator.
              Hubungi admin untuk bantuan lebih lanjut.
            </p>
          </div>
        </div>
      );
    }

    const data = await getDriverDashboardData(driverId);

    if (!data) {
      return (
        <div>
          <Topbar title="Dashboard" subtitle="Gagal memuat data" />
          <div className="p-6 text-slate-500 text-sm">Terjadi kesalahan saat memuat data.</div>
        </div>
      );
    }

    const simExpiry = data.driverInfo?.simExpiry ? new Date(data.driverInfo.simExpiry) : null;
    const simDaysLeft = simExpiry
      ? Math.ceil((simExpiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : null;
    const simExpired = simDaysLeft !== null && simDaysLeft <= 0;
    const simWarning = simDaysLeft !== null && simDaysLeft > 0 && simDaysLeft <= 30;

    return (
      <div>
        <Topbar title="Dashboard" subtitle={`Selamat datang, ${ctx.name}`} />
        <div className="p-6 space-y-5">

          {/* SIM warning */}
          {(simExpired || simWarning) && (
            <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${
              simExpired
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-amber-50 border-amber-200 text-amber-700"
            }`}>
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <p className="text-sm font-medium">
                {simExpired
                  ? `SIM Anda sudah kadaluarsa sejak ${formatDate(simExpiry!, "d MMM yyyy")}. Segera perbarui.`
                  : `SIM Anda akan kadaluarsa dalam ${simDaysLeft} hari (${formatDate(simExpiry!, "d MMM yyyy")}).`
                }
              </p>
            </div>
          )}

          {/* Ongoing trip banner */}
          {data.ongoingTrip && (
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                <span className="text-sm font-semibold">Perjalanan Aktif</span>
                {data.ongoingTrip.isEmergency && (
                  <span className="text-[10px] bg-red-500 text-white font-bold px-2 py-0.5 rounded-full">EMERGENCY</span>
                )}
              </div>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base truncate">
                    {data.ongoingTrip.vehicle.name}
                    <span className="text-emerald-200 text-sm font-normal ml-2">({data.ongoingTrip.vehicle.code})</span>
                  </p>
                  <p className="text-sm text-emerald-100 mt-1 truncate">
                    {data.ongoingTrip.origin} → {data.ongoingTrip.destination}
                  </p>
                  <p className="text-xs text-emerald-200 mt-0.5">
                    {purposeLabel[data.ongoingTrip.purpose] ?? data.ongoingTrip.purpose}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  {data.ongoingTrip.vehicle.lastSpeed != null && data.ongoingTrip.vehicle.lastSpeed > 0 && (
                    <p className="text-2xl font-extrabold">{data.ongoingTrip.vehicle.lastSpeed}<span className="text-sm font-normal ml-1">km/h</span></p>
                  )}
                  {data.ongoingTrip.vehicle.lastLocation && (
                    <p className="text-xs text-emerald-200 mt-0.5 max-w-[140px] truncate text-right">
                      {data.ongoingTrip.vehicle.lastLocation}
                    </p>
                  )}
                  <Link
                    href="/trip"
                    className="mt-2 inline-flex items-center gap-1 text-xs bg-white/20 hover:bg-white/30 text-white px-3 py-1.5 rounded-full font-medium transition-colors"
                  >
                    Detail Trip <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* KPI row */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Trip Minggu Ini"
              value={formatNumber(data.tripsThisWeek)}
              icon={<Route className="w-5 h-5" />}
              iconBg="bg-emerald-100" iconColor="text-emerald-600"
              accent="from-emerald-500/10"
              sub={<p className="text-xs text-slate-500">{data.tripsThisMonth} trip bulan ini</p>}
            />
            <KpiCard
              label="Jarak Minggu Ini"
              value={`${formatNumber(Math.round(data.distanceThisWeek))} km`}
              icon={<Gauge className="w-5 h-5" />}
              iconBg="bg-blue-100" iconColor="text-blue-600"
              accent="from-blue-500/10"
              sub={<p className="text-xs text-slate-500">Total: {formatNumber(Math.round(data.driverInfo?.totalKm ?? 0))} km</p>}
            />
            <KpiCard
              label="BBM Bulan Ini"
              value={`${formatNumber(Math.round(data.fuelThisMonth.liters))} L`}
              icon={<Fuel className="w-5 h-5" />}
              iconBg="bg-amber-100" iconColor="text-amber-600"
              accent="from-amber-500/10"
              sub={<p className="text-xs text-slate-500">{formatCurrency(data.fuelThisMonth.cost)}</p>}
            />
            <KpiCard
              label="Rating"
              value={`${(data.driverInfo?.rating ?? 0).toFixed(1)}`}
              icon={<Star className="w-5 h-5" />}
              iconBg="bg-yellow-100" iconColor="text-yellow-600"
              accent="from-yellow-500/10"
              sub={<p className="text-xs text-slate-500">{data.driverInfo?.totalTrips ?? 0} total trip</p>}
            />
          </div>

          {/* Main content: kendaraan saya + riwayat trip */}
          <div className="grid grid-cols-1 xl:grid-cols-[280px_1fr] gap-5">

            {/* Driver info card */}
            <div className="flex flex-col gap-4">
              {/* Current vehicle */}
              <Card>
                <CardHeader>
                  <CardTitle>Kendaraan Saya</CardTitle>
                </CardHeader>
                <CardContent>
                  {data.driverInfo?.currentVehicle ? (
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${
                        data.driverInfo.currentVehicle.category === "AMBULANS" ? "bg-red-50" :
                        data.driverInfo.currentVehicle.category === "BUS" ? "bg-blue-50" : "bg-emerald-50"
                      }`}>
                        {categoryIcon[data.driverInfo.currentVehicle.category] ?? "🚗"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{data.driverInfo.currentVehicle.name}</p>
                        <p className="text-xs text-slate-500">{data.driverInfo.currentVehicle.code}</p>
                        <div className="mt-1"><Badge status={data.driverInfo.currentVehicle.status} /></div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Car className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs text-slate-400">Belum ada kendaraan yang di-assign</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Driver profile summary */}
              <Card>
                <CardHeader><CardTitle>Profil Saya</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Status</span>
                    <Badge status={data.driverInfo?.status ?? "ACTIVE"} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> No. SIM</span>
                    <span className="text-xs font-semibold text-slate-700">{data.driverInfo?.simNumber ?? "—"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Exp. SIM</span>
                    <span className={`text-xs font-semibold ${simExpired ? "text-red-600" : simWarning ? "text-amber-600" : "text-slate-700"}`}>
                      {simExpiry ? formatDate(simExpiry, "d MMM yyyy") : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" /> Efisiensi</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {data.fuelThisMonth.avgEfficiency > 0
                        ? `${data.fuelThisMonth.avgEfficiency.toFixed(1)} km/L`
                        : "—"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent trips */}
            <Card className="overflow-hidden">
              <CardHeader>
                <CardTitle>Riwayat Perjalanan Saya</CardTitle>
                <Link href="/trip" className="text-xs text-emerald-600 font-medium flex items-center gap-1 hover:text-emerald-700">
                  Lihat Semua <ChevronRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              {data.recentTrips.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-slate-400">
                  <Route className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm">Belum ada riwayat perjalanan</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recentTrips.map((t) => (
                    <div key={t.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0 mt-0.5 ${
                        t.vehicle.category === "AMBULANS" ? "bg-red-50" :
                        t.vehicle.category === "BUS" ? "bg-blue-50" : "bg-emerald-50"
                      }`}>
                        {categoryIcon[t.vehicle.category] ?? "🚗"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <p className="text-sm font-semibold text-slate-800 truncate">{t.vehicle.name}</p>
                          {t.isEmergency && (
                            <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded-full">EMERGENCY</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          {t.origin} → {t.destination}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {formatDate(t.departureTime, "d MMM yyyy, HH:mm")}
                          </span>
                          {t.totalDistance != null && (
                            <span className="flex items-center gap-1">
                              <Gauge className="w-2.5 h-2.5" />
                              {formatNumber(Math.round(t.totalDistance))} km
                            </span>
                          )}
                          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                            {purposeLabel[t.purpose] ?? t.purpose}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 pt-0.5">
                        <Badge status={t.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ── ADMIN / KEPALA OPERASIONAL / DIREKSI VIEW ─────────────
  const data = await getAdminDashboardData();
  if (!data) {
    return (
      <div>
        <Topbar title="Dashboard" subtitle="Gagal memuat data" />
        <div className="p-6 text-slate-500 text-sm">Terjadi kesalahan saat memuat data.</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Dashboard" subtitle="Ringkasan armada dan aktivitas kendaraan" />
      <div className="p-6 space-y-6">

        {/* KPI Row */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            label="Total Kendaraan"
            value={formatNumber(data.totalVehicles)}
            icon={<Car className="w-5 h-5" />}
            iconBg="bg-emerald-100" iconColor="text-emerald-600"
            accent="from-emerald-500/10"
            sub={
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> Aktif: {data.activeVehicles}</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" /> Maintenance: {data.maintenanceVehicles}</span>
              </div>
            }
          />
          <KpiCard
            label="Total Trip (7 Hari)"
            value={formatNumber(data.tripsThisWeek)}
            trend={data.tripTrend}
            icon={<Route className="w-5 h-5" />}
            iconBg="bg-blue-100" iconColor="text-blue-600"
            accent="from-blue-500/10"
          />
          <KpiCard
            label="Konsumsi BBM"
            value={`${formatNumber(data.fuelLiters)} L`}
            trend={data.fuelTrend}
            icon={<Fuel className="w-5 h-5" />}
            iconBg="bg-amber-100" iconColor="text-amber-600"
            accent="from-amber-500/10"
            sub={<p className="text-xs text-slate-500">{formatCurrency(data.fuelCost)} total biaya</p>}
          />
          <KpiCard
            label="Rata-rata Efisiensi"
            value={`${data.avgEff} km/L`}
            icon={<TrendingUp className="w-5 h-5" />}
            iconBg="bg-purple-100" iconColor="text-purple-600"
            accent="from-purple-500/10"
            sub={<p className="text-xs text-slate-500">Semua kategori kendaraan</p>}
          />
        </div>

        {/* Map + Status + Notif */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">
          <Card className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <CardTitle>Peta Pergerakan Kendaraan (Live)</CardTitle>
              </div>
              <Link href="/trip" className="text-xs text-emerald-600 font-medium hover:text-emerald-700 flex items-center gap-1">
                Lihat Semua <ChevronRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <LiveMapWrapper vehicles={data.activeVehiclesList} />
          </Card>

          <div className="flex flex-col gap-4">
            <Card className="flex-1">
              <CardHeader>
                <CardTitle>Status Kendaraan</CardTitle>
                <Link href="/kendaraan" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  Lihat Semua <ChevronRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <div className="py-1">
                {data.activeVehiclesList.slice(0, 5).map((v) => (
                  <div key={v.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${
                      v.category === "AMBULANS" ? "bg-red-50" :
                      v.category === "BUS" ? "bg-blue-50" : "bg-emerald-50"
                    }`}>
                      {categoryIcon[v.category] ?? "🚗"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{v.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{v.lastLocation ?? "—"}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <Badge status={v.status} />
                      {v.lastSpeed && v.lastSpeed > 0 && (
                        <p className="text-[10px] text-slate-400 mt-0.5">{v.lastSpeed} km/h</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex-1">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <CardTitle>Peringatan & Notifikasi</CardTitle>
                  {data.notifications.length > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {data.notifications.length}
                    </span>
                  )}
                </div>
                <Link href="/notifikasi" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                  Lihat Semua <ChevronRight className="w-3 h-3" />
                </Link>
              </CardHeader>
              <div className="py-1">
                {data.notifications.length === 0 ? (
                  <div className="flex flex-col items-center py-8 text-slate-400">
                    <Bell className="w-8 h-8 mb-2 opacity-30" />
                    <p className="text-xs">Tidak ada notifikasi</p>
                  </div>
                ) : data.notifications.map((n) => (
                  <div key={n.id} className="flex items-start gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${notifBg[n.type] ?? "bg-slate-50"}`}>
                      {notifIcons[n.type] ?? <Bell className="w-4 h-4 text-slate-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{n.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{n.message}</p>
                    </div>
                    <p className="text-[10px] text-slate-400 flex-shrink-0 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Charts + Recent Trips */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Tren Konsumsi BBM</CardTitle>
              <Link href="/bbm" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                Laporan <ChevronRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                <p className="text-2xl font-extrabold text-slate-900">{formatNumber(data.fuelLiters)} L</p>
                <p className="text-xs text-slate-500 mt-0.5">{formatCurrency(data.fuelCost)} total biaya minggu ini</p>
              </div>
              <FuelTrendChart data={data.fuelChartData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Efisiensi per Kategori</CardTitle>
              <Link href="/laporan" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                Laporan <ChevronRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                <p className="text-2xl font-extrabold text-slate-900">{data.avgEff} km/L</p>
                <p className="text-xs text-slate-500 mt-0.5">Rata-rata seluruh armada</p>
              </div>
              <EfficiencyChart data={data.effChartData} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Trip Terbaru</CardTitle>
              <Link href="/trip" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                Lihat Semua <ChevronRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <div className="py-1">
              {data.recentTrips.length === 0 ? (
                <div className="flex flex-col items-center py-8 text-slate-400">
                  <Route className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-xs">Belum ada trip</p>
                </div>
              ) : data.recentTrips.map((t) => (
                <div key={t.id} className="flex items-start gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors cursor-pointer">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0 mt-0.5 ${
                    t.vehicle.category === "AMBULANS" ? "bg-red-50" :
                    t.vehicle.category === "BUS" ? "bg-blue-50" : "bg-emerald-50"
                  }`}>
                    {categoryIcon[t.vehicle.category] ?? "🚗"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">{t.vehicle.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{t.origin} → {t.destination}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{t.driver.user.name}</p>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <Badge status={t.status} />
                    {t.totalDistance && (
                      <p className="text-[10px] text-slate-500 mt-0.5">{t.totalDistance} km</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
