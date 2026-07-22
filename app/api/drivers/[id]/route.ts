import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  phone:     z.string().optional(),
  simNumber: z.string().min(5).optional(),
  simType:   z.enum(["A", "B1", "B2"]).optional(),
  simExpiry: z.string().optional(),
  status:    z.enum(["ACTIVE", "INACTIVE", "ON_LEAVE"]).optional(),
  rating:    z.coerce.number().min(0).max(5).optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id }  = await params;
    const body    = await req.json();
    const data    = schema.parse(body);

    // Separate user fields from driver fields
    const { phone, simNumber, simType, simExpiry, status, rating } = data;

    const driver = await prisma.driver.findUnique({
      where: { id },
      select: { userId: true },
    });
    if (!driver) return NextResponse.json({ success: false, error: "Driver tidak ditemukan" }, { status: 404 });

    // Update in parallel
    await Promise.all([
      phone !== undefined
        ? prisma.user.update({ where: { id: driver.userId }, data: { phone } })
        : Promise.resolve(),
      prisma.driver.update({
        where: { id },
        data: {
          ...(simNumber  !== undefined && { simNumber }),
          ...(simType    !== undefined && { simType }),
          ...(simExpiry  !== undefined && { simExpiry: new Date(simExpiry) }),
          ...(status     !== undefined && { status }),
          ...(rating     !== undefined && { rating }),
        },
      }),
    ]);

    const updated = await prisma.driver.findUnique({
      where: { id },
      include: { user: { select: { name: true, email: true, phone: true } } },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
