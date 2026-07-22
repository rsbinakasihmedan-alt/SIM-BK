import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { prisma } from "@/lib/prisma";
import { NotifikasiClient } from "./notifikasi-client";
import { getSession } from "@/lib/auth";
export const dynamic = "force-dynamic";

async function getNotifications(userId: string, isDriver: boolean) {
  try {
    // Drivers only see their own notifications
    const where = isDriver ? { userId } : {};
    return prisma.notification.findMany({
      where,
      orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
      take: 100,
    });
  } catch { return []; }
}

export default async function NotifikasiPage() {
  const session = await getSession();
  const isDriver = session?.role === "DRIVER";
  const notifications = await getNotifications(session?.userId ?? "", isDriver);

  return (
    <div>
      <Topbar
        title="Notifikasi"
        subtitle={isDriver ? "Notifikasi dan peringatan untuk Anda" : "Peringatan dan pemberitahuan sistem"}
      />
      <div className="p-6">
        <NotifikasiClient notifications={notifications} />
      </div>
    </div>
  );
}
