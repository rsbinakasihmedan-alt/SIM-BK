"use client";

import { useState } from "react";
import { Pencil, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Vehicle {
  id: string;
  name: string;
  code: string;
  plateNumber: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  fuelCapacity: number;
  currentKm: number;
  status: string;
  category: string;
}

export function EditVehicleButton({ vehicle }: { vehicle: Vehicle }) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error }    = useToast();
  const router                = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd   = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    try {
      const res = await fetch(`/api/vehicles/${vehicle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:         body.name,
          color:        body.color,
          status:       body.status,
          currentKm:    Number(body.currentKm),
          fuelCapacity: Number(body.fuelCapacity),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Kendaraan diperbarui", `${body.name} berhasil disimpan`);
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors flex-shrink-0"
        title="Edit kendaraan"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit Kendaraan"
        subtitle={`${vehicle.code} — ${vehicle.plateNumber}`}
        icon={<Car className="w-4 h-4 text-emerald-600" />}
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="edit-vehicle-form" type="submit" loading={loading}>
              Simpan
            </Button>
          </>
        }
      >
        <form id="edit-vehicle-form" onSubmit={handleSubmit} className="space-y-4">
          <Input label="Nama Kendaraan *" name="name" defaultValue={vehicle.name} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Warna" name="color" defaultValue={vehicle.color} />
            <Input label="Kapasitas BBM (L)" name="fuelCapacity" type="number" defaultValue={vehicle.fuelCapacity} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="KM Saat Ini" name="currentKm" type="number" defaultValue={vehicle.currentKm} />
            <Select label="Status" name="status" defaultValue={vehicle.status}>
              <option value="AKTIF">Aktif</option>
              <option value="STANDBY">Standby</option>
              <option value="BERJALAN">Berjalan</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="TIDAK_AKTIF">Tidak Aktif</option>
            </Select>
          </div>
        </form>
      </Modal>
    </>
  );
}
