export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center animate-pulse">
          <span className="text-white font-bold text-lg">+</span>
        </div>
        <p className="text-sm text-slate-500 font-medium">Memuat...</p>
      </div>
    </div>
  );
}
