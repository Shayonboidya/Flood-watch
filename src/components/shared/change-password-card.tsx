"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Lock } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Enter your current password")
      .max(128, "At most 128 characters"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password must be at most 128 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
    revokeOtherSessions: z.boolean(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from your current password",
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

type PasswordFieldName = "currentPassword" | "newPassword" | "confirmPassword";

const INITIAL_VISIBILITY: Record<PasswordFieldName, boolean> = {
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
};

export function ChangePasswordCard({
  hasPasswordAccount,
}: {
  hasPasswordAccount: boolean;
}) {
  const [noPasswordAccount, setNoPasswordAccount] = useState(
    !hasPasswordAccount
  );
  const [visibility, setVisibility] =
    useState<Record<PasswordFieldName, boolean>>(INITIAL_VISIBILITY);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      revokeOtherSessions: true,
    },
  });

  const toggleVisibility = (field: PasswordFieldName) => {
    setVisibility((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const onSubmit = async (values: ChangePasswordValues) => {
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const { data, error } = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        revokeOtherSessions: values.revokeOtherSessions,
      });

      if (error) {
        if (error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND") {
          setNoPasswordAccount(true);
          return;
        }
        if (error.code === "INVALID_PASSWORD") {
          setErrorMsg("Current password is incorrect.");
          return;
        }
        setErrorMsg(
          error.message || "Failed to change password. Please try again."
        );
        return;
      }

      if (!data) {
        setErrorMsg("Failed to change password. Please try again.");
        return;
      }

      reset({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
        revokeOtherSessions: true,
      });
      setVisibility(INITIAL_VISIBILITY);
      setSuccessMsg(
        values.revokeOtherSessions
          ? "Password changed successfully. Other active sessions have been signed out."
          : "Password changed successfully."
      );
    } catch {
      setErrorMsg("Failed to change password. Please try again.");
    }
  };

  const renderPasswordField = (
    name: PasswordFieldName,
    label: string,
    autoComplete: string
  ) => {
    const visible = visibility[name];
    const id = `change-${name}`;
    const error = errors[name];

    return (
      <div key={name}>
        <label htmlFor={id} className="mb-1 block text-sm text-muted">
          {label}
        </label>
        <div className="relative flex items-center">
          <input
            id={id}
            type={visible ? "text" : "password"}
            autoComplete={autoComplete}
            disabled={isSubmitting}
            aria-invalid={!!error}
            className="w-full rounded-lg border border-line bg-bg px-3 py-2 pr-10 text-sm outline-none focus:border-primary disabled:opacity-60"
            {...register(name)}
          />
          <button
            type="button"
            onClick={() => toggleVisibility(name)}
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            aria-pressed={visible}
            disabled={isSubmitting}
            className="absolute right-2 rounded p-1 text-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden />
            ) : (
              <Eye className="size-4" aria-hidden />
            )}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-1 text-xs text-danger">
            {error.message}
          </p>
        )}
      </div>
    );
  };

  return (
    <section
      aria-labelledby="change-password-heading"
      className="w-full space-y-4 rounded-2xl border border-line bg-card p-6"
    >
      <div className="flex items-start gap-2">
        <Lock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div className="space-y-1">
          <h3 id="change-password-heading" className="font-semibold">
            Change password
          </h3>
          <p className="text-xs text-muted">
            Update the password used to sign in with your email address.
          </p>
        </div>
      </div>

      {noPasswordAccount ? (
        <div className="rounded-lg border border-line bg-bg p-3 text-sm text-muted">
          Password changing is unavailable for this account because it uses
          social sign-in (Google or GitHub) without a local password. You can
          continue signing in with your connected provider.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
          {renderPasswordField(
            "currentPassword",
            "Current password",
            "current-password"
          )}
          {renderPasswordField(
            "newPassword",
            "New password",
            "new-password"
          )}
          {renderPasswordField(
            "confirmPassword",
            "Confirm new password",
            "new-password"
          )}

          <label className="flex items-start gap-2.5 pt-1 text-sm">
            <input
              type="checkbox"
              disabled={isSubmitting}
              className="mt-0.5 accent-primary"
              {...register("revokeOtherSessions")}
            />
            <span className="space-y-0.5">
              <span className="block font-medium text-fg">
                Sign out other devices
              </span>
              <span className="block text-xs text-muted">
                When enabled, all other active sessions on other browsers or
                devices will be signed out. Your current session stays signed
                in.
              </span>
            </span>
          </label>

          {successMsg && (
            <p role="status" className="text-sm text-ok">
              {successMsg}
            </p>
          )}
          {errorMsg && (
            <p role="alert" className="text-sm text-danger">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-primary py-2 text-sm font-medium text-bg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Updating password…" : "Change password"}
          </button>
        </form>
      )}
    </section>
  );
}
