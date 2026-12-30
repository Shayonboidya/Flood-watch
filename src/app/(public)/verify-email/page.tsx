import { OTPForm } from "@/components/shared/otp-form";
import { Suspense } from "react";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const params = await searchParams;
  const email = params.email || "";
  return (
    <Suspense>
      {email ? (
        <OTPForm email={email} />
      ) : (
        <div className="mx-auto mt-16 w-full max-w-sm rounded-2xl border border-line bg-card p-6">
          <h1 className="text-xl font-semibold">Verify Email</h1>
          <p className="mt-2 text-sm text-muted">
            Missing email address. Please restart the verification process.
          </p>
        </div>
      )}
    </Suspense>
  );
}
