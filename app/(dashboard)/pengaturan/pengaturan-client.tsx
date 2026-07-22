"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { Building2, User, Bell, Shield, Server, Save, Phone, Mail, Globe, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "profil",   icon: Building2, label: "Profil RS"   },
  { key: "akun",     icon: User,      label: "Akun Saya"   },
  { key: "notif",    icon: Bell,      label: "Notifikasi"  },
  { key: "keamanan", icon: Shield,    label: "Keamanan"    },
  { key: "sistem",   icon: Server,    label: "Sistem"      },
];

function ProfilTab() {
  const [loading, setLoading] = useState(false);
  const { success } = useToast();
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    success("Profil disimpan", "Perubahan berhasil disimpan");
    setLoading(false);
  }
  return (
    <form onSubmit={save} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Nama Rumah Sakit" defaultValue="RS. BINA KASIH" name="name" />
        <Input label="Kode RS" defaultValue="RSBK-001" name="code" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Alamat" defaultValue="Jl. Tahi Bonar Simatupang No.148" name="address" leftIcon={<MapPin className="w-4 h-4" />} />
        <Input label="Kota" defaultValue="Medan" name="city" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Telepon" defaultValue="(0274) 123456" name="phone" leftIcon={<Phone className="w-4 h-4" />} />
        <Input label="Email" defaultValue="info@binakasih.co.id" type="email" name="email" leftIcon={<Mail className="w-4 h-4" />} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Website" defaultValue="https://rsbinakasih.co.id" name="website" leftIcon={<Globe className="w-4 h-4" />} />
        <Select label="Zona Waktu" name="timezone">
          <option value="Asia/Jakarta">WIB (UTC+7) — Jakarta</option>
          <option value="Asia/Makassar">WITA (UTC+8) — Makassar</option>
          <option value="Asia/Jayapura">WIT (UTC+9) — Jayapura</option>
        </Select>
      </div>
      <div className="flex justify-end pt-2">
        <Button type="submit" variant="primary" loading={loading}><Save className="w-4 h-4" /> Simpan Perubahan</Button>
      </div>
    </form>
  );
}

function AkunTab() {
  const [loading, setLoading] = useState(false);
  const { success } = useToast();
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    success("Akun diperbarui", "Perubahan berhasil disimpan");
    setLoading(false);
  }
  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex items-center gap-5 pb-5 border-b border-slate-100">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">A</div>
        <div>
          <p className="text-sm font-bold text-slate-900">Administrator</p>
          <p className="text-xs text-slate-500">admin@binakasih.co.id</p>
          <span className="inline-block mt-1.5 text-[10px] bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">Super Admin</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Nama" defaultValue="Administrator" name="name" />
        <Input label="Email" defaultValue="admin@binakasih.co.id" type="email" name="email" />
      </div>
      <Input label="No. HP" defaultValue="081234567890" name="phone" />
      <div className="pt-4 border-t border-slate-100">
        <p className="text-sm font-semibold text-slate-800 mb-3">Ganti Password</p>
        <div className="grid grid-cols-3 gap-4">
          <Input label="Password Lama" name="oldPassword" type="password" placeholder="••••••••" />
          <Input label="Password Baru" name="newPassword" type="password" placeholder="••••••••" />
          <Input label="Konfirmasi" name="confirmPassword" type="password" placeholder="••••••••" />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={loading}><Save className="w-4 h-4" /> Simpan</Button>
      </div>
    </form>
  );
}

function NotifTab() {
  const items = [
    { key: "bbm",   label: "Anomali BBM",       desc: "Notifikasi saat konsumsi BBM abnormal",       defaultChecked: true  },
    { key: "maint", label: "Jadwal Perawatan",   desc: "Pengingat servis & perawatan kendaraan",      defaultChecked: true  },
    { key: "doc",   label: "Dokumen Kadaluarsa", desc: "Alert STNK, KIR, pajak hampir expired",       defaultChecked: true  },
    { key: "geo",   label: "Geofence Alert",     desc: "Kendaraan keluar dari area yang ditentukan",  defaultChecked: true  },
    { key: "emg",   label: "Emergency Dispatch", desc: "Notifikasi darurat ambulans",                 defaultChecked: true  },
    { key: "gps",   label: "GPS Offline",        desc: "Kendaraan tidak mengirim data GPS",           defaultChecked: false },
  ];
  return (
    <div className="space-y-1">
      {items.map(({ key, label, desc, defaultChecked }) => (
        <div key={key} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
          <div>
            <p className="text-sm font-medium text-slate-900">{label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" defaultChecked={defaultChecked} className="sr-only peer" />
            <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
          </label>
        </div>
      ))}
    </div>
  );
}

function KeamananTab() {
  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-sm font-semibold text-amber-800 mb-1">🔐 Pengaturan Keamanan</p>
        <p className="text-xs text-amber-700">Pastikan password selalu diperbarui dan akses dibatasi sesuai role masing-masing pengguna.</p>
      </div>
      <Select label="Session Timeout">
        <option>8 jam</option><option>4 jam</option><option>1 jam</option><option>30 menit</option>
      </Select>
      <Select label="Level Akses Default untuk User Baru">
        <option value="DRIVER">Driver</option>
        <option value="ADMIN_KENDARAAN">Admin Kendaraan</option>
        <option value="KEPALA_OPERASIONAL">Kepala Operasional</option>
      </Select>
      <div className="flex items-center justify-between py-3 border-b border-slate-100">
        <div>
          <p className="text-sm font-medium text-slate-900">Two-Factor Authentication</p>
          <p className="text-xs text-slate-500 mt-0.5">Tambah lapisan keamanan dengan OTP</p>
        </div>
        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">Coming Soon</span>
      </div>
    </div>
  );
}

function SistemTab() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Versi Sistem" defaultValue="v2.0.0" disabled className="bg-slate-50" />
        <Input label="Environment" defaultValue="Production" disabled className="bg-slate-50" />
      </div>
      <Textarea label="Database URL" defaultValue="postgresql://fleetuser:***@localhost:5432/simbk_fleet" disabled className="bg-slate-50 font-mono text-xs" />
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <p className="text-xs font-semibold text-slate-700 mb-3">Status Sistem</p>
        {[
          { label: "Database", status: "Connected", ok: true },
          { label: "API Server", status: "Running", ok: true },
          { label: "Auth Service", status: "Active", ok: true },
          { label: "GPS Service", status: "Standby", ok: true },
        ].map(({ label, status, ok }) => (
          <div key={label} className="flex items-center justify-between text-sm">
            <span className="text-slate-600">{label}</span>
            <span className={`flex items-center gap-1.5 text-xs font-semibold ${ok ? "text-emerald-700" : "text-red-700"}`}>
              <span className={`w-2 h-2 rounded-full ${ok ? "bg-emerald-500" : "bg-red-500"}`} />
              {status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const tabComponents: Record<string, React.ReactNode> = {
  profil:   <ProfilTab />,
  akun:     <AkunTab />,
  notif:    <NotifTab />,
  keamanan: <KeamananTab />,
  sistem:   <SistemTab />,
};

export function PengaturanClient() {
  const [activeTab, setActiveTab] = useState("profil");
  const activeLabel = TABS.find(t => t.key === activeTab)?.label ?? "Pengaturan";

  return (
    <div className="p-6">
      <div className="grid grid-cols-[200px_1fr] gap-6">
        <Card>
          <div className="p-2">
            {TABS.map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left",
                  activeTab === key ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-4 h-4", activeTab === key ? "text-emerald-600" : "text-slate-400")} />
                {label}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{activeLabel}</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {tabComponents[activeTab]}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
