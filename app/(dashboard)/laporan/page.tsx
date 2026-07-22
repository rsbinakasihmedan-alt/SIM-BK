import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatNumber } from "@/lib/utils";
import {
  Route, Fuel, TrendingUp, UserCheck, Wrench,
  Calendar, BarChart3, ChevronRight,
} from "lucide-react";
import { ReportDownloadButton } from "./report-download-button";
import { AiInsights } from "./ai-insights";
import Link from "next/link";

export const dynamic = "force-dynamic";

type InsightType = "error" | "warning" | "success" | "info";

async function getLaporanData() {
  try {
    const now      = new Date();
    const start30  = new Date(now); start30.setDate(now.getDate() - 30);
    const start7   = new Date(now); start7.setDate(now.getDate() - 7);

    const [tripStats, fuelStats, topDrivers, anomalies, overdueMaint, expiredDocs] = await Promise.all([
      prisma.trip.aggregate({
        where: { departureTime: { gte: start30 } },
        _count: true, _sum: { totalDistance: true },
      }),
      prisma.fuelLog.aggregate({
        where: { date: { gte: start30 } },
        _sum: { liters: true, totalCost: true }, _avg: { efficiency: true }, _count: true,
      }),
      prisma.driver.findMany({
        orderBy: [{ rating: "desc" }, { totalTrips: "desc" }],
        take: 5,
        include: { user: { select: { name: true } } },
      }),
      prisma.fuelLog.findMany({
        where: { isAnomaly: true, date: { gte: start7 } },
        include: { vehicle: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: 3,
      }),
      prisma.maintenanceLog.count({
        where: { status: { not: "COMPLETED" }, scheduledDate: { lt: now } },
      }),
      prisma.vehicleDocument.count({
        where: { expiryDate: { lt: new Date(now.getTime() + 30 * 86400000) } },
      }),
    ]);

    // Build dynamic AI insights from real data
    const insights: { type: InsightType; title: string; desc: string }[] = [];

    if (anomalies.length > 0) {
      const v = anomalies[0].vehicle.name;
      const eff = anomalies[0].efficiency ?? 0;
      insights.push({
        type: "error",
        title: "Konsumsi BBM Abnormal",
        desc: `${v} efisiensi ${eff} km/L, di bawah normal. Segera cek injektor & filter BBM.`,
      });
    }

    if (overdueMaint > 0) {
      insights.push({
        type: "warning",
        title: `${overdueMaint} Jadwal Perawatan Overdue`,
        desc: `Ada ${overdueMaint} kendaraan dengan jadwal perawatan yang sudah lewat. Segera jadwalkan servis.`,
      });
    }

    if (expiredDocs > 0) {
      insights.push({
        type: "warning",
        title: "Dokumen Hampir / Sudah Expired",
        desc: `${expiredDocs} dokumen kendaraan (STNK/KIR/pajak) akan expired dalam 30 hari. Segera perpanjang.`,
      });
    }

    if (topDrivers.length > 0) {
      const best = topDrivers[0];
      insights.push({
        type: "success",
        title: "Driver Terbaik Bulan Ini",
        desc: `${best.user.name} — Rating ${best.rating.toFixed(1)}/5.0, ${best.totalTrips} trip, ${Math.round(best.totalKm)} km total jarak.`,
      });
    }

    const avgEff = fuelStats._avg?.efficiency ?? 0;
    if (avgEff > 0) {
      insights.push({
        type: "info",
        title: "Ringkasan Efisiensi Armada",
        desc: `Rata-rata efisiensi 30 hari: ${Math.round(avgEff * 10) / 10} km/L dari ${fuelStats._count} pengisian. Total BBM: ${formatNumber(Math.round(fuelStats._sum?.liters ?? 0))} L.`,
      });
    }

    return { tripStats, fuelStats, topDrivers, insights };
  } catch {
    return {
      tripStats: { _count: 0, _sum: { totalDistance: 0 } },
      fuelStats: { _sum: { liters: 0, totalCost: 0 }, _avg: { efficiency: 0 }, _count: 0 },
      topDrivers: [],
      insights: [
        { type: "info" as InsightType, title: "Koneksi Database", desc: "Pastikan database tersambung untuk melihat insights real-time." },
      ],
    };
  }
}

const reportCards = [
  { key: "trip",        icon: <Route className="w-6 h-6"      />, label: "Laporan Trip",        desc: "Rekap perjalanan seluruh kendaraan",   bg: "bg-blue-50",    color: "text-blue-600"    },
  { key: "bbm",         icon: <Fuel className="w-6 h-6"       />, label: "Laporan BBM",          desc: "Konsumsi dan biaya bahan bakar",        bg: "bg-amber-50",   color: "text-amber-600"   },
  { key: "efisiensi",   icon: <TrendingUp className="w-6 h-6" />, label: "Laporan Efisiensi",    desc: "Analisis km/L per kendaraan",           bg: "bg-emerald-50", color: "text-emerald-600" },
  { key: "driver",      icon: <UserCheck className="w-6 h-6"  />, label: "Performa Driver",      desc: "Evaluasi kinerja pengemudi",            bg: "bg-purple-50",  color: "text-purple-600"  },
  { key: "maintenance", icon: <Wrench className="w-6 h-6"     />, label: "Laporan Perawatan",    desc: "Riwayat dan jadwal servis",             bg: "bg-cyan-50",    color: "text-cyan-600"    },
  { key: "monthly",     icon: <Calendar className="w-6 h-6"   />, label: "Laporan Bulanan",      desc: "Ringkasan operasional bulanan",         bg: "bg-rose-50",    color: "text-rose-600"    },
];

export default async function LaporanPage() {
  const { tripStats, fuelStats, topDrivers, insights } = await getLaporanData();

  return (
    <div>
      <Topbar title="Evaluasi & Laporan" subtitle="Analisis kinerja dan generate laporan" />
      <div className="p-6 space-y-6">

        {/* KPI */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: "Total Trip (30 Hari)",  value: formatNumber(tripStats._count),                                      sub: `${formatNumber(Math.round(tripStats._sum?.totalDistance ?? 0))} km total`,  icon: <Route className="w-5 h-5"     />, bg: "bg-blue-100",    color: "text-blue-600"    },
            { label: "Total Pengisian BBM",    value: `${formatNumber(Math.round(fuelStats._sum?.liters ?? 0))} L`,       sub: formatCurrency(fuelStats._sum?.totalCost ?? 0),                                icon: <Fuel className="w-5 h-5"      />, bg: "bg-amber-100",   color: "text-amber-600"   },
            { label: "Rata-rata Efisiensi",    value: `${Math.round((fuelStats._avg?.efficiency ?? 0) * 10) / 10} km/L`, sub: `Dari ${fuelStats._count} data pengisian`,                                     icon: <TrendingUp className="w-5 h-5"/>, bg: "bg-emerald-100", color: "text-emerald-600" },
            { label: "Transaksi BBM",          value: formatNumber(fuelStats._count),                                     sub: "Total record pengisian",                                                      icon: <BarChart3 className="w-5 h-5" />, bg: "bg-purple-100",  color: "text-purple-600"  },
          ].map(({ label, value, sub, icon, bg, color }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
                <div className={color}>{icon}</div>
              </div>
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-xl font-extrabold text-slate-900">{value}</p>
              <p className="text-xs text-slate-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        {/* Report cards + AI */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-700">Generate Laporan</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reportCards.map(({ key, icon, label, desc, bg, color }) => (
                <div key={key} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${bg}`}>
                    <div className={color}>{icon}</div>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{label}</h3>
                  <p className="text-xs text-slate-500 mb-4 leading-relaxed">{desc}</p>
                  <div className="flex items-center gap-2">
                    <ReportDownloadButton reportKey={key} format="pdf"   label="PDF"   />
                    <ReportDownloadButton reportKey={key} format="excel" label="Excel" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* AI Insights — dari data real */}
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <span className="w-5 h-5 bg-gradient-to-br from-violet-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-[10px] font-bold">AI</span>
              AI Insights &amp; Rekomendasi
            </h2>
            <AiInsights insights={insights} />

            {/* Top drivers */}
            {topDrivers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Top {topDrivers.length} Pengemudi</CardTitle>
                  <Link href="/pengemudi" className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    Semua <ChevronRight className="w-3 h-3" />
                  </Link>
                </CardHeader>
                <CardContent className="p-0 pb-2">
                  {topDrivers.map((d, i) => (
                    <div key={d.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
                      <span className={`text-xs font-extrabold w-5 text-center ${i < 3 ? "text-amber-500" : "text-slate-400"}`}>
                        #{i + 1}
                      </span>
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                        {d.user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">{d.user.name}</p>
                        <p className="text-[10px] text-slate-400">{d.totalTrips} trip · SIM {d.simType}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-bold text-amber-500">★ {d.rating.toFixed(1)}</p>
                        <p className="text-[10px] text-slate-400">{formatNumber(Math.round(d.totalKm))} km</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
