import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { AddTripButton } from "@/app/(dashboard)/trip/add-trip-button";
import { TripPageClient } from "@/app/(dashboard)/trip/trip-page-client";
import { getDriverContext } from "@/lib/driver-context";

async function getTrips(driverId?: string) {
  try {
    const where = driverId ? { driverId } : {};
    return prisma.trip.findMany({
      where,
      orderBy: { departureTime: "desc" },
      take: 100,
      include: {
        vehicle: { select: { id: true, name: true, code: true, category: true } },
        driver: { select: { user: { select: { name: true } } } },
      },
    });
  } catch { return []; }
}

async function getVehiclesAndDrivers(driverId?: string) {
  try {
    if (driverId) {
      const [vehicles, driverRecord] = await Promise.all([
        prisma.vehicle.findMany({
          where: { status: { in: ["AKTIF", "STANDBY"] } },
          select: { id: true, name: true, code: true },
          orderBy: { name: "asc" },
        }),
        prisma.driver.findUnique({
          where: { id: driverId },
          select: { id: true, user: { select: { name: true } } },
        }),
      ]);
      return { vehicles, drivers: driverRecord ? [driverRecord] : [] };
    }

    const [vehicles, drivers] = await Promise.all([
      prisma.vehicle.findMany({
        where: { status: { in: ["AKTIF", "STANDBY"] } },
        select: { id: true, name: true, code: true },
        orderBy: { name: "asc" },
      }),
      prisma.driver.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, user: { select: { name: true } } },
        orderBy: { user: { name: "asc" } },
      }),
    ]);
    return { vehicles, drivers };
  } catch { return { vehicles: [], drivers: [] }; }
}

async function getActiveVehicles() {
  try {
    return prisma.vehicle.findMany({
      where: { status: { in: ["BERJALAN", "AKTIF", "STANDBY"] } },
      select: {
        id: true, code: true, name: true, category: true, status: true,
        lastLatitude: true, lastLongitude: true, lastSpeed: true, lastLocation: true,
        currentDriver: { select: { user: { select: { name: true } } } },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch { return []; }
}

export default async function TripPage() {
  const ctx = await getDriverContext();
  const isDriver = ctx?.isDriver ?? false;
  const driverId = ctx?.driverId ?? undefined;

  const [trips, { vehicles, drivers }, activeVehicles] = await Promise.all([
    getTrips(isDriver ? driverId : undefined),
    getVehiclesAndDrivers(isDriver ? driverId : undefined),
    getActiveVehicles(),
  ]);

  // Flatten vehicleId into each trip for the client
  const tripsWithVehicleId = trips.map(t => ({
    ...t,
    vehicleId: t.vehicle.id,
  }));

  const ongoing   = trips.filter(t => t.status === "ONGOING").length;
  const completed = trips.filter(t => t.status === "COMPLETED").length;
  const emergency = trips.filter(t => t.isEmergency).length;

  const pageSubtitle = isDriver
    ? "Riwayat dan status perjalanan Anda"
    : "Monitoring perjalanan dan tracking realtime";

  return (
    <div>
      <Topbar
        title="Trip & Tracking"
        subtitle={pageSubtitle}
        actions={
          <AddTripButton
            vehicles={vehicles}
            drivers={drivers}
            defaultDriverId={isDriver ? driverId : undefined}
          />
        }
      />
      <div className="p-6 space-y-5">

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Sedang Berjalan",  count: ongoing,        color: "text-emerald-700", bg: "bg-emerald-50",  dot: "bg-emerald-500", animate: true  },
            { label: "Selesai",          count: completed,      color: "text-blue-700",    bg: "bg-blue-50",     dot: "bg-blue-500"                    },
            { label: "Emergency",        count: emergency,      color: "text-red-700",     bg: "bg-red-50",      dot: "bg-red-500"                     },
            { label: isDriver ? "Trip Saya" : "Total Trip", count: trips.length, color: "text-slate-700", bg: "bg-slate-100", dot: "bg-slate-400" },
          ].map(({ label, count, color, bg, dot, animate }) => (
            <div key={label} className={`rounded-2xl border border-slate-200 ${bg} px-4 py-3 flex items-center gap-3`}>
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dot} ${animate ? "animate-pulse" : ""}`} />
              <div>
                <p className={`text-2xl font-extrabold ${color}`}>{count}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Map + Trip list — client component handles focus state */}
        <TripPageClient
          trips={tripsWithVehicleId}
          activeVehicles={activeVehicles}
          isDriver={isDriver}
          ongoing={ongoing}
        />
      </div>
    </div>
  );
}
