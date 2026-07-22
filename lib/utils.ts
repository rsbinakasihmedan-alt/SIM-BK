import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { id } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("id-ID").format(num);
}

export function formatDate(date: Date | string, fmt = "dd MMM yyyy"): string {
  return format(new Date(date), fmt, { locale: id });
}

export function formatDateTime(date: Date | string): string {
  return format(new Date(date), "dd MMM yyyy, HH:mm", { locale: id });
}

export function timeAgo(date: Date | string): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: id });
}

export function formatKm(km: number): string {
  if (km >= 1000) return `${(km / 1000).toFixed(1)}k km`;
  return `${formatNumber(Math.round(km))} km`;
}

export function calcEfficiency(kmDiff: number, liters: number): number {
  if (liters === 0) return 0;
  return Math.round((kmDiff / liters) * 10) / 10;
}

export function isAnomalyFuel(efficiency: number, category: string): boolean {
  const thresholds: Record<string, number> = {
    AMBULANS: 5.0,
    BUS: 4.5,
    MOBIL_OPERASIONAL: 7.0,
    MOBIL_DIREKSI: 7.0,
    KENDARAAN_LOGISTIK: 5.5,
    KENDARAAN_MAINTENANCE: 5.0,
  };
  const threshold = thresholds[category] ?? 5.0;
  return efficiency < threshold;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function vehicleStatusColor(status: string): string {
  const map: Record<string, string> = {
    BERJALAN:    "bg-emerald-100 text-emerald-700",
    AKTIF:       "bg-emerald-100 text-emerald-700",
    STANDBY:     "bg-amber-100 text-amber-700",
    MAINTENANCE: "bg-red-100 text-red-700",
    TIDAK_AKTIF: "bg-slate-100 text-slate-500",
  };
  return map[status] ?? "bg-slate-100 text-slate-600";
}
