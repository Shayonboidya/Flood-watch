"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const OTP_LENGTH = 6;
const RESEND_DELAY = 60;

export function OTPForm({ email }: { email: string }) {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [err, setErr] = useState("");
  const [resentMsg, setResentMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_DELAY);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (value: string, index: number) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const updated = [...otp];
    updated[index] = digit;

    setOtp(updated);
    setErr("");

    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    const updated = Array(OTP_LENGTH).fill("");

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setErr("");

    inputRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();

    const code = otp.join("");

    if (code.length !== OTP_LENGTH) {
      setErr("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    setErr("");
    setResentMsg("");

    try {
      const { error } = await authClient.emailOtp.verifyEmail({
        email,
        otp: code,
      });

      if (error) {
        setErr(error.message || "Invalid OTP. Please try again.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setErr("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (countdown > 0 || resending) return;

    setResending(true);
    setErr("");
    setResentMsg("");

    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });

      if (error) {
        setErr(error.message || "Failed to resend OTP.");
        return;
      }

      setOtp(Array(OTP_LENGTH).fill(""));
      setResentMsg("A new verification code has been sent to your email.");
      setCountdown(RESEND_DELAY);
      inputRefs.current[0]?.focus();
    } catch {
      setErr("Unable to resend OTP. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-sm rounded-2xl border border-line bg-card p-6 shadow-xl">

      <div className="mb-6 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold">Verify your email</h1>

        <p className="mt-2 text-sm text-muted">
          We&apos;ve sent a 6-digit verification code to
        </p>

        <p className="mt-1 break-all text-sm font-semibold text-foreground">
          {email}
        </p>
      </div>

      <form onSubmit={verify} className="space-y-5">

        <div>
          <label className="mb-3 block text-sm font-medium">
            Verification code
          </label>

          <div className="flex justify-between gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                aria-label={`OTP digit ${index + 1}`}
                className="h-12 w-10 rounded-lg border border-line bg-bg text-center text-xl font-bold outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 sm:h-14 sm:w-12"
              />
            ))}
          </div>
        </div>

        {resentMsg && (
          <p role="status" className="rounded-lg bg-ok/10 p-3 text-center text-sm text-ok">
            {resentMsg}
          </p>
        )}

        {err && (
          <p role="alert" className="rounded-lg bg-danger/10 p-3 text-center text-sm text-danger">
            {err}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || otp.join("").length !== OTP_LENGTH}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Verifying...
            </>
          ) : (
            "Verify Email"
          )}
        </button>

      </form>

      <div className="mt-6 text-center text-sm">
        <p className="text-muted">Didn&apos;t receive the code?</p>

        <button
          type="button"
          onClick={resendOTP}
          disabled={countdown > 0 || resending}
          className="mt-2 font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
        >
          {resending
            ? "Sending..."
            : countdown > 0
              ? `Resend code in ${countdown}s`
              : "Resend OTP"}
        </button>
      </div>

    </div>
  );
}
