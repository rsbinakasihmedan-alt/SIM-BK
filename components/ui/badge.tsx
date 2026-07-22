import { cn } from "@/lib/utils";

const variants: Record<string, string> = {
  default:     "bg-slate-100 text-slate-700",
  success:     "bg-emerald-100 text-emerald-700",
  warning:     "bg-amber-100 text-amber-700",
  danger:      "bg-red-100 text-red-700",
  info:        "bg-blue-100 text-blue-700",
  purple:      "bg-purple-100 text-purple-700",
  BERJALAN:    "bg-emerald-100 text-emerald-700",
  AKTIF:       "bg-emerald-100 text-emerald-700",
  STANDBY:     "bg-amber-100 text-amber-700",
  MAINTENANCE: "bg-red-100 text-red-700",
  TIDAK_AKTIF: "bg-slate-100 text-slate-500",
  ONGOING:     "bg-blue-100 text-blue-700",
  COMPLETED:   "bg-emerald-100 text-emerald-700",
  PLANNED:     "bg-amber-100 text-amber-700",
  CANCELLED:   "bg-slate-100 text-slate-500",
  SCHEDULED:   "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
};

const labels: Record<string, string> = {
  BERJALAN: "Berjalan", AKTIF: "Aktif", STANDBY: "Standby",
  MAINTENANCE: "Maintenance", TIDAK_AKTIF: "Tidak Aktif",
  ONGOING: "Berjalan", COMPLETED: "Selesai", PLANNED: "Dijadwalkan",
  CANCELLED: "Dibatalkan", SCHEDULED: "Terjadwal", IN_PROGRESS: "Proses",
};

const dotColors: Record<string, string> = {
  "text-emerald-700": "bg-emerald-500",
  "text-amber-700":   "bg-amber-500",
  "text-red-700":     "bg-red-500",
  "text-blue-700":    "bg-blue-500",
  "text-slate-700":   "bg-slate-400",
  "text-slate-500":   "bg-slate-400",
  "text-purple-700":  "bg-purple-500",
};

interface BadgeProps {
  status?: string;
  variant?: string;
  children?: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({
  status,
  variant,
  children,
  className,
  dot = true,
}: BadgeProps) {
  const key = status ?? variant ?? "default";
  const cls = variants[key] ?? variants["default"];
  const text = children ?? labels[status ?? ""] ?? status ?? "";

  const dotCls =
    Object.entries(dotColors).find(([k]) => cls.includes(k))?.[1] ??
    "bg-slate-400";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap",
        cls,
        className
      )}
    >
      {dot && (
        <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotCls)} />
      )}
      {text}
    </span>
  );
}
