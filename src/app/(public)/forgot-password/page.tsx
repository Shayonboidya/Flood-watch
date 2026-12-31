"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";

const schema = z.object({ email: z.string().email("Enter a valid email") });

export default function ForgotPasswordPage() {
  const r = useRouter();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({ resolver: zodResolver(schema) });

  const submit = async (v: { email: string }) => {
    setErr("");
    setMsg("");
    const email = v.email.trim();
    try {
      const { error } = await authClient.emailOtp.requestPasswordReset({
        email,
      });

      if (error) {
        setErr(error.message || "Unable to send reset code. Please try again.");
        return;
      }

      setMsg("If an account exists for that email, a reset code has been sent.");
      r.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch {
      setErr("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6">
      <h1 className="text-xl font-semibold">Forgot password</h1>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm text-muted">Email</label>
        <input id="email" type="email" className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" aria-invalid={!!errors.email} {...register("email")} />
        {errors.email && <p role="alert" className="mt-1 text-xs text-danger">{errors.email.message}</p>}
      </div>
      {msg && <p role="status" className="text-sm text-ok">{msg}</p>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      <button disabled={isSubmitting} className="w-full rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50">{isSubmitting ? "Please wait…" : "Send reset code"}</button>
      <p className="text-xs text-muted"><a href="/login" className="underline">Back to login</a></p>
    </form>
  );
}
