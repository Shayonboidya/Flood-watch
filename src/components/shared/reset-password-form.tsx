"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, KeyRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const RESEND_DELAY = 60;

const schema = z
  .object({
    email: z.string().trim().email("Enter a valid email"),
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit numeric code"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .max(128, "At most 128 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

type ResetFormValues = z.infer<typeof schema>;

const input =
  "w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-fg outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-60";
const label = "mb-1 block text-sm font-medium text-muted";

export function ResetPasswordForm({ initialEmail }: { initialEmail: string }) {
  const r = useRouter();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(initialEmail ? RESEND_DELAY : 0);
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: initialEmail,
      otp: "",
      password: "",
      confirm: "",
    },
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const submit = async (v: ResetFormValues) => {
    setErr("");
    setMsg("");
    setResendMsg("");

    try {
      const { error } = await authClient.emailOtp.resetPassword({
        email: v.email,
        otp: v.otp,
        password: v.password,
      });

      if (error) {
        setErr(
          error.message ||
            "Invalid or expired code. Please check the code and try again."
        );
        return;
      }

      setDone(true);
      setMsg("Password reset successful. Redirecting to login…");
      reset({ email: v.email, otp: "", password: "", confirm: "" });
      setTimeout(() => r.push("/login"), 1500);
    } catch {
      setErr("Unable to reset password. Please try again.");
    }
  };

  const resendCode = async () => {
    if (countdown > 0 || resending) return;
    setErr("");
    setResendMsg("");

    const email = getValues("email").trim();
    if (!z.string().email().safeParse(email).success) {
      setErr("Enter a valid email address before requesting a new code.");
      return;
    }

    setResending(true);
    try {
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email,
      });

      if (error) {
        setErr(error.message || "Unable to resend code. Please try again.");
        return;
      }

      setResendMsg(
        "If an account exists for that email, a new reset code has been sent."
      );
      setCountdown(RESEND_DELAY);
    } catch {
      setErr("Unable to resend code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const inputClass = (hasError: boolean) =>
    `${input} ${hasError ? "border-danger/60" : "border-line"}`;

  return (
    <div className="flex min-h-screen items-center justify-center bg-black/60 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <KeyRound className="size-6" aria-hidden />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Reset password</h1>
          <p className="mt-1 text-sm text-muted">
            Enter the reset code sent to your email and set a new password.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-card p-6 shadow-xl shadow-black/30">
          <form onSubmit={handleSubmit(submit)} className="space-y-4">
            <div>
              <label htmlFor="email" className={label}>
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={inputClass(!!errors.email)}
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="otp" className={label}>
                6-digit reset code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className={`${inputClass(!!errors.otp)} text-center text-lg tracking-[0.5em]`}
                aria-invalid={!!errors.otp}
                {...register("otp")}
              />
              {errors.otp && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {errors.otp.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className={label}>
                New password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  className={`${inputClass(!!errors.password)} pr-10`}
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide new password" : "Show new password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-fg"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="confirm" className={label}>
                Confirm password
              </label>
              <input
                id="confirm"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                className={inputClass(!!errors.confirm)}
                aria-invalid={!!errors.confirm}
                {...register("confirm")}
              />
              {errors.confirm && (
                <p role="alert" className="mt-1 text-xs text-danger">
                  {errors.confirm.message}
                </p>
              )}
            </div>

            {msg && (
              <p role="status" className="rounded-lg border border-success/30 bg-success/10 p-2 text-sm text-success">
                {msg}
              </p>
            )}
            {resendMsg && (
              <p role="status" className="rounded-lg border border-success/30 bg-success/10 p-2 text-sm text-success">
                {resendMsg}
              </p>
            )}
            {err && (
              <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 p-2 text-sm text-danger">
                {err}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting || done}
              className="w-full rounded-lg bg-primary py-2 font-medium text-bg hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? "Resetting…" : "Reset password"}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted">
            <button
              type="button"
              onClick={resendCode}
              disabled={countdown > 0 || resending || done}
              className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resending
                ? "Sending…"
                : countdown > 0
                  ? `Resend code in ${countdown}s`
                  : "Resend code"}
            </button>
            <Link href="/login" className="font-medium text-primary hover:underline">
              Back to login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
