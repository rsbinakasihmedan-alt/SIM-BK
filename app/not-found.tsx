import Link from "next/link";
import { Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-sm px-6">
        <div className="w-16 h-16 bg-slate-200 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <SearchX className="w-8 h-8 text-slate-500" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Halaman tidak ditemukan</h1>
        <p className="text-slate-500 text-sm mb-6">Halaman yang Anda cari tidak ada atau telah dipindahkan.</p>
        <Link href="/dashboard" className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl">
          <Home className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
      </div>
    </div>
  );
}
