"use client";
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface Props { reportKey: string; format: "pdf" | "excel"; label: string; }

export function ReportDownloadButton({ reportKey, format, label }: Props) {
  const [loading, setLoading] = useState(false);
  const { success } = useToast();

  async function handleDownload() {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate
    success(`Laporan ${label} siap`, `Laporan ${reportKey} berhasil digenerate`);
    setLoading(false);
  }

  return (
    <Button variant="secondary" size="sm" loading={loading} onClick={handleDownload}
      className="flex-1 gap-1.5">
      {format === "pdf" ? <FileText className="w-3.5 h-3.5 text-red-500" /> : <Download className="w-3.5 h-3.5 text-emerald-600" />}
      {label}
    </Button>
  );
}
