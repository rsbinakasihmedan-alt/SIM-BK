"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Props {
  id: string;
  vehicleName: string;
  type: string;
}

export function CompleteMaintenanceButton({ id, vehicleName, type }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error }    = useToast();
  const router                = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch(`/api/maintenance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status:        "COMPLETED",
          completedDate: fd.get("completedDate") || new Date().toISOString().slice(0, 10),
          completedKm:   fd.get("completedKm")   ? Number(fd.get("completedKm"))   : undefined,
          cost:          fd.get("cost")           ? Number(fd.get("cost"))           : undefined,
          workshop:      fd.get("workshop")       || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Perawatan selesai", `${vehicleName} berhasil ditandai selesai`);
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
        className="text-[10px] bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-semibold px-2 py-1 rounded-full flex items-center gap-1 transition-colors flex-shrink-0"
      >
        <CheckCircle2 className="w-2.5 h-2.5" /> Selesai
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Tandai Selesai"
        subtitle={`${type} — ${vehicleName}`}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        iconBg="bg-emerald-100"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="complete-maint-form" type="submit" loading={loading}>
              Konfirmasi Selesai
            </Button>
          </>
        }
      >
        <form id="complete-maint-form" onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Tanggal Selesai *"
            name="completedDate"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input label="KM Saat Selesai" name="completedKm" type="number" placeholder="25000" />
            <Input label="Biaya Aktual (Rp)" name="cost" type="number" placeholder="500000" />
          </div>
          <Input label="Bengkel" name="workshop" placeholder="Bengkel Resmi" />
        </form>
      </Modal>
    </>
  );
}
