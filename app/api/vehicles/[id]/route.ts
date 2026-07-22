import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  name:             z.string().min(3).optional(),
  status:           z.enum(["AKTIF","STANDBY","BERJALAN","MAINTENANCE","TIDAK_AKTIF"]).optional(),
  currentKm:        z.coerce.number().min(0).optional(),
  currentDriverId:  z.string().nullable().optional(),
  lastLatitude:     z.coerce.number().optional(),
  lastLongitude:    z.coerce.number().optional(),
  lastSpeed:        z.coerce.number().optional(),
  lastLocation:     z.string().optional(),
  color:            z.string().optional(),
  fuelCapacity:     z.coerce.number().positive().optional(),
});

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      currentDriver: { include: { user: { select: { name: true, phone: true, avatar: true } } } },
      trips:       { take: 10, orderBy: { departureTime: "desc" }, include: { driver: { include: { user: { select: { name: true } } } } } },
      fuelLogs:    { take: 10, orderBy: { date: "desc" } },
      maintenance: { orderBy: { scheduledDate: "desc" } },
      documents:   true,
    },
  });
  if (!vehicle) return NextResponse.json({ success: false, error: "Kendaraan tidak ditemukan" }, { status: 404 });
  return NextResponse.json({ success: true, data: vehicle });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body   = await req.json();
    const data   = updateSchema.parse(body);
    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: { ...data, lastSeenAt: new Date() },
    });
    return NextResponse.json({ success: true, data: vehicle });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.vehicle.update({ where: { id }, data: { status: "TIDAK_AKTIF" } });
  return NextResponse.json({ success: true, message: "Kendaraan dinonaktifkan" });
}
