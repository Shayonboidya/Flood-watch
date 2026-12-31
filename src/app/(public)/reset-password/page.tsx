import { ResetPasswordForm } from "@/components/shared/reset-password-form";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  return <ResetPasswordForm initialEmail={params.email?.trim() ?? ""} />;
}
