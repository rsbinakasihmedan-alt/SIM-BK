import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const userRole = req.headers.get("x-user-role") ?? "";
  const userId   = req.headers.get("x-user-id")   ?? "";

  // Drivers can only mark their own notifications as read
  const where =
    userRole === "DRIVER" && userId
      ? { isRead: false, userId }
      : { isRead: false };

  await prisma.notification.updateMany({
    where,
    data: { isRead: true },
  });

  return NextResponse.json({ success: true, message: "Semua notifikasi ditandai dibaca" });
}
