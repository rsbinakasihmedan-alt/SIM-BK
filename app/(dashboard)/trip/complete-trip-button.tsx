"use client";

import { useState } from "react";
import { CheckCircle2, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

interface Props {
  tripId: string;
  startKm: number;
  vehicleName: string;
}

export function CompleteTripButton({ tripId, startKm, vehicleName }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { success, error }    = useToast();
  const router                = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const fd   = new FormData(e.currentTarget);
    const endKm = Number(fd.get("endKm"));
    if (endKm < startKm) {
      error("KM akhir tidak valid", "KM akhir harus lebih besar dari KM awal");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/trips/${tripId}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endKm,
          fuelConsumed: fd.get("fuelConsumed") ? Number(fd.get("fuelConsumed")) : undefined,
          notes: fd.get("notes") || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      success("Trip selesai", `${vehicleName} berhasil diselesaikan`);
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
        className="text-[10px] bg-emerald-100 hover:bg-emerald-200 text-emerald-700 font-semibold px-2 py-1 rounded-full flex items-center gap-1 transition-colors"
      >
        <Flag className="w-2.5 h-2.5" /> Selesaikan
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Selesaikan Trip"
        subtitle={`Menyelesaikan perjalanan ${vehicleName}`}
        icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        iconBg="bg-emerald-100"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            <Button variant="primary" size="sm" form="complete-trip-form" type="submit" loading={loading}>
              Selesaikan Trip
            </Button>
          </>
        }
      >
        <form id="complete-trip-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600">
            KM Awal: <strong className="text-slate-900">{startKm.toLocaleString("id-ID")} km</strong>
          </div>
          <Input
            label="KM Akhir *"
            name="endKm"
            type="number"
            placeholder={String(startKm + 50)}
            min={startKm}
            required
          />
          <Input
            label="BBM Terpakai (Liter)"
            name="fuelConsumed"
            type="number"
            step="0.1"
            placeholder="Opsional"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-700">Catatan</label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Catatan perjalanan (opsional)"
              className="w-full rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none"
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
