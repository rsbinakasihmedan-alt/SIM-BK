import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const unread   = searchParams.get("unread") === "true";
  const userRole = req.headers.get("x-user-role") ?? "";
  const userId   = req.headers.get("x-user-id")   ?? "";

  // Drivers only see their own notifications
  const baseWhere =
    userRole === "DRIVER" && userId ? { userId } : {};

  const where = unread ? { ...baseWhere, isRead: false } : baseWhere;

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
    take: 100,
  });

  return NextResponse.json({ success: true, data: notifications });
}
