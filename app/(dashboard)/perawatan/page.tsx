import { TopbarServer as Topbar } from "@/components/layout/topbar-server";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
export const dynamic = "force-dynamic";
import { formatDate, formatCurrency } from "@/lib/utils";
import {
  Wrench, CheckCircle2, AlertTriangle, XCircle,
  Calendar, Clock,
} from "lucide-react";
import { AddMaintenanceButton } from "./add-maintenance-button";
import { CompleteMaintenanceButton } from "./complete-maintenance-button";
import { cn } from "@/lib/utils";

const typeLabel: Record<string, string> = {
  SERVIS_RUTIN: "Servis Rutin", GANTI_OLI: "Ganti Oli",    GANTI_BAN: "Ganti Ban",
  GANTI_FILTER: "Ganti Filter", SERVICE_AC: "Service AC",  TUNE_UP: "Tune Up",
  BODY_REPAIR:  "Body Repair",  LAINNYA:    "Lainnya",
};

async function getMaintenanceData() {
  try {
    const [logs, vehicles] = await Promise.all([
      prisma.maintenanceLog.findMany({
        orderBy: [{ status: "asc" }, { scheduledDate: "asc" }],
        take: 100,
        include: {
          vehicle: { select: { name: true, code: true, category: true, currentKm: true } },
        },
      }),
      prisma.vehicle.findMany({
        select: { id: true, name: true, code: true },
        orderBy: { name: "asc" },
      }),
    ]);

    const now = new Date();
    const enriched = logs.map(l => {
      let computedStatus = "safe";
      if (l.status === "COMPLETED" || l.status === "CANCELLED") {
        computedStatus = l.status === "COMPLETED" ? "done" : "cancelled";
      } else if (l.status === "IN_PROGRESS") {
        computedStatus = "inprogress";
      } else if (l.scheduledDate < now) {
        computedStatus = "overdue";
      } else {
        const diffDays = (l.scheduledDate.getTime() - now.getTime()) / 86400000;
        if (diffDays <= 7)  computedStatus = "warning";
        else if (diffDays <= 14) computedStatus = "soon";
      }
      return { ...l, computedStatus };
    });

    return {
      logs:     enriched,
      overdue:  enriched.filter(l => l.computedStatus === "overdue").length,
      warning:  enriched.filter(l => ["warning", "soon"].includes(l.computedStatus)).length,
      upcoming: enriched.filter(l => l.computedStatus === "safe").length,
      inprogress: enriched.filter(l => l.computedStatus === "inprogress").length,
      done:     enriched.filter(l => l.computedStatus === "done").length,
      vehicles,
    };
  } catch {
    return { logs: [], overdue: 0, warning: 0, upcoming: 0, inprogress: 0, done: 0, vehicles: [] };
  }
}

const statusConfig: Record<string, { icon: React.ReactNode; label: string; rowCls: string; badgeCls: string }> = {
  overdue:    { icon: <XCircle className="w-4 h-4 text-red-500"        />, label: "Overdue",     rowCls: "border-l-4 border-l-red-400",     badgeCls: "bg-red-100 text-red-700"       },
  warning:    { icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, label: "Segera",      rowCls: "border-l-4 border-l-amber-400",   badgeCls: "bg-amber-100 text-amber-700"   },
  soon:       { icon: <Clock className="w-4 h-4 text-orange-500"        />, label: "Mendekati",   rowCls: "border-l-4 border-l-orange-300",  badgeCls: "bg-orange-100 text-orange-700" },
  safe:       { icon: <Calendar className="w-4 h-4 text-blue-500"       />, label: "Terjadwal",   rowCls: "",                                badgeCls: "bg-blue-100 text-blue-700"     },
  inprogress: { icon: <Wrench className="w-4 h-4 text-purple-500"       />, label: "Proses",      rowCls: "border-l-4 border-l-purple-400",  badgeCls: "bg-purple-100 text-purple-700" },
  done:       { icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />, label: "Selesai",   rowCls: "",                                badgeCls: "bg-emerald-100 text-emerald-700"},
  cancelled:  { icon: <XCircle className="w-4 h-4 text-slate-400"       />, label: "Dibatalkan", rowCls: "",                                badgeCls: "bg-slate-100 text-slate-500"   },
};

