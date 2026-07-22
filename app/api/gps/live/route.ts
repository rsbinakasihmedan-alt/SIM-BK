/**
 * GET /api/gps/live
 * Returns current position of all active vehicles (status BERJALAN / AKTIF / STANDBY).
 * Polled every few seconds by the live map client.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { status: { in: ["BERJALAN", "AKTIF", "STANDBY"] } },
      select: {
        id: true,
        code: true,
        name: true,
        category: true,
        status: true,
        lastLatitude: true,
        lastLongitude: true,
        lastSpeed: true,
        lastLocation: true,
        lastSeenAt: true,
        currentDriver: {
          select: { user: { select: { name: true } } },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ success: true, data: vehicles, ts: Date.now() });
  } catch {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
