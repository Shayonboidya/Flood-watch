"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  otp: z.string().length(6, "Enter the 6-digit code"),
  password: z.string().min(8, "At least 8 characters"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

export default function ResetPasswordPage() {
  const r = useRouter();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string; otp: string; password: string; confirm: string }>({ resolver: zodResolver(schema) });

  const submit = async (v: { email: string; otp: string; password: string }) => {
    setErr(""); setMsg("");
    try {
      await authClient.emailOtp.resetPassword({ email: v.email, otp: v.otp, password: v.password });
      setMsg("Password reset successful. You can now log in.");
      setTimeout(() => r.push("/login"), 1500);
    } catch {
      setErr("Invalid or expired code. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6">
      <h1 className="text-xl font-semibold">Reset password</h1>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-muted">Email</label>
        <input id="email" type="email" className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" {...register("email")} />
        {errors.email && <p role="alert" className="mt-1 text-xs text-danger">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="otp" className="mb-1 block text-sm text-muted">Reset code</label>
        <input id="otp" type="text" inputMode="numeric" maxLength={6} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" {...register("otp")} />
        {errors.otp && <p role="alert" className="mt-1 text-xs text-danger">{errors.otp.message}</p>}
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm text-muted">New password</label>
        <div className="flex gap-2">
          <input id="password" type={show ? "text" : "password"} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" {...register("password")} />
          <button type="button" onClick={() => setShow((s) => !s)} className="rounded-lg border border-line px-3 text-xs">{show ? "Hide" : "Show"}</button>
        </div>
        {errors.password && <p role="alert" className="mt-1 text-xs text-danger">{errors.password.message}</p>}
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1 block text-sm text-muted">Confirm password</label>
        <input id="confirm" type={show ? "text" : "password"} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" {...register("confirm")} />
        {errors.confirm && <p role="alert" className="mt-1 text-xs text-danger">{errors.confirm.message}</p>}
      </div>
      {msg && <p className="text-sm text-success">{msg}</p>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      <button disabled={isSubmitting} className="w-full rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50">{isSubmitting ? "Please wait…" : "Reset password"}</button>
      <p className="text-xs text-muted"><a href="/login" className="underline">Back to login</a></p>
    </form>
  );
}
