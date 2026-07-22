export default function DashboardLoading() {
  return (
    <div className="animate-pulse">
      {/* Topbar skeleton */}
      <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6">
        <div className="space-y-1.5">
          <div className="h-4 w-24 bg-slate-200 rounded-full" />
          <div className="h-3 w-40 bg-slate-100 rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-40 bg-slate-100 rounded-xl" />
          <div className="h-8 w-8 bg-slate-100 rounded-xl" />
          <div className="h-8 w-8 bg-slate-100 rounded-xl" />
          <div className="h-8 w-8 bg-slate-200 rounded-full" />
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* KPI row */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 bg-slate-100 rounded-2xl" />
                <div className="h-6 w-12 bg-slate-100 rounded-full" />
              </div>
              <div className="h-3 w-24 bg-slate-100 rounded-full" />
              <div className="h-7 w-20 bg-slate-200 rounded-full" />
            </div>
          ))}
        </div>

        {/* Map + side */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="h-14 border-b border-slate-100 px-5 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-slate-200" />
              <div className="h-4 w-40 bg-slate-100 rounded-full" />
            </div>
            <div className="h-[380px] bg-slate-100" />
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 flex-1">
              <div className="h-14 border-b border-slate-100 px-5 flex items-center">
                <div className="h-4 w-32 bg-slate-100 rounded-full" />
              </div>
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-xl flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-28 bg-slate-100 rounded-full" />
                      <div className="h-2.5 w-20 bg-slate-100 rounded-full" />
                    </div>
                    <div className="h-5 w-16 bg-slate-100 rounded-full" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 flex-1">
              <div className="h-14 border-b border-slate-100 px-5 flex items-center">
                <div className="h-4 w-40 bg-slate-100 rounded-full" />
              </div>
              <div className="p-4 space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-slate-100 rounded-xl flex-shrink-0 mt-0.5" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-32 bg-slate-100 rounded-full" />
                      <div className="h-2.5 w-full bg-slate-100 rounded-full" />
                    </div>
                    <div className="h-3 w-10 bg-slate-100 rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200">
              <div className="h-14 border-b border-slate-100 px-5 flex items-center">
                <div className="h-4 w-36 bg-slate-100 rounded-full" />
              </div>
              <div className="p-5 space-y-3">
                <div className="h-7 w-24 bg-slate-200 rounded-full" />
                <div className="h-3 w-40 bg-slate-100 rounded-full" />
                <div className="h-[160px] bg-slate-100 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
