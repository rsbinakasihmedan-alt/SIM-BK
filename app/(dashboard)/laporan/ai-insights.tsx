"use client";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type InsightType = "error" | "warning" | "success" | "info";

interface Insight { type: InsightType; title: string; desc: string; }

const cfg: Record<InsightType, { icon: React.ReactNode; cls: string; border: string }> = {
  error:   { icon: <XCircle className="w-4 h-4 text-red-500"        />, cls: "bg-red-50 border-red-100",     border: "border-l-red-400"     },
  warning: { icon: <AlertTriangle className="w-4 h-4 text-amber-500" />, cls: "bg-amber-50 border-amber-100", border: "border-l-amber-400"   },
  success: { icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />, cls: "bg-emerald-50 border-emerald-100", border: "border-l-emerald-400" },
  info:    { icon: <Info className="w-4 h-4 text-blue-500"           />, cls: "bg-blue-50 border-blue-100",   border: "border-l-blue-400"    },
};

export function AiInsights({ insights }: { insights: Insight[] }) {
  return (
    <div className="space-y-3">
      {insights.map((ins, i) => {
        const c = cfg[ins.type];
        return (
          <div key={i} className={cn("rounded-xl border border-l-4 p-4", c.cls, c.border)}>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">{c.icon}</div>
              <div>
                <p className="text-sm font-semibold text-slate-900 mb-1">{ins.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{ins.desc}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
