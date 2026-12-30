import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { ProfileForm } from "@/components/shared/profile-form";
import { User } from "lucide-react";

export default async function ProfilePage() {
  const s = await getSession();
  if (!s) redirect("/login");
  const memberSince = s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—";
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-line bg-bg">
            {s.image ? <img src={s.image} alt={s.name} className="h-full w-full object-cover" /> : <User className="size-8 text-muted" />}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">{s.name}</h2>
            <p className="text-sm text-muted">{s.email}</p>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{s.role}</span>
              <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${s.emailVerified ? "border-success/30 bg-success/10 text-success" : "border-warn/30 bg-warn/10 text-warn"}`}>
                {s.emailVerified ? "Verified" : "Unverified"}
              </span>
            </div>
            <p className="text-xs text-muted">Member since: {memberSince}</p>
          </div>
        </div>
      </div>
      <ProfileForm initialName={s.name} initialImage={s.image ?? ""} initialDistrict={s.district ?? ""} initialUpazila={s.upazila ?? ""} />
    </div>
  );
}