const catEmoji: Record<string, string> = {
  AMBULANS: "🚑", BUS: "🚌", MOBIL_OPERASIONAL: "🚗",
  MOBIL_DIREKSI: "🚙", KENDARAAN_LOGISTIK: "🚛", KENDARAAN_MAINTENANCE: "🔧",
};

export default async function PerawatanPage() {
  const { logs, overdue, warning, upcoming, inprogress, done, vehicles } = await getMaintenanceData();

  return (
    <div>
      <Topbar
        title="Perawatan"
        subtitle="Jadwal dan riwayat perawatan kendaraan"
        actions={<AddMaintenanceButton vehicles={vehicles} />}
      />
      <div className="p-6 space-y-5">

        {/* KPI */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Overdue",     count: overdue,     icon: <XCircle className="w-5 h-5"        />, bg: "bg-red-50",     color: "text-red-600",     dot: "bg-red-500",     animate: overdue > 0  },
            { label: "Segera",      count: warning,     icon: <AlertTriangle className="w-5 h-5"  />, bg: "bg-amber-50",   color: "text-amber-600",   dot: "bg-amber-500",   animate: false        },
            { label: "Proses",      count: inprogress,  icon: <Wrench className="w-5 h-5"         />, bg: "bg-purple-50",  color: "text-purple-600",  dot: "bg-purple-500",  animate: inprogress > 0},
            { label: "Terjadwal",   count: upcoming,    icon: <Calendar className="w-5 h-5"       />, bg: "bg-blue-50",    color: "text-blue-600",    dot: "bg-blue-500",    animate: false        },
            { label: "Selesai",     count: done,        icon: <CheckCircle2 className="w-5 h-5"   />, bg: "bg-emerald-50", color: "text-emerald-600", dot: "bg-emerald-500", animate: false        },
          ].map(({ label, count, icon, bg, color, dot, animate }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-center gap-3">
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0", bg)}>
                <div className={color}>{icon}</div>
              </div>
              <div>
                <p className={cn("text-xl font-extrabold", color)}>{count}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
              {animate && count > 0 && (
                <div className={cn("w-2 h-2 rounded-full ml-auto flex-shrink-0 animate-pulse", dot)} />
              )}
            </div>
          ))}
        </div>

        {/* List */}
        <Card>
          <CardHeader>
            <CardTitle>Jadwal &amp; Riwayat Perawatan</CardTitle>
            <span className="text-xs text-slate-500">{logs.length} data</span>
          </CardHeader>
          <CardContent className="p-0">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-slate-400">
                <Wrench className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">Belum ada jadwal perawatan</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {logs.map((l) => {
                  const sc          = statusConfig[l.computedStatus] ?? statusConfig.safe;
                  const canComplete = ["overdue", "warning", "soon", "safe", "inprogress"].includes(l.computedStatus);
                  const typeStr     = typeLabel[l.type] ?? l.type;
                  return (
                    <div key={l.id} className={cn(
                      "flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors",
                      sc.rowCls
                    )}>
                      {/* Icon */}
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 bg-slate-50">
                        {sc.icon}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-900">
                            {catEmoji[l.vehicle.category] ?? "🚗"} {l.vehicle.name}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">({l.vehicle.code})</span>
                          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                            {typeStr}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-slate-500 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Jadwal: {formatDate(l.scheduledDate)}
                          </span>
                          {l.scheduledKm && (
                            <span>KM: {l.scheduledKm.toLocaleString("id-ID")}</span>
                          )}
                          {l.completedDate && (
                            <span className="flex items-center gap-1 text-emerald-600">
                              <CheckCircle2 className="w-3 h-3" />
                              Selesai: {formatDate(l.completedDate)}
                            </span>
                          )}
                          {l.workshop && <span>🔧 {l.workshop}</span>}
                          {l.cost && (
                            <span className="text-slate-700 font-medium">{formatCurrency(l.cost)}</span>
                          )}
                        </div>
                      </div>

                      {/* Right: badge + action */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", sc.badgeCls)}>
                          {sc.label}
                        </span>
                        {canComplete && (
                          <CompleteMaintenanceButton
                            id={l.id}
                            vehicleName={l.vehicle.name}
                            type={typeStr}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
