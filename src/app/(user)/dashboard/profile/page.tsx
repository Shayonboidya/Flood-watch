import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getSession } from "@/lib/auth/session";
import { ProfileForm } from "@/components/shared/profile-form";
import { NotificationPreferencesCard } from "@/components/shared/notification-preferences-card";
import { ChangePasswordCard } from "@/components/shared/change-password-card";

export default async function ProfilePage() {
  const s = await getSession();
  if (!s) redirect("/login");

  let hasPasswordAccount = true;
  try {
    const accounts = await auth.api.listUserAccounts({
      headers: await headers(),
    });
    hasPasswordAccount = accounts.some((a) => a.providerId === "credential");
  } catch {
    // Fall back to true; ChangePasswordCard handles CREDENTIAL_ACCOUNT_NOT_FOUND safely.
  }

  const memberSince = s.createdAt
    ? new Date(s.createdAt).toLocaleDateString()
    : "—";

  return (
    <div className="space-y-6">
      <ProfileForm
        initialName={s.name}
        email={s.email}
        role={s.role}
        emailVerified={Boolean(s.emailVerified)}
        memberSince={memberSince}
        initialImage={s.image ?? ""}
        initialDistrict={s.district ?? ""}
        initialUpazila={s.upazila ?? ""}
      />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ChangePasswordCard hasPasswordAccount={hasPasswordAccount} />
        <NotificationPreferencesCard />
      </div>
    </div>
  );
}
