import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { isAnomalyFuel } from "@/lib/utils";

const fuelSchema = z.object({
  vehicleId:     z.string(),
  driverId:      z.string(),
  date:          z.string(),
  spbu:          z.string().min(3),
  fuelType:      z.string().default("Pertalite"),
  liters:        z.coerce.number().positive(),
  pricePerLiter: z.coerce.number().positive(),
  odometer:      z.coerce.number().min(0),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const vehicleId = searchParams.get("vehicleId");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "50");
    const where = vehicleId ? { vehicleId } : {};
    const [logs, total] = await Promise.all([
      prisma.fuelLog.findMany({
        where, orderBy: { date: "desc" },
        include: {
          vehicle: { select: { name: true, code: true, category: true } },
          driver: { select: { user: { select: { name: true } } } },
        },
        skip: (page - 1) * limit, take: limit,
      }),
      prisma.fuelLog.count({ where }),
    ]);
    return NextResponse.json({ success: true, data: logs, meta: { total, page, limit } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = fuelSchema.parse(body);

    // Get previous odometer
    const lastLog = await prisma.fuelLog.findFirst({
      where: { vehicleId: data.vehicleId },
      orderBy: { date: "desc" },
      select: { odometer: true },
    });
    const prevOdometer = lastLog?.odometer ?? null;
    const kmDiff = prevOdometer ? data.odometer - prevOdometer : null;
    const efficiency = kmDiff && kmDiff > 0 ? Math.round((kmDiff / data.liters) * 10) / 10 : null;

    // Get vehicle category for anomaly check
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: data.vehicleId },
      select: { category: true },
    });
    const isAnomaly = efficiency !== null && vehicle
      ? isAnomalyFuel(efficiency, vehicle.category)
      : false;

    const log = await prisma.fuelLog.create({
      data: {
        ...data,
        date: new Date(data.date),
        totalCost: Math.round(data.liters * data.pricePerLiter), // computed server-side
        prevOdometer,
        kmDiff,
        efficiency,
        isAnomaly,
        anomalyNote: isAnomaly ? `Efisiensi ${efficiency} km/L di bawah batas normal` : null,
      },
    });

    return NextResponse.json({ success: true, data: log, message: "Data BBM disimpan" }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
