import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const tripSchema = z.object({
  vehicleId: z.string(),
  driverId: z.string(),
  purpose: z.enum(["ANTAR_PASIEN","JEMPUT_PASIEN","EMERGENCY","OPERASIONAL","KUNJUNGAN_DINAS","ANTAR_JEMPUT_KARYAWAN","LOGISTIK","LAINNYA"]),
  origin: z.string().min(3),
  destination: z.string().min(3),
  notes: z.string().optional(),
  // Accept any string parseable as a date (ISO, datetime-local, etc.)
  departureTime: z.string().refine((v) => !isNaN(Date.parse(v)), {
    message: "Format waktu tidak valid",
  }),
  startKm: z.number().min(0),
  isEmergency: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status    = searchParams.get("status");
    const vehicleId = searchParams.get("vehicleId");
    const page      = parseInt(searchParams.get("page")  ?? "1");
    const limit     = parseInt(searchParams.get("limit") ?? "20");
    const search    = searchParams.get("search");

    // Role-based scoping via injected headers from middleware
    const userRole   = req.headers.get("x-user-role")  ?? "";
    const userId     = req.headers.get("x-user-id")    ?? "";

    const where: Record<string, unknown> = {};

    // If the caller is a DRIVER, scope results to their own trips only
    if (userRole === "DRIVER" && userId) {
      const driver = await prisma.driver.findUnique({
        where: { userId },
        select: { id: true },
      });
      if (driver) {
        where.driverId = driver.id;
      } else {
        // Driver profile not set up — return empty
        return NextResponse.json({
          success: true,
          data: [],
          meta: { total: 0, page, limit, totalPages: 0 },
        });
      }
    }

    if (status)    where.status    = status;
    if (vehicleId) where.vehicleId = vehicleId;
    if (search) {
      where.OR = [
        { origin:      { contains: search, mode: "insensitive" } },
        { destination: { contains: search, mode: "insensitive" } },
        { vehicle: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
        where,
        include: {
          vehicle: { select: { name: true, code: true, category: true } },
          driver:  { select: { user: { select: { name: true } } } },
        },
        orderBy: { departureTime: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.trip.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: trips,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("[TRIPS GET]", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userRole = req.headers.get("x-user-role") ?? "";
    const userId   = req.headers.get("x-user-id")   ?? "";

    const body = await req.json();
    const data = tripSchema.parse(body);

    // If driver is posting their own trip, enforce their own driverId
    if (userRole === "DRIVER" && userId) {
      const driver = await prisma.driver.findUnique({
        where: { userId },
        select: { id: true },
      });
      if (driver && driver.id !== data.driverId) {
        return NextResponse.json(
          { success: false, error: "Tidak dapat membuat trip untuk driver lain" },
          { status: 403 }
        );
      }
    }

    // Check vehicle not already on a trip
    const onTrip = await prisma.trip.findFirst({
      where: { vehicleId: data.vehicleId, status: "ONGOING" },
    });
    if (onTrip) {
      return NextResponse.json(
        { success: false, error: "Kendaraan sedang dalam perjalanan lain" },
        { status: 409 }
      );
    }

    const trip = await prisma.trip.create({
      data: {
        ...data,
        departureTime: new Date(data.departureTime),
        status: "ONGOING",
      },
    });

    // Update vehicle status
    await prisma.vehicle.update({
      where: { id: data.vehicleId },
      data: { status: "BERJALAN", currentKm: data.startKm },
    });

    return NextResponse.json(
      { success: true, data: trip, message: "Trip berhasil dimulai" },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.errors[0].message }, { status: 400 });
    }
    console.error("[TRIPS POST]", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
