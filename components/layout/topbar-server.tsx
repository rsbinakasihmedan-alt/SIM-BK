import { Topbar } from "./topbar";
import { getSidebarData } from "./sidebar-server";

interface TopbarServerProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

/**
 * Server-side wrapper that injects live notif count + user into Topbar.
 * Use this in page.tsx server components instead of <Topbar /> directly.
 */
export async function TopbarServer({ title, subtitle, actions }: TopbarServerProps) {
  const data = await getSidebarData();
  return (
    <Topbar
      title={title}
      subtitle={subtitle}
      actions={actions}
      notifCount={data.notifCount}
      user={data.user}
    />
  );
}
