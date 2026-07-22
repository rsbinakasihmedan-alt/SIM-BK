import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { BBMTableClient } from "./bbm-table-client";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { Fuel, AlertTriangle, CheckCircle2, TrendingDown } from "lucide-react";
import { AddFuelButton } from "./add-fuel-button";

export const dynamic = "force-dynamic";

async function getFuelData() {
  try {
    const [logs, stats] = await Promise.all([
      prisma.fuelLog.findMany({
        orderBy: { date: "desc" }, take: 50,
        include: {
          vehicle: { select: { name: true, code: true, category: true } },
          driver: { select: { user: { select: { name: true } } } },
        },
      }),
      prisma.fuelLog.aggregate({
        _sum: { liters: true, totalCost: true },
        _avg: { efficiency: true },
        _count: true,
      }),
    ]);
    const anomalies = logs.filter(l => l.isAnomaly).length;
    return { logs, stats, anomalies };
  } catch { return { logs: [], stats: { _sum: { liters: 0, totalCost: 0 }, _avg: { efficiency: 0 }, _count: 0 }, anomalies: 0 }; }
}

async function getVehiclesAndDrivers() {
  try {
    const [vehicles, drivers] = await Promise.all([
      prisma.vehicle.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
      prisma.driver.findMany({ where: { status: "ACTIVE" }, select: { id: true, user: { select: { name: true } } } }),
    ]);
    return { vehicles, drivers };
  } catch { return { vehicles: [], drivers: [] }; }
}

export default async function BBMPage() {
  const [{ logs, stats, anomalies }, { vehicles, drivers }] = await Promise.all([getFuelData(), getVehiclesAndDrivers()]);
  const totalLiters = stats._sum.liters ?? 0;
  const totalCost = stats._sum.totalCost ?? 0;
  const avgEff = Math.round((stats._avg.efficiency ?? 0) * 10) / 10;

  return (
    <div>
      <Topbar title="Konsumsi BBM" subtitle="Monitoring dan analisis bahan bakar"
        actions={<AddFuelButton vehicles={vehicles} drivers={drivers} />} />
      <div className="p-6 space-y-5">

        {/* KPI Row */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: "Total Pengisian",  value: `${formatNumber(Math.round(totalLiters))} L`, icon: <Fuel className="w-5 h-5" />,          color: "text-amber-600",   bg: "bg-amber-100" },
            { label: "Total Biaya",       value: formatCurrency(totalCost),                    icon: <TrendingDown className="w-5 h-5" />,   color: "text-emerald-600", bg: "bg-emerald-100" },
            { label: "Rata-rata km/L",    value: `${avgEff} km/L`,                             icon: <CheckCircle2 className="w-5 h-5" />,   color: "text-blue-600",    bg: "bg-blue-100" },
            { label: "Anomali BBM",       value: anomalies.toString(),                          icon: <AlertTriangle className="w-5 h-5" />,  color: "text-red-600",     bg: "bg-red-100" },
          ].map(({ label, value, icon, color, bg }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
                <div className={color}>{icon}</div>
              </div>
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-xl font-extrabold text-slate-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Pengisian BBM</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <BBMTableClient logs={logs} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
