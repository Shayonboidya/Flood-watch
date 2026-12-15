import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { UserShell } from "@/components/layout/role-shells";
import { DemoBanner } from "@/components/shared/ui";
export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  if (!s) redirect("/login");
  return <><DemoBanner /><UserShell userName={s.name}>{children}</UserShell></>;
}
