"use client";

import { useState } from "react";
import { Plus, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

export function AddVehicleButton() {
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
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...body,
          year: Number(body.year),
          fuelCapacity: Number(body.fuelCapacity),
          currentKm: Number(body.currentKm) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Kendaraan ditambahkan", `${body.name} berhasil didaftarkan`);
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-3.5 h-3.5" /> Tambah Kendaraan
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tambah Kendaraan"
        subtitle="Daftarkan kendaraan baru ke armada"
        icon={<Car className="w-4 h-4 text-emerald-600" />}
        size="lg"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="add-vehicle-form" type="submit" loading={loading}>
              Simpan Kendaraan
            </Button>
          </>
        }
      >
        <form id="add-vehicle-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Kode Kendaraan *" name="code" placeholder="AMB-01" required />
            <Input label="Nama Kendaraan *" name="name" placeholder="Ambulans BK 01" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Kategori *" name="category" required>
              <option value="">Pilih kategori</option>
              <option value="AMBULANS">Ambulans</option>
              <option value="BUS">Bus</option>
              <option value="MOBIL_OPERASIONAL">Mobil Operasional</option>
              <option value="MOBIL_DIREKSI">Mobil Direksi</option>
              <option value="KENDARAAN_LOGISTIK">Kendaraan Logistik</option>
              <option value="KENDARAAN_MAINTENANCE">Kendaraan Maintenance</option>
            </Select>
            <Input label="Nomor Polisi *" name="plateNumber" placeholder="AB 1234 CD" required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Merk *" name="brand" placeholder="Toyota" required />
            <Input label="Model *" name="model" placeholder="HiAce" required />
            <Input label="Tahun *" name="year" type="number" placeholder="2022" required />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Warna" name="color" placeholder="Putih" />
            <Input label="Kapasitas BBM (L) *" name="fuelCapacity" type="number" placeholder="65" required />
            <Input label="KM Awal" name="currentKm" type="number" placeholder="0" />
          </div>
          <Select label="Status Awal" name="status">
            <option value="AKTIF">Aktif</option>
            <option value="STANDBY">Standby</option>
          </Select>
        </form>
      </Modal>
    </>
  );
}
