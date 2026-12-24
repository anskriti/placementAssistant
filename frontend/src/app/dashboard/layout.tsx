
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DashboardAuthGuard } from "@/components/layout/DashboardAuthGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardAuthGuard>
      <DashboardShell>{children}</DashboardShell>
    </DashboardAuthGuard>
  );
}
