"use client";

import { useState } from "react";
import { UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Driver {
  id: string;
  user: { name: string };
}

interface Props {
  vehicleId: string;
  vehicleName: string;
  currentDriverId?: string | null;
  drivers: Driver[];
}

export function AssignDriverButton({ vehicleId, vehicleName, currentDriverId, drivers }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error }    = useToast();
  const router                = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd       = new FormData(e.currentTarget);
    const driverId = fd.get("driverId") as string;
    try {
      const res = await fetch(`/api/vehicles/${vehicleId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentDriverId: driverId || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Driver ditugaskan", `${vehicleName} berhasil diperbarui`);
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
        className="text-[10px] bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
        title="Tugaskan pengemudi"
      >
        <UserCheck className="w-2.5 h-2.5" /> Driver
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tugaskan Pengemudi"
        subtitle={vehicleName}
        icon={<UserCheck className="w-4 h-4 text-blue-600" />}
        iconBg="bg-blue-100"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="assign-driver-form" type="submit" loading={loading}>
              Simpan
            </Button>
          </>
        }
      >
        <form id="assign-driver-form" onSubmit={handleSubmit} className="space-y-4">
          <Select label="Pilih Pengemudi" name="driverId" defaultValue={currentDriverId ?? ""}>
            <option value="">— Tidak Ada —</option>
            {drivers.map(d => (
              <option key={d.id} value={d.id}>{d.user.name}</option>
            ))}
          </Select>
        </form>
      </Modal>
    </>
  );
}
