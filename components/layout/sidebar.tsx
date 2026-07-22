"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Car, Route, Fuel, BarChart3,
  Wrench, UserCheck, Bell, Settings, LogOut,
  Plus, Ambulance, Bus, Truck, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import type { SidebarData } from "./sidebar-server";

type NavItem = {
  href: string;
  icon: React.ElementType;
  label: string;
  badgeKey?: "notif";
  roles?: string[]; // undefined = accessible by all roles
};

const navItems: NavItem[] = [
  { href: "/dashboard",  icon: LayoutDashboard, label: "Dashboard" },
  { href: "/trip",       icon: Route,           label: "Trip & Tracking" },
  { href: "/kendaraan",  icon: Car,             label: "Kendaraan",         roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
  { href: "/bbm",        icon: Fuel,            label: "Konsumsi BBM",      roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
  { href: "/laporan",    icon: BarChart3,        label: "Evaluasi & Laporan", roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
  { href: "/perawatan",  icon: Wrench,           label: "Perawatan",          roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
  { href: "/pengemudi",  icon: UserCheck,        label: "Pengemudi",          roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
  { href: "/notifikasi", icon: Bell,             label: "Notifikasi",         badgeKey: "notif" },
  { href: "/pengaturan", icon: Settings,         label: "Pengaturan",         roles: ["SUPER_ADMIN", "ADMIN_KENDARAAN", "KEPALA_OPERASIONAL", "DIREKSI"] },
];

const roleLabel: Record<string, string> = {
  SUPER_ADMIN:          "Super Admin",
  KEPALA_OPERASIONAL:   "Kepala Operasional",
  ADMIN_KENDARAAN:      "Admin Kendaraan",
  DRIVER:               "Driver",
  DIREKSI:              "Direksi",
};

function initials(name: string) {
  return name.split(" ").map((w) => w[0] ?? "").join("").toUpperCase().slice(0, 2);
}

interface SidebarProps {
  data: SidebarData;
}

export function Sidebar({ data }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { success } = useToast();

  const role = data.user?.role ?? "";
  const isDriver = role === "DRIVER";

  // Filter nav items based on role
  const visibleNavItems = navItems.filter((item) => {
    if (!item.roles) return true; // no restriction = everyone sees it
    return item.roles.includes(role);
  });

  const vehicleTypes = [
    { icon: Ambulance, label: "Ambulans",   count: data.vehicleCounts.AMBULANS,          color: "text-red-500",     bg: "bg-red-50"     },
    { icon: Bus,       label: "Bus",        count: data.vehicleCounts.BUS,               color: "text-blue-500",    bg: "bg-blue-50"    },
    { icon: Car,       label: "Mobil Ops",  count: data.vehicleCounts.MOBIL_OPERASIONAL,  color: "text-emerald-600", bg: "bg-emerald-50" },
    { icon: Truck,     label: "Logistik",   count: data.vehicleCounts.KENDARAAN_LOGISTIK, color: "text-amber-600",   bg: "bg-amber-50"   },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    success("Logout berhasil", "Sampai jumpa kembali");
    router.push("/login");
    router.refresh();
  }

  const user = data.user;
  const userInitials = user ? initials(user.name) : "?";

  return (
    <aside className="w-[240px] flex-shrink-0 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-200">
            <Plus className="w-4 h-4 text-white" strokeWidth={3} />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 leading-tight tracking-wide">RS. BINA KASIH</div>
            <div className="text-[10px] text-slate-400 leading-tight">Fleet Management</div>
          </div>
        </div>
      </div>

      {/* Driver role badge */}
      {isDriver && (
        <div className="mx-3 mt-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
          <p className="text-[11px] font-semibold text-emerald-700 leading-tight">Mode Driver Aktif</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <div className="space-y-0.5">
          {visibleNavItems.map(({ href, icon: Icon, label, badgeKey }) => {
            const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
            const badgeCount = badgeKey === "notif" ? data.notifCount : 0;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all group",
                  active
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-4 h-4 flex-shrink-0", active ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600")} />
                <span className="flex-1 truncate">{label}</span>
                {badgeCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {badgeCount > 99 ? "99+" : badgeCount}
                  </span>
                )}
                {active && <ChevronRight className="w-3 h-3 text-emerald-500 flex-shrink-0" />}
              </Link>
            );
          })}
        </div>

        {/* Fleet summary — only for non-drivers */}
        {!isDriver && (
          <div className="mt-4 px-1">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">Armada</p>
            <div className="space-y-1">
              {vehicleTypes.map(({ icon: Icon, label, count, color, bg }) => (
                <div key={label} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
                  <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0", bg)}>
                    <Icon className={cn("w-3.5 h-3.5", color)} />
                  </div>
                  <span className="flex-1 text-xs text-slate-600 truncate">{label}</span>
                  <span className="text-xs font-semibold text-slate-700">{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-slate-50 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {userInitials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">{user?.name ?? "—"}</p>
            <p className="text-[10px] text-slate-400 truncate">{roleLabel[user?.role ?? ""] ?? user?.role ?? "—"}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Logout"
            className="w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 flex-shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
