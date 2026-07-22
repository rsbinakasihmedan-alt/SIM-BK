"use client";

import { useState } from "react";
import { Pencil, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input, Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Driver {
  id: string;
  userId: string;
  simNumber: string;
  simType: string;
  simExpiry: Date;
  status: string;
  user: { name: string; email: string; phone?: string | null };
}

export function EditDriverButton({ driver }: { driver: Driver }) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error }    = useToast();
  const router                = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      // Update driver record
      const res = await fetch(`/api/drivers/${driver.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone:     fd.get("phone")     || undefined,
          simNumber: fd.get("simNumber") || undefined,
          simType:   fd.get("simType")   || undefined,
          simExpiry: fd.get("simExpiry") || undefined,
          status:    fd.get("status")    || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Pengemudi diperbarui", `${driver.user.name} berhasil disimpan`);
      setOpen(false);
      router.refresh();
    } catch (err: unknown) {
      error("Gagal", err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally { setLoading(false); }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
        title="Edit pengemudi"
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit Pengemudi"
        subtitle={driver.user.name}
        icon={<UserCheck className="w-4 h-4 text-blue-600" />}
        iconBg="bg-blue-100"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="edit-driver-form" type="submit" loading={loading}>
              Simpan
            </Button>
          </>
        }
      >
        <form id="edit-driver-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-slate-50 rounded-xl p-3 text-sm">
            <p className="font-semibold text-slate-900">{driver.user.name}</p>
            <p className="text-slate-500 text-xs mt-0.5">{driver.user.email}</p>
          </div>
          <Input
            label="No. HP"
            name="phone"
            defaultValue={driver.user.phone ?? ""}
            placeholder="08123456789"
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="No. SIM"
              name="simNumber"
              defaultValue={driver.simNumber}
            />
            <Select label="Tipe SIM" name="simType" defaultValue={driver.simType}>
              <option value="A">SIM A</option>
              <option value="B1">SIM B1</option>
              <option value="B2">SIM B2</option>
            </Select>
          </div>
          <Input
            label="Berlaku SIM s/d"
            name="simExpiry"
            type="date"
            defaultValue={new Date(driver.simExpiry).toISOString().slice(0, 10)}
          />
          <Select label="Status" name="status" defaultValue={driver.status}>
            <option value="ACTIVE">Aktif</option>
            <option value="ON_LEAVE">Cuti</option>
            <option value="INACTIVE">Tidak Aktif</option>
          </Select>
        </form>
      </Modal>
    </>
  );
}
