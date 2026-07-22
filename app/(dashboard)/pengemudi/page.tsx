import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { UserCheck } from "lucide-react";
import { AddDriverButton } from "./add-driver-button";
import { DriverGridClient } from "./driver-grid-client";

async function getDrivers() {
  try {
    return prisma.driver.findMany({
      orderBy: { rating: "desc" },
      include: {
        user: { select: { name: true, email: true, phone: true, avatar: true } },
        currentVehicle: { select: { name: true, code: true, category: true } },
      },
    });
  } catch { return []; }
}

export default async function PengemudiPage() {
  const drivers = await getDrivers();
  const active   = drivers.filter(d => d.status === "ACTIVE").length;
  const inactive = drivers.filter(d => d.status === "INACTIVE").length;
  const onLeave  = drivers.filter(d => d.status === "ON_LEAVE").length;

  return (
    <div>
      <Topbar
        title="Pengemudi"
        subtitle="Data dan evaluasi pengemudi"
        actions={<AddDriverButton />}
      />
      <div className="p-6 space-y-5">

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Aktif",       count: active,    color: "text-emerald-700", bg: "bg-emerald-50",  dot: "bg-emerald-500", animate: true },
            { label: "Cuti",        count: onLeave,   color: "text-amber-700",   bg: "bg-amber-50",    dot: "bg-amber-500"   },
            { label: "Tidak Aktif", count: inactive,  color: "text-slate-600",   bg: "bg-slate-100",   dot: "bg-slate-400"   },
          ].map(({ label, count, color, bg, dot, animate }) => (
            <div key={label} className={`rounded-2xl border border-slate-200 ${bg} px-4 py-3 flex items-center gap-3`}>
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${dot} ${animate ? "animate-pulse" : ""}`} />
              <div>
                <p className={`text-2xl font-extrabold ${color}`}>{count}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Client grid with search/filter */}
        {drivers.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-slate-400">
            <UserCheck className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm font-medium">Belum ada pengemudi terdaftar</p>
          </div>
        ) : (
          <DriverGridClient drivers={drivers} />
        )}
      </div>
    </div>
  );
}
