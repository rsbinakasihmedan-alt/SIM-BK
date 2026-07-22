"use client";
import { useState } from "react";
import { Plus, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

export function AddMaintenanceButton({ vehicles }: { vehicles: { id: string; name: string; code: string }[] }) {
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
      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, cost: body.cost ? Number(body.cost) : undefined, scheduledKm: body.scheduledKm ? Number(body.scheduledKm) : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Jadwal ditambahkan", "Perawatan berhasil dijadwalkan");
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}><Plus className="w-3.5 h-3.5" /> Jadwal Perawatan</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Jadwal Perawatan" icon={<Wrench className="w-4 h-4 text-cyan-600" />}
        iconBg="bg-cyan-100"
        footer={<><Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button><Button variant="primary" size="sm" form="maint-form" type="submit" loading={loading}>Simpan</Button></>}>
        <form id="maint-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Select label="Kendaraan *" name="vehicleId" required>
              <option value="">Pilih kendaraan</option>
              {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </Select>
            <Select label="Jenis Perawatan *" name="type" required>
              <option value="SERVIS_RUTIN">Servis Rutin</option><option value="GANTI_OLI">Ganti Oli</option>
              <option value="GANTI_BAN">Ganti Ban</option><option value="GANTI_FILTER">Ganti Filter</option>
              <option value="SERVICE_AC">Service AC</option><option value="TUNE_UP">Tune Up</option>
              <option value="BODY_REPAIR">Body Repair</option><option value="LAINNYA">Lainnya</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Tanggal Jadwal *" name="scheduledDate" type="date" required />
            <Input label="KM Jadwal" name="scheduledKm" type="number" placeholder="25000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Bengkel" name="workshop" placeholder="Bengkel Resmi Toyota" />
            <Input label="Estimasi Biaya (Rp)" name="cost" type="number" placeholder="500000" />
          </div>
        </form>
      </Modal>
    </>
  );
}
