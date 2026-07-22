"use client";

import { Bell, RefreshCw, ChevronDown, CalendarDays, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  notifCount?: number;
  user?: {
    name: string;
    role: string;
  } | null;
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0] ?? "").join("").toUpperCase().slice(0, 2);
}

export function Topbar({ title, subtitle, actions, notifCount = 0, user }: TopbarProps) {
  const router = useRouter();
  const { success } = useToast();
  const [spinning, setSpinning] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  function handleRefresh() {
    setSpinning(true);
    router.refresh();
    setTimeout(() => setSpinning(false), 800);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    success("Logout berhasil", "Sampai jumpa kembali");
    router.push("/login");
    router.refresh();
  }

  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(today.getDate() - 6);

  const userInitials = user ? initials(user.name) : "?";

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left */}
      <div>
        <h1 className="text-base font-bold text-slate-900 leading-none">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Date range */}
        <div className="hidden md:flex items-center gap-1.5 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-600 bg-white cursor-pointer hover:bg-slate-50 select-none">
          <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatDate(weekAgo, "d MMM")} — {formatDate(today, "d MMM yyyy")}</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </div>

        {/* Custom actions */}
        {actions}

        {/* Refresh */}
        <button
          onClick={handleRefresh}
          className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
          title="Refresh data"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", spinning && "animate-spin")} />
        </button>

        {/* Notif */}
        <Link
          href="/notifikasi"
          className="relative w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
        >
          <Bell className="w-3.5 h-3.5" />
          {notifCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white">
              {notifCount > 9 ? "9+" : notifCount}
            </span>
          )}
        </Link>

        {/* Avatar + user menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu((p) => !p)}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer border-2 border-white shadow-sm hover:shadow-md transition-shadow"
            title={user?.name}
          >
            {userInitials}
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-10 z-50 bg-white border border-slate-200 rounded-2xl shadow-xl w-56 py-2 overflow-hidden">
                {user && (
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{user.role}</p>
                  </div>
                )}
                <Link
                  href="/pengaturan"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  onClick={() => setShowUserMenu(false)}
                >
                  Pengaturan Akun
                </Link>
                <button
                  onClick={() => { setShowUserMenu(false); handleLogout(); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
