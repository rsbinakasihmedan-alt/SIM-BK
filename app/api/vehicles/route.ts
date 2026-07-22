import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const vehicleSchema = z.object({
  code: z.string().min(2),
  name: z.string().min(3),
  category: z.enum(["AMBULANS","BUS","MOBIL_OPERASIONAL","MOBIL_DIREKSI","KENDARAAN_LOGISTIK","KENDARAAN_MAINTENANCE"]),
  plateNumber: z.string().min(5),
  brand: z.string().min(2),
  model: z.string().min(1),
  year: z.number().int().min(1990).max(2030),
  color: z.string().min(2),
  fuelCapacity: z.number().positive(),
  currentKm: z.number().min(0).default(0),
  status: z.enum(["AKTIF","STANDBY","BERJALAN","MAINTENANCE","TIDAK_AKTIF"]).default("AKTIF"),
  currentDriverId: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "50");

    const where: Record<string, unknown> = {};
    if (category) where.category = category;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { code: { contains: search, mode: "insensitive" } },
        { plateNumber: { contains: search, mode: "insensitive" } },
      ];
    }

    const [vehicles, total] = await Promise.all([
      prisma.vehicle.findMany({
        where,
        include: {
          currentDriver: { include: { user: { select: { name: true, avatar: true } } } },
          _count: { select: { trips: true, fuelLogs: true } },
        },
        orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.vehicle.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: vehicles,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("[VEHICLES GET]", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = vehicleSchema.parse(body);

    const exists = await prisma.vehicle.findFirst({
      where: { OR: [{ code: data.code }, { plateNumber: data.plateNumber }] },
    });

    if (exists) {
      return NextResponse.json(
        { success: false, error: "Kode atau plat nomor sudah terdaftar" },
        { status: 409 }
      );
    }

    const vehicle = await prisma.vehicle.create({ data });

    return NextResponse.json(
      { success: true, data: vehicle, message: "Kendaraan berhasil ditambahkan" },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.errors[0].message }, { status: 400 });
    }
    console.error("[VEHICLES POST]", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
