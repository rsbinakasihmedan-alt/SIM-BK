"use client";

import { useState } from "react";
import { Plus, Fuel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Props {
  vehicles: { id: string; name: string; code: string }[];
  drivers: { id: string; user: { name: string } }[];
}

export function AddFuelButton({ vehicles, drivers }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error } = useToast();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/api/fuel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...body,
          liters: Number(body.liters),
          pricePerLiter: Number(body.pricePerLiter),
          odometer: Number(body.odometer),
          date: new Date(body.date as string).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("BBM dicatat", "Data pengisian berhasil disimpan");
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-3.5 h-3.5" /> Input BBM
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Input Pengisian BBM"
        subtitle="Catat data pengisian bahan bakar" icon={<Fuel className="w-4 h-4 text-amber-600" />}
        iconBg="bg-amber-100" size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="add-fuel-form" type="submit" loading={loading}>Simpan</Button>
          </>
        }>
        <form id="add-fuel-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Kendaraan *" name="vehicleId" required>
              <option value="">Pilih kendaraan</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </Select>
            <Select label="Pengemudi *" name="driverId" required>
              <option value="">Pilih pengemudi</option>
              {drivers.map(d => <option key={d.id} value={d.id}>{d.user.name}</option>)}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tanggal & Waktu *" name="date" type="datetime-local"
              defaultValue={new Date().toISOString().slice(0, 16)} required />
            <Input label="SPBU / Lokasi *" name="spbu" placeholder="SPBU Pertamina Jl. Kaliurang" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Jenis BBM *" name="fuelType" required>
              <option value="Pertalite">Pertalite (RON 90)</option>
              <option value="Pertamax">Pertamax (RON 92)</option>
              <option value="Pertamax Turbo">Pertamax Turbo (RON 98)</option>
              <option value="Dexlite">Dexlite (CN 51)</option>
              <option value="Pertamina Dex">Pertamina Dex (CN 53)</option>
              <option value="Solar">Solar / Bio Solar</option>
              <option value="Pertamax Racing">Pertamax Racing (RON 100)</option>
            </Select>
            <Input label="Volume (Liter) *" name="liters" type="number" step="0.1" placeholder="40" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Harga per Liter (Rp) *" name="pricePerLiter" type="number" placeholder="10000" required />
            <Input label="Odometer saat isi (km) *" name="odometer" type="number" placeholder="15200" required />
          </div>
        </form>
      </Modal>
    </>
  );
}
