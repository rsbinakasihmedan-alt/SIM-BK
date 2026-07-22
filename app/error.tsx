"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-sm px-6">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Terjadi Kesalahan</h1>
        <p className="text-slate-500 text-sm mb-6">{error.message || "Terjadi kesalahan yang tidak terduga."}</p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={reset} className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl">
            <RefreshCw className="w-4 h-4" /> Coba Lagi
          </button>
          <Link href="/dashboard" className="text-sm text-slate-600 hover:text-slate-900 border border-slate-200 rounded-xl px-4 py-2.5">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
