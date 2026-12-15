import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/layout/role-shells";
import { DemoBanner } from "@/components/shared/ui";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  if (s.role !== "ADMIN") redirect("/dashboard"); // server-side role check (not just hidden links)
  return <><DemoBanner /><AdminShell userName={s.name}>{children}</AdminShell></>;
}
