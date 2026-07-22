"use client";

import { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { MarkReadButton } from "./mark-read-button";
import { timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Bell, Fuel, AlertTriangle, MapPin, Activity,
  Info, CheckCircle2, Ambulance,
} from "lucide-react";

type Severity = "CRITICAL" | "WARNING" | "INFO";

interface Notification {
  id: string;
  type: string;
  severity: Severity;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

const typeConfig: Record<string, { icon: React.ReactNode; bg: string; border: string; label: string }> = {
  BBM_ANOMALI:          { icon: <Fuel className="w-4 h-4 text-red-500"           />, bg: "bg-red-50",   border: "border-l-red-400",   label: "BBM Anomali"     },
  MAINTENANCE_REMINDER: { icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, bg: "bg-amber-50", border: "border-l-amber-400", label: "Perawatan"       },
  DOCUMENT_EXPIRED:     { icon: <AlertTriangle className="w-4 h-4 text-red-500"   />, bg: "bg-red-50",   border: "border-l-red-400",   label: "Dokumen Expired" },
  GEOFENCE_ALERT:       { icon: <MapPin className="w-4 h-4 text-blue-500"         />, bg: "bg-blue-50",  border: "border-l-blue-400",  label: "Geofence"        },
  EMERGENCY:            { icon: <Ambulance className="w-4 h-4 text-red-600"       />, bg: "bg-red-50",   border: "border-l-red-600",   label: "Emergency"       },
  GPS_OFFLINE:          { icon: <Activity className="w-4 h-4 text-slate-500"      />, bg: "bg-slate-50", border: "border-l-slate-400", label: "GPS Offline"     },
  SYSTEM:               { icon: <Info className="w-4 h-4 text-blue-500"           />, bg: "bg-blue-50",  border: "border-l-blue-400",  label: "Sistem"          },
  DRIVER_ALERT:         { icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, bg: "bg-amber-50", border: "border-l-amber-400", label: "Driver Alert"    },
};

const severityBadge: Record<string, string> = {
  CRITICAL: "bg-red-100 text-red-700",
  WARNING:  "bg-amber-100 text-amber-700",
  INFO:     "bg-blue-100 text-blue-700",
};

const TABS = [
  { key: "all",     label: "Semua"       },
  { key: "unread",  label: "Belum Dibaca" },
  { key: "critical",label: "Kritis"       },
];

export function NotifikasiClient({ notifications }: { notifications: Notification[] }) {
  const [tab, setTab] = useState("all");

  const unread   = notifications.filter(n => !n.isRead).length;
  const critical = notifications.filter(n => n.severity === "CRITICAL").length;

  const filtered = useMemo(() => {
    if (tab === "unread")   return notifications.filter(n => !n.isRead);
    if (tab === "critical") return notifications.filter(n => n.severity === "CRITICAL");
    return notifications;
  }, [notifications, tab]);

  return (
    <div className="space-y-5">

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { key: "unread",   label: "Belum Dibaca", count: unread,                color: "text-red-600",   bg: "bg-red-50",    icon: <Bell className="w-5 h-5" />          },
          { key: "critical", label: "Kritis",        count: critical,              color: "text-amber-600", bg: "bg-amber-50",  icon: <AlertTriangle className="w-5 h-5" />  },
          { key: "all",      label: "Total",          count: notifications.length,  color: "text-slate-700", bg: "bg-slate-100", icon: <Info className="w-5 h-5" />           },
        ].map(({ key, label, count, color, bg, icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "bg-white rounded-2xl border shadow-sm p-4 text-left transition-all hover:shadow-md",
              tab === key ? "border-emerald-300 ring-2 ring-emerald-100" : "border-slate-200"
            )}
          >
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-2", bg)}>
              <div className={color}>{icon}</div>
            </div>
            <p className={cn("text-2xl font-extrabold", color)}>{count}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "text-xs font-semibold px-3.5 py-1.5 rounded-full transition-colors",
                tab === t.key
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              )}
            >
              {t.label}
              {t.key === "unread" && unread > 0 && (
                <span className="ml-1.5 bg-red-500 text-white text-[9px] font-bold rounded-full px-1.5 py-0.5">
                  {unread}
                </span>
              )}
            </button>
          ))}
        </div>
        {unread > 0 && <MarkReadButton />}
      </div>

      {/* List */}
      <Card>
        <CardHeader>
          <CardTitle>
            {tab === "all"      ? "Semua Notifikasi"  :
             tab === "unread"   ? "Belum Dibaca"       :
                                  "Notifikasi Kritis"}
          </CardTitle>
          <span className="text-xs text-slate-500">{filtered.length} notifikasi</span>
        </CardHeader>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-slate-400">
              <CheckCircle2 className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm font-medium">
                {tab === "unread" ? "Semua notifikasi sudah dibaca" : "Tidak ada notifikasi"}
              </p>
            </div>
          ) : filtered.map(n => {
            const cfg = typeConfig[n.type] ?? typeConfig["SYSTEM"];
            return (
              <div
                key={n.id}
                className={cn(
                  "flex items-start gap-4 px-5 py-4 border-b border-slate-100 transition-colors hover:bg-slate-50 border-l-4",
                  n.isRead ? "border-l-transparent" : cfg.border,
                  !n.isRead && "bg-slate-50/50"
                )}
              >
                <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5", cfg.bg)}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap mb-1">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{n.title}</p>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 animate-pulse" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 flex-shrink-0 whitespace-nowrap">
                      {timeAgo(n.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full", severityBadge[n.severity] ?? severityBadge.INFO)}>
                      {n.severity}
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full">
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
