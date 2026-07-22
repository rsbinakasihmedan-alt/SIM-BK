import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { AddVehicleButton } from "./add-vehicle-button";
import { KendaraanClient } from "./kendaraan-client";
import { cn } from "@/lib/utils";

async function getData() {
  try {
    const [vehicles, drivers] = await Promise.all([
      prisma.vehicle.findMany({
        orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
        include: {
          currentDriver: { include: { user: { select: { name: true } } } },
          _count: { select: { trips: true, fuelLogs: true } },
          fuelLogs: { orderBy: { date: "desc" }, take: 5, select: { efficiency: true } },
        },
      }),
      prisma.driver.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, user: { select: { name: true } } },
        orderBy: { user: { name: "asc" } },
      }),
    ]);

    const vehiclesWithEff = vehicles.map((v) => {
      const effs = v.fuelLogs.map(f => f.efficiency).filter((e): e is number => e !== null);
      const avgEfficiency = effs.length > 0
        ? Math.round((effs.reduce((a, b) => a + b, 0) / effs.length) * 10) / 10
        : null;
      return { ...v, avgEfficiency };
    });

    return { vehicles: vehiclesWithEff, drivers };
  } catch { return { vehicles: [], drivers: [] }; }
}

export default async function KendaraanPage() {
  const { vehicles, drivers } = await getData();

  const byStatus = { BERJALAN: 0, AKTIF: 0, STANDBY: 0, MAINTENANCE: 0, TIDAK_AKTIF: 0 };
  vehicles.forEach((v) => {
    if (v.status in byStatus) (byStatus as Record<string, number>)[v.status]++;
  });

  return (
    <div>
      <Topbar
        title="Kendaraan"
        subtitle="Manajemen armada kendaraan RS. Bina Kasih"
        actions={<AddVehicleButton />}
      />
      <div className="p-6 space-y-5">

        {/* Status summary */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Berjalan",    count: byStatus.BERJALAN,    color: "text-emerald-700", bg: "bg-emerald-50",  dot: "bg-emerald-500", animate: true  },
            { label: "Aktif",       count: byStatus.AKTIF,       color: "text-blue-700",    bg: "bg-blue-50",     dot: "bg-blue-500"                    },
            { label: "Standby",     count: byStatus.STANDBY,     color: "text-amber-700",   bg: "bg-amber-50",    dot: "bg-amber-500"                   },
            { label: "Maintenance", count: byStatus.MAINTENANCE,  color: "text-red-700",     bg: "bg-red-50",      dot: "bg-red-500"                     },
            { label: "Total",       count: vehicles.length,       color: "text-slate-700",   bg: "bg-slate-100",   dot: "bg-slate-400"                   },
          ].map(({ label, count, color, bg, dot, animate }) => (
            <div key={label} className={cn("rounded-2xl border border-slate-200 px-4 py-3 flex items-center gap-3", bg)}>
              <div className={cn("w-2.5 h-2.5 rounded-full flex-shrink-0", dot, animate && count > 0 ? "animate-pulse" : "")} />
              <div>
                <p className={cn("text-xl font-extrabold", color)}>{count}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <KendaraanClient vehicles={vehicles} drivers={drivers} />
      </div>
    </div>
  );
}
