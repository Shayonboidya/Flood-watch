"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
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

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6"
    >
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Reset password</h1>
        {initialEmail && (
          <p className="text-xs text-muted">
            If an account exists for that email, a 6-digit reset code has been
            sent.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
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
        <label htmlFor="otp" className="mb-1 block text-sm text-muted">
          6-digit reset code
        </label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm tracking-widest outline-none focus:border-primary"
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
        <label htmlFor="password" className="mb-1 block text-sm text-muted">
          New password
        </label>
        <div className="flex gap-2">
          <input
            id="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide passwords" : "Show passwords"}
            className="rounded-lg border border-line px-3 text-xs hover:bg-white/5"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
        {errors.password && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {errors.password.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="confirm" className="mb-1 block text-sm text-muted">
          Confirm password
        </label>
        <input
          id="confirm"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary"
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
        <p role="status" className="text-sm text-ok">
          {msg}
        </p>
      )}
      {resendMsg && (
        <p role="status" className="text-sm text-ok">
          {resendMsg}
        </p>
      )}
      {err && (
        <p role="alert" className="text-sm text-danger">
          {err}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || done}
        className="w-full rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50"
      >
        {isSubmitting ? "Please wait…" : "Reset password"}
      </button>

      <div className="flex items-center justify-between text-xs text-muted">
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
        <Link href="/login" className="underline">
          Back to login
        </Link>
      </div>
    </form>
  );
}
