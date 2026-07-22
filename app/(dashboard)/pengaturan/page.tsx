import { TopbarServer } from "@/components/layout/topbar-server";
import { PengaturanClient } from "./pengaturan-client";

export default function PengaturanPage() {
  return (
    <div>
      <TopbarServer title="Pengaturan" subtitle="Konfigurasi sistem Fleet Management" />
      <PengaturanClient />
    </div>
  );
}
