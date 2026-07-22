"use client";

import { useState } from "react";
import { Plus, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Props {
  vehicles: { id: string; name: string; code: string }[];
  drivers: { id: string; user: { name: string } }[];
  /** Pre-select and lock the driver field when the logged-in user is a driver */
  defaultDriverId?: string;
}

export function AddTripButton({ vehicles, drivers, defaultDriverId }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();
  const isDriverMode = Boolean(defaultDriverId);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());

    // datetime-local produces "YYYY-MM-DDTHH:mm" — convert to full ISO string
    const rawTime = body.departureTime as string;
    const isoTime = rawTime.length === 16
      ? new Date(rawTime + ":00").toISOString()
      : new Date(rawTime).toISOString();

    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...body,
          departureTime: isoTime,
          startKm: Number(body.startKm),
          isEmergency: body.isEmergency === "true",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Trip dimulai", "Perjalanan berhasil direkam");
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-3.5 h-3.5" /> Input Trip
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Input Trip Baru"
        subtitle="Catat perjalanan kendaraan" icon={<Route className="w-4 h-4 text-emerald-600" />}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="add-trip-form" type="submit" loading={loading}>Mulai Trip</Button>
          </>
        }>
        <form id="add-trip-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Kendaraan *" name="vehicleId" required>
              <option value="">Pilih kendaraan</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.code})</option>)}
            </Select>
            {isDriverMode ? (
              <>
                {/* Hidden input — driver is pre-filled and cannot be changed */}
                <input type="hidden" name="driverId" value={defaultDriverId} />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium text-slate-700">Pengemudi</label>
                  <div className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 cursor-not-allowed">
                    {drivers[0]?.user.name ?? "—"}
                  </div>
                </div>
              </>
            ) : (
              <Select label="Pengemudi *" name="driverId" required>
                <option value="">Pilih pengemudi</option>
                {drivers.map(d => <option key={d.id} value={d.id}>{d.user.name}</option>)}
              </Select>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Asal *" name="origin" placeholder="RS. Bina Kasih" required />
            <Input label="Tujuan *" name="destination" placeholder="Tujuan perjalanan" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Keperluan *" name="purpose" required>
              <option value="OPERASIONAL">Operasional</option>
              <option value="ANTAR_PASIEN">Antar Pasien</option>
              <option value="JEMPUT_PASIEN">Jemput Pasien</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="KUNJUNGAN_DINAS">Kunjungan Dinas</option>
              <option value="ANTAR_JEMPUT_KARYAWAN">Antar Jemput Karyawan</option>
              <option value="LOGISTIK">Logistik</option>
              <option value="LAINNYA">Lainnya</option>
            </Select>
            <Input label="Waktu Berangkat *" name="departureTime" type="datetime-local"
              defaultValue={new Date().toISOString().slice(0, 16)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="KM Awal *" name="startKm" type="number" placeholder="15000" required />
            <Select label="Emergency?" name="isEmergency">
              <option value="false">Tidak</option>
              <option value="true">Ya — Emergency</option>
            </Select>
          </div>
        </form>
      </Modal>
    </>
  );
}
