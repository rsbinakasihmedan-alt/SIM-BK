"use client";
import { useState } from "react";
import { Plus, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

export function AddDriverButton() {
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
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Pengemudi ditambahkan", `${body.name} berhasil didaftarkan`);
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <Button variant="primary" size="sm" onClick={() => setOpen(true)}>
        <Plus className="w-3.5 h-3.5" /> Tambah Pengemudi
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Pengemudi"
        subtitle="Daftarkan pengemudi baru" icon={<UserCheck className="w-4 h-4 text-blue-600" />}
        iconBg="bg-blue-100" size="lg"
        footer={<><Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
          <Button variant="primary" size="sm" form="driver-form" type="submit" loading={loading}>Simpan</Button></>}>
        <form id="driver-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Nama Lengkap *" name="name" placeholder="Budi Santoso" required />
            <Input label="Email *" name="email" type="email" placeholder="budi@binakasih.co.id" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Password *" name="password" type="password" placeholder="Min 8 karakter" required />
            <Input label="No. HP" name="phone" placeholder="08123456789" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="NIK *" name="nik" placeholder="3404XXXXXXXXXX01" required />
            <Input label="No. SIM *" name="simNumber" placeholder="7700XXXXXX" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select label="Tipe SIM *" name="simType" required>
              <option value="A">SIM A</option>
              <option value="B1">SIM B1</option>
              <option value="B2">SIM B2</option>
            </Select>
            <Input label="Berlaku SIM s/d *" name="simExpiry" type="date" required />
          </div>
        </form>
      </Modal>
    </>
  );
}
