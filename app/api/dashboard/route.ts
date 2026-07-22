import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    const startOfLastWeek = new Date(now);
    startOfLastWeek.setDate(now.getDate() - 14);

    const [
      totalVehicles,
      vehiclesByStatus,
      tripsToday,
      tripsThisWeek,
      tripsLastWeek,
      fuelThisWeek,
      fuelLastWeek,
      unreadNotifs,
    ] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.groupBy({ by: ["status"], _count: true }),
      prisma.trip.count({ where: { departureTime: { gte: startOfToday } } }),
      prisma.trip.count({ where: { departureTime: { gte: startOfWeek } } }),
      prisma.trip.count({ where: { departureTime: { gte: startOfLastWeek, lt: startOfWeek } } }),
      prisma.fuelLog.aggregate({
        where: { date: { gte: startOfWeek } },
        _sum: { liters: true, totalCost: true, efficiency: true },
        _count: true,
      }),
      prisma.fuelLog.aggregate({
        where: { date: { gte: startOfLastWeek, lt: startOfWeek } },
        _sum: { liters: true, totalCost: true },
      }),
      prisma.notification.count({ where: { isRead: false } }),
    ]);

    const statusMap = Object.fromEntries(
      vehiclesByStatus.map((v) => [v.status, v._count])
    );

    const fuelLiters = fuelThisWeek._sum.liters ?? 0;
    const fuelCost = fuelThisWeek._sum.totalCost ?? 0;
    const prevFuelLiters = fuelLastWeek._sum.liters ?? 1;
    const fuelTrend = prevFuelLiters > 0
      ? Math.round(((fuelLiters - prevFuelLiters) / prevFuelLiters) * 100)
      : 0;

    const tripTrend = tripsLastWeek > 0
      ? Math.round(((tripsThisWeek - tripsLastWeek) / tripsLastWeek) * 100)
      : 0;

    // Average efficiency from recent fuel logs
    const effLogs = await prisma.fuelLog.findMany({
      where: { date: { gte: startOfWeek }, efficiency: { not: null } },
      select: { efficiency: true },
      take: 50,
    });
    const avgEff = effLogs.length > 0
      ? Math.round((effLogs.reduce((s, l) => s + (l.efficiency ?? 0), 0) / effLogs.length) * 10) / 10
      : 0;

    // Fuel chart data (last 7 days)
    const fuelChart = await prisma.fuelLog.groupBy({
      by: ["date"],
      where: { date: { gte: startOfWeek } },
      _sum: { liters: true, totalCost: true },
      orderBy: { date: "asc" },
    });

    // Recent trips
    const recentTrips = await prisma.trip.findMany({
      take: 5,
      orderBy: { departureTime: "desc" },
      include: {
        vehicle: { select: { name: true, code: true, category: true } },
        driver: { select: { user: { select: { name: true } } } },
      },
    });

    // Active vehicles with GPS
    const activeVehicles = await prisma.vehicle.findMany({
      where: { status: { in: ["BERJALAN", "AKTIF", "STANDBY"] } },
      select: {
        id: true, code: true, name: true, category: true, status: true,
        lastLatitude: true, lastLongitude: true, lastSpeed: true,
        lastLocation: true, lastSeenAt: true,
        currentDriver: { select: { user: { select: { name: true } } } },
      },
      orderBy: { updatedAt: "desc" },
      take: 20,
    });

    // Recent notifications
    const notifications = await prisma.notification.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalVehicles,
          activeVehicles: (statusMap["BERJALAN"] ?? 0) + (statusMap["AKTIF"] ?? 0),
          standbyVehicles: statusMap["STANDBY"] ?? 0,
          maintenanceVehicles: statusMap["MAINTENANCE"] ?? 0,
          inactiveVehicles: statusMap["TIDAK_AKTIF"] ?? 0,
          totalTripsToday: tripsToday,
          totalTripsWeek: tripsThisWeek,
          tripsTrend: tripTrend,
          totalFuelLiters: fuelLiters,
          totalFuelCost: fuelCost,
          fuelTrend,
          avgEfficiency: avgEff,
          activeAlerts: unreadNotifs,
        },
        fuelChart,
        recentTrips,
        activeVehicles,
        notifications,
      },
    });
  } catch (error) {
    console.error("[DASHBOARD]", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
