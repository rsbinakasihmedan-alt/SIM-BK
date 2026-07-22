import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, avatar: true, phone: true },
  });
  return NextResponse.json({ success: true, data: user });
}

const updateSchema = z.object({
  name:            z.string().min(2).optional(),
  phone:           z.string().optional(),
  oldPassword:     z.string().optional(),
  newPassword:     z.string().min(6).optional(),
  confirmPassword: z.string().optional(),
}).refine(
  (d) => !d.newPassword || d.newPassword === d.confirmPassword,
  { message: "Konfirmasi password tidak cocok", path: ["confirmPassword"] }
);

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const data = updateSchema.parse(body);

    const updateData: Record<string, unknown> = {};
    if (data.name)  updateData.name  = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;

    // Handle password change
    if (data.newPassword) {
      if (!data.oldPassword) {
        return NextResponse.json({ success: false, error: "Password lama diperlukan" }, { status: 400 });
      }
      const { validateCredentials } = await import("@/lib/auth-node");
      const valid = await validateCredentials(session.email, data.oldPassword);
      if (!valid) {
        return NextResponse.json({ success: false, error: "Password lama salah" }, { status: 400 });
      }
      const bcrypt = (await import("bcryptjs")).default;
      updateData.password = await bcrypt.hash(data.newPassword, 12);
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: false, error: "Tidak ada perubahan" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: session.userId },
      data: updateData,
      select: { id: true, name: true, email: true, role: true, phone: true },
    });

    return NextResponse.json({ success: true, data: user, message: "Profil berhasil diperbarui" });
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ success: false, error: e.errors[0].message }, { status: 400 });
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
