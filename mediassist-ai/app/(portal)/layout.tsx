import { AppShell } from "@/components/AppShell";
import { PortalProvider } from "@/lib/portal-context";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalProvider>
      <AppShell>{children}</AppShell>
    </PortalProvider>
  );
}
