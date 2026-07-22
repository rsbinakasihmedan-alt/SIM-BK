import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  vehicleId: z.string(),
  type: z.enum(["SERVIS_RUTIN","GANTI_OLI","GANTI_BAN","GANTI_FILTER","SERVICE_AC","TUNE_UP","BODY_REPAIR","LAINNYA"]),
  scheduledDate: z.string(),
  scheduledKm: z.coerce.number().optional(),
  workshop: z.string().optional(),
  cost: z.coerce.number().optional(),
  description: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const vehicleId = searchParams.get("vehicleId");
  const logs = await prisma.maintenanceLog.findMany({
    where: vehicleId ? { vehicleId } : {},
    orderBy: { scheduledDate: "desc" },
    include: { vehicle: { select: { name: true, code: true, currentKm: true } } },
  });
  return NextResponse.json({ success: true, data: logs });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);
    const log = await prisma.maintenanceLog.create({
      data: { ...data, scheduledDate: new Date(data.scheduledDate) },
    });
    return NextResponse.json({ success: true, data: log }, { status: 201 });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
