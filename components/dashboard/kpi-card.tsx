import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string | number;
  trend?: number;
  trendLabel?: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  sub?: React.ReactNode;
  accent?: string;
}

export function KpiCard({
  label, value, trend, trendLabel = "dari periode lalu",
  icon, iconBg, iconColor, sub, accent = "from-emerald-500/5",
}: KpiCardProps) {
  const trendUp = (trend ?? 0) > 0;
  const trendDown = (trend ?? 0) < 0;
  const trendFlat = (trend ?? 0) === 0;

  return (
    <div className={cn(
      "bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden",
      "hover:shadow-md transition-shadow"
    )}>
      {/* bg accent */}
      <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-8 translate-x-8 opacity-50", `bg-gradient-to-br ${accent}`)} />

      <div className="flex items-start justify-between mb-3 relative">
        <div className={cn("w-11 h-11 rounded-2xl flex items-center justify-center", iconBg)}>
          <div className={iconColor}>{icon}</div>
        </div>
        {trend !== undefined && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
            trendUp   ? "text-emerald-700 bg-emerald-50" :
            trendDown ? "text-red-700 bg-red-50" :
                        "text-slate-600 bg-slate-100"
          )}>
            {trendUp   ? <TrendingUp   className="w-3 h-3" /> :
             trendDown ? <TrendingDown className="w-3 h-3" /> :
                         <Minus        className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{value}</p>

      {sub && <div className="mt-2">{sub}</div>}

      {trend !== undefined && (
        <p className={cn(
          "text-[11px] mt-2",
          trendUp ? "text-emerald-600" : trendDown ? "text-red-600" : "text-slate-500"
        )}>
          {trendFlat ? "Sama " : trendUp ? `↑ ${trend}% ` : `↓ ${Math.abs(trend)}% `}
          {trendLabel}
        </p>
      )}
    </div>
  );
}
