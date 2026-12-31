"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { homeFor } from "@/lib/auth/types";
import { authClient } from "@/lib/auth-client";

const login = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

const register = login.extend({
  name: z.string().min(2, "Enter your name"),
  confirm: z.string(),
  terms: z.literal(true, { error: "You must accept the terms" }),
}).refine((d) => d.password === d.confirm, {
  path: ["confirm"],
  message: "Passwords do not match",
});

type V = {
  name?: string;
  email: string;
  password: string;
  confirm?: string;
  terms?: boolean;
};

const inp =
  "w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const r = useRouter();

  const [err, setErr] = useState("");
  const [socialLoading, setSocialLoading] = useState<
    "google" | "github" | null
  >(null);

  const {
    register: reg,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<V>({
    resolver: zodResolver(
      mode === "login" ? login : register
    ) as never,
  });

  const submit = async (v: V) => {
    setErr("");

    try {
      if (mode === "login") {
        const { data, error } = await authClient.signIn.email({
          email: v.email,
          password: v.password,
        });

        if (error || !data?.user) {
          setErr(error?.message || "Invalid email or password.");
          return;
        }

        const role =
          (data.user as { role?: unknown }).role === "admin"
            ? "ADMIN"
            : "USER";
        r.push(homeFor(role));
        r.refresh();
      } else {
        const { data, error } = await authClient.signUp.email({
          email: v.email,
          password: v.password,
          name: v.name!,
        });

        if (error || !data?.user) {
          setErr(error?.message || "Registration failed.");
          return;
        }

        r.push(`/verify-email?email=${encodeURIComponent(v.email)}`);
      }
    } catch {
      setErr("Something went wrong. Please try again.");
    }
  };

  const socialLogin = async (provider: "google" | "github") => {
    setErr("");
    setSocialLoading(provider);

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      });

      if (result?.error) {
        setErr(
          result.error.message || `${provider} login failed. Please try again.`
        );
        setSocialLoading(null);
      }
    } catch {
      setErr(`${provider} login failed. Please try again.`);
      setSocialLoading(null);
    }
  };

  const field = (
    id: keyof V,
    label: string,
    type = "text"
  ) => (
    <div key={id}>
      <label htmlFor={id} className="mb-1 block text-sm text-muted">
        {label}
      </label>

      <input
        id={id}
        type={type}
        className={inp}
        aria-invalid={!!errors[id]}
        {...reg(id)}
      />

      {errors[id] && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {errors[id]?.message as string}
        </p>
      )}
    </div>
  );

  const busy = isSubmitting || socialLoading !== null;

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-line bg-card p-6"
    >
      <h1 className="text-xl font-semibold">
        {mode === "login" ? "Log in" : "Create account"}
      </h1>

      {mode === "register" && field("name", "Full name")}

      {field("email", "Email", "email")}
      {field("password", "Password", "password")}

      {mode === "register" && (
        <>
          {field("confirm", "Confirm password", "password")}

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...reg("terms")} />
            I accept the terms
          </label>

          {errors.terms && (
            <p role="alert" className="text-xs text-danger">
              {errors.terms.message as string}
            </p>
          )}
        </>
      )}

      {err && (
        <p role="alert" className="text-sm text-danger">
          {err}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50"
      >
        {isSubmitting
          ? "Please wait..."
          : mode === "login"
            ? "Log in"
            : "Register"}
      </button>

      {/* Social Login Divider */}
      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-line" />
        </div>

        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-xs text-muted">
            OR CONTINUE WITH
          </span>
        </div>
      </div>

      {/* Google */}
      <button
        type="button"
        disabled={busy}
        onClick={() => socialLogin("google")}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-line bg-bg py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
      >
        <svg viewBox="0 0 48 48" className="h-5 w-5">
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 3.01 13.22l7.98 6.19C12.88 13.72 17.95 9.5 24 9.5Z"/>
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.47-4.75 7.16l7.73 6C44.42 37.98 46.98 31.87 46.98 24.55Z"/>
          <path fill="#FBBC05" d="M10.99 28.59A14.4 14.4 0 0 1 10.22 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.86 23.86 0 0 0 0 24c0 3.87.93 7.54 2.59 10.78l8.4-6.19Z"/>
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.82l-7.73-6c-2.15 1.45-4.89 2.3-8.18 2.3-6.05 0-11.12-4.22-13.01-9.91l-8.4 6.19C6.51 43.62 14.62 48 24 48Z"/>
        </svg>

        {socialLoading === "google"
          ? "Connecting..."
          : "Continue with Google"}
      </button>

      {/* GitHub */}
      <button
        type="button"
        disabled={busy}
        onClick={() => socialLogin("github")}
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-line bg-bg py-2.5 text-sm font-medium transition hover:opacity-80 disabled:opacity-50"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.06c-3.1.67-3.75-1.32-3.75-1.32-.5-1.29-1.23-1.63-1.23-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.7 1.15 1.7 1.15.99 1.7 2.6 1.21 3.23.92.1-.72.39-1.21.7-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.12 2.96.71.78 1.14 1.78 1.14 3.0 0 4.28-2.62 5.22-5.11 5.5.4.35.75 1.03.75 2.08V22c0 .29.2.64.77.53A11.1 11.1 0 0 0 12 .9Z"/>
        </svg>

        {socialLoading === "github"
          ? "Connecting..."
          : "Continue with GitHub"}
      </button>

      <p className="text-xs text-muted">
        {mode === "login" ? (
          <>
            Forgot password?{" "}
            <a href="/forgot-password" className="underline">
              Reset password
            </a>
          </>
        ) : (
          "By registering, you agree to our terms and conditions."
        )}
      </p>
    </form>
  );
}
