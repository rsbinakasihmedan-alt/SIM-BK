import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export interface SidebarData {
  notifCount: number;
  vehicleCounts: {
    AMBULANS: number;
    BUS: number;
    MOBIL_OPERASIONAL: number;
    KENDARAAN_LOGISTIK: number;
  };
  user: {
    name: string;
    email: string;
    role: string;
  } | null;
}

export async function getSidebarData(): Promise<SidebarData> {
  try {
    const session = await getSession();

    const isDriver = session?.role === "DRIVER";

    // For drivers: only count their own unread notifications
    // For admins: count all unread notifications
    const notifWhere = isDriver
      ? { isRead: false, userId: session!.userId }
      : { isRead: false };

    const [notifCount, vehicleGroups] = await Promise.all([
      prisma.notification.count({ where: notifWhere }),
      prisma.vehicle.groupBy({
        by: ["category"],
        _count: true,
        where: { status: { not: "TIDAK_AKTIF" } },
      }),
    ]);

    const counts = Object.fromEntries(
      vehicleGroups.map((g) => [g.category, g._count])
    ) as Record<string, number>;

    return {
      notifCount,
      vehicleCounts: {
        AMBULANS: counts["AMBULANS"] ?? 0,
        BUS: counts["BUS"] ?? 0,
        MOBIL_OPERASIONAL: counts["MOBIL_OPERASIONAL"] ?? 0,
        KENDARAAN_LOGISTIK: counts["KENDARAAN_LOGISTIK"] ?? 0,
      },
      user: session
        ? { name: session.name, email: session.email, role: session.role }
        : null,
    };
  } catch {
    return {
      notifCount: 0,
      vehicleCounts: { AMBULANS: 0, BUS: 0, MOBIL_OPERASIONAL: 0, KENDARAAN_LOGISTIK: 0 },
      user: null,
    };
  }
}
