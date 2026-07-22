import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Sidebar } from "@/components/layout/sidebar";
import { ToastProvider } from "@/components/ui/toast";
import { getSidebarData } from "@/components/layout/sidebar-server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const sidebarData = await getSidebarData();

  return (
    <ToastProvider>
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <Sidebar data={sidebarData} />
        <main className="flex-1 overflow-y-auto min-w-0">{children}</main>
      </div>
    </ToastProvider>
  );
}
