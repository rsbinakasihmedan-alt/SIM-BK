import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth-node";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  nik: z.string().min(16),
  simNumber: z.string().min(5),
  simType: z.enum(["A", "B1", "B2"]),
  simExpiry: z.string(),
});

export async function GET() {
  try {
    const drivers = await prisma.driver.findMany({
      orderBy: { rating: "desc" },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        currentVehicle: { select: { name: true, code: true } },
      },
    });
    return NextResponse.json({ success: true, data: drivers });
  } catch {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const exists = await prisma.user.findUnique({ where: { email: data.email } });
    if (exists) {
      return NextResponse.json(
        { success: false, error: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    const hashed = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashed,
        phone: data.phone,
        role: "DRIVER",
      },
    });

    const driver = await prisma.driver.create({
      data: {
        userId: user.id,
        nik: data.nik,
        simNumber: data.simNumber,
        simType: data.simType,
        simExpiry: new Date(data.simExpiry),
      },
    });

    return NextResponse.json(
      { success: true, data: driver, message: "Pengemudi ditambahkan" },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: e.errors[0].message },
        { status: 400 }
      );
    }
    console.error("[DRIVERS POST]", e);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
