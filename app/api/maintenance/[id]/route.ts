import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  status:        z.enum(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]).optional(),
  completedDate: z.string().optional(),
  completedKm:   z.coerce.number().optional(),
  cost:          z.coerce.number().optional(),
  workshop:      z.string().optional(),
  description:   z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body   = await req.json();
    const data   = schema.parse(body);
    const log = await prisma.maintenanceLog.update({
      where: { id },
      data: {
        ...data,
        completedDate: data.completedDate ? new Date(data.completedDate) : undefined,
      },
    });
    return NextResponse.json({ success: true, data: log });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  await prisma.maintenanceLog.update({ where: { id }, data: { status: "CANCELLED" } });
  return NextResponse.json({ success: true, message: "Perawatan dibatalkan" });
}
