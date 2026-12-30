import { OTPForm } from "@/components/shared/otp-form";
import { Suspense } from "react";

export default function VerifyEmailPage({ searchParams }: { searchParams: { email?: string } }) {
  const email = searchParams.email || "";
  return (
    <Suspense>
      <OTPForm email={email} />
    </Suspense>
  );
}
