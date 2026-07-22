"use client";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function MarkReadButton() {
  const [loading, setLoading] = useState(false);
  const { success } = useToast();
  const router = useRouter();

  async function handleMarkAll() {
    setLoading(true);
    await fetch("/api/notifications/mark-read", { method: "POST" });
    success("Semua notifikasi ditandai dibaca");
    router.refresh();
    setLoading(false);
  }

  return (
    <Button variant="outline" size="sm" onClick={handleMarkAll} loading={loading}>
      <CheckCircle2 className="w-3.5 h-3.5" /> Tandai Semua Dibaca
    </Button>
  );
}
