import { PageSkeleton } from "@/components/ui/skeleton";

export default function PerawatanLoading() {
  return (
    <div className="animate-pulse">
      <div className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-3">
        <div className="flex-1 space-y-1.5">
          <div className="h-4 w-24 bg-slate-200 rounded-full" />
          <div className="h-3 w-52 bg-slate-100 rounded-full" />
        </div>
        <div className="h-8 w-36 bg-slate-100 rounded-xl" />
      </div>
      <PageSkeleton rows={6} />
    </div>
  );
}
