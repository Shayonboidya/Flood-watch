"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { homeFor } from "@/lib/auth/types";
import { authClient } from "@/lib/auth-client";
const login = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(8, "At least 8 characters") });
const register = login.extend({ name: z.string().min(2, "Enter your name"), confirm: z.string(), terms: z.literal(true, { error: "You must accept the terms" }) })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });
type V = { name?: string; email: string; password: string; confirm?: string; terms?: boolean };
const inp = "w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary";
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const r = useRouter(), [err, setErr] = useState("");
  const { register: reg, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(mode === "login" ? login : register) as never });
  const submit = async (v: V) => {
    setErr("");
    try {
      if (mode === "login") {
        await authClient.signIn.email({ email: v.email, password: v.password });
        r.push(homeFor("USER")); // Redirect handled by Better Auth session
      } else {
        await authClient.signUp.email({ email: v.email, password: v.password, name: v.name! });
        r.push(`/verify-email?email=${encodeURIComponent(v.email)}`);
      }
    }
    catch { setErr("Something went wrong. Please try again."); }
  };
  const field = (id: keyof V, label: string, type = "text") => (
    <div key={id}><label htmlFor={id} className="mb-1 block text-sm text-muted">{label}</label><input id={id} type={type} className={inp} aria-invalid={!!errors[id]} {...reg(id)} />{errors[id] && <p role="alert" className="mt-1 text-xs text-danger">{errors[id]?.message as string}</p>}</div>
  );
  return (
    <form onSubmit={handleSubmit(submit)} className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6">
      <h1 className="text-xl font-semibold">{mode === "login" ? "Log in" : "Create account"}</h1>
      <p className="rounded-lg border border-warn/30 bg-warn/10 p-2 text-xs text-warn">Email/Password authentication enabled. Please use your credentials.</p>
      {mode === "register" && field("name", "Full name")}
      {field("email", "Email", "email")}{field("password", "Password", "password")}
      {mode === "register" && <>{field("confirm", "Confirm password", "password")}<label className="flex items-center gap-2 text-sm"><input type="checkbox" {...reg("terms")} />I accept the terms</label>{errors.terms && <p role="alert" className="text-xs text-danger">{errors.terms.message as string}</p>}</>}
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
      <button disabled={isSubmitting} className="w-full rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50">{isSubmitting ? "Please wait…" : mode === "login" ? "Log in" : "Register"}</button>
      <p className="text-xs text-muted">Google login: not configured. <a href="/forgot-password" className="underline">Forgot password</a>.</p>
    </form>
  );
}
