"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function OTPForm({ email }: { email: string }) {
  const [otp, setOtp] = useState("");
  const [err, setErr] = useState("");
  const r = useRouter();

  const verify = async () => {
    try {
      await authClient.emailOtp.verifyEmail({
        email,
        otp,
      });
      r.push("/dashboard");
    } catch {
      setErr("Invalid OTP. Please try again.");
    }
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6">
      <h1 className="text-xl font-semibold">Verify Email</h1>
      <input
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        placeholder="Enter OTP"
        className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
      />
      <button
        onClick={verify}
        className="w-full rounded-lg bg-primary py-2 font-medium text-bg hover:opacity-90"
      >
        Verify
      </button>
      {err && <p className="text-sm text-danger">{err}</p>}
    </div>
  );
}
