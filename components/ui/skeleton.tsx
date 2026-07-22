import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse bg-slate-100 rounded-xl", className)}
      {...props}
    />
  );
}

export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="animate-pulse p-6 space-y-5">
      {/* Header bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="w-10 h-10 bg-slate-100 rounded-xl" />
            <div className="h-3 w-20 bg-slate-100 rounded-full" />
            <div className="h-6 w-16 bg-slate-200 rounded-full" />
          </div>
        ))}
      </div>

      {/* Table / list skeleton */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="h-14 border-b border-slate-100 px-5 flex items-center gap-3">
          <div className="h-4 w-32 bg-slate-100 rounded-full" />
          <div className="ml-auto h-4 w-12 bg-slate-100 rounded-full" />
        </div>
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-slate-100 last:border-0">
            <div className="w-8 h-8 bg-slate-100 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 bg-slate-100 rounded-full" />
              <div className="h-2.5 w-28 bg-slate-100 rounded-full" />
            </div>
            <div className="h-6 w-16 bg-slate-100 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
