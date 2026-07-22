"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Car,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Activity,
  Fuel,
  MapPin,
  Bell,
  Shield,
} from "lucide-react";

const FEATURES = [
  { icon: Activity, label: "Realtime Tracking",  desc: "GPS live kendaraan"       },
  { icon: Fuel,     label: "Monitor BBM",        desc: "Deteksi anomali otomatis" },
  { icon: MapPin,   label: "Geofencing",         desc: "Alert keluar area"        },
  { icon: Bell,     label: "Emergency Mode",     desc: "Dispatch ambulans cepat"  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login gagal");
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex lg:w-[480px] xl:w-[560px] flex-col bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 relative overflow-hidden select-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.03] rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col h-full p-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/15 backdrop-blur rounded-xl flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm leading-none tracking-wide">RS. BINA KASIH</div>
              <div className="text-emerald-300 text-xs mt-0.5">Melayani dengan Kasih</div>
            </div>
          </div>

          {/* Center */}
          <div className="flex-1 flex flex-col justify-center py-12">
            <span className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-semibold bg-white/10 px-3 py-1 rounded-full w-fit mb-4">
              <Shield className="w-3 h-3" /> Sistem Manajemen Armada
            </span>
            <h1 className="text-white text-4xl font-bold leading-tight mb-4">
              Fleet Management<br />
              <span className="text-emerald-300">System</span>
            </h1>
            <p className="text-emerald-200 text-sm leading-relaxed mb-10 max-w-xs">
              Monitoring armada kendaraan rumah sakit secara realtime — tracking, BBM, ambulans emergency, dan laporan terintegrasi.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {FEATURES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4 hover:bg-white/15 transition-colors">
                  <Icon className="w-5 h-5 text-emerald-300 mb-2" />
                  <div className="text-white text-sm font-semibold">{label}</div>
                  <div className="text-emerald-200/80 text-xs mt-0.5">{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <p className="text-emerald-300/50 text-xs">
            © {new Date().getFullYear()} RS. Bina Kasih — Fleet Management System v2.0
          </p>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-emerald-600 rounded-xl flex items-center justify-center shadow-md shadow-emerald-200">
              <Car className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 tracking-wide">RS. BINA KASIH</div>
              <div className="text-xs text-slate-500">Fleet Management System</div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Selamat datang</h2>
          <p className="text-slate-500 text-sm mb-8">
            Masuk ke sistem manajemen armada RS. Bina Kasih
          </p>

          {/* Error alert */}
          {error && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 placeholder:text-slate-400 transition-colors"
                placeholder="email@binakasih.co.id"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 placeholder:text-slate-400 transition-colors"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 mt-2 transition-colors shadow-sm shadow-emerald-200"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Memproses..." : "Masuk ke Dashboard"}
            </button>
          </form>

          {/* Footer */}
          <p className="text-xs text-slate-400 text-center mt-10">
            © {new Date().getFullYear()} RS. Bina Kasih — Fleet Management System
          </p>
        </div>
      </div>
    </div>
  );

  
}
