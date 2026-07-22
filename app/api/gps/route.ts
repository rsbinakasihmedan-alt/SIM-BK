import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  vehicleId: z.string().optional(), // optional — resolved from driver session if omitted
  latitude:  z.coerce.number(),
  longitude: z.coerce.number(),
  speed:     z.coerce.number().default(0),
  heading:   z.coerce.number().optional(),
  accuracy:  z.coerce.number().optional(),
  location:  z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const userRole = req.headers.get("x-user-role") ?? "";
    const userId   = req.headers.get("x-user-id")   ?? "";

    const body = await req.json();
    const data = schema.parse(body);

    let vehicleId = data.vehicleId;

    // If driver didn't supply vehicleId, look it up from their current assigned vehicle
    if (!vehicleId && userRole === "DRIVER" && userId) {
      const driver = await prisma.driver.findUnique({
        where: { userId },
        select: { id: true, currentVehicle: { select: { id: true } } },
      });
      if (driver?.currentVehicle?.id) {
        vehicleId = driver.currentVehicle.id;
      }
    }

    if (!vehicleId) {
      return NextResponse.json(
        { success: false, error: "vehicleId diperlukan" },
        { status: 400 }
      );
    }

    await prisma.$transaction([
      prisma.gpsLog.create({
        data: {
          vehicleId,
          latitude:  data.latitude,
          longitude: data.longitude,
          speed:     data.speed,
          heading:   data.heading,
        },
      }),
      prisma.vehicle.update({
        where: { id: vehicleId },
        data: {
          lastLatitude:  data.latitude,
          lastLongitude: data.longitude,
          lastSpeed:     data.speed,
          lastLocation:  data.location ?? null,
          lastSeenAt:    new Date(),
        },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const vehicleId = searchParams.get("vehicleId");
  const limit     = parseInt(searchParams.get("limit") ?? "100");

  if (!vehicleId) {
    return NextResponse.json({ success: false, error: "vehicleId required" }, { status: 400 });
  }

  const logs = await prisma.gpsLog.findMany({
    where:   { vehicleId },
    orderBy: { timestamp: "desc" },
    take:    limit,
  });

  return NextResponse.json({ success: true, data: logs });
}
