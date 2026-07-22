import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  endKm: z.coerce.number().min(0),
  fuelConsumed: z.coerce.number().min(0).optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { endKm, fuelConsumed, notes } = schema.parse(body);

    const trip = await prisma.trip.findUnique({ where: { id } });
    if (!trip) return NextResponse.json({ success: false, error: "Trip tidak ditemukan" }, { status: 404 });
    if (trip.status !== "ONGOING") return NextResponse.json({ success: false, error: "Trip tidak sedang berjalan" }, { status: 400 });

    const totalDistance = endKm - trip.startKm;
    const efficiency = fuelConsumed && fuelConsumed > 0
      ? Math.round((totalDistance / fuelConsumed) * 10) / 10 : null;

    const [updatedTrip] = await prisma.$transaction([
      prisma.trip.update({
        where: { id },
        data: { status: "COMPLETED", arrivalTime: new Date(), endKm, totalDistance, fuelConsumed: fuelConsumed ?? null, efficiency, notes: notes ?? trip.notes },
      }),
      prisma.vehicle.update({ where: { id: trip.vehicleId }, data: { status: "AKTIF", currentKm: endKm } }),
      prisma.driver.update({ where: { id: trip.driverId }, data: { totalTrips: { increment: 1 }, totalKm: { increment: totalDistance } } }),
    ]);

    return NextResponse.json({ success: true, data: updatedTrip, message: "Trip selesai" });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
