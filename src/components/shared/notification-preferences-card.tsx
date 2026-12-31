"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing } from "lucide-react";
import type { NotificationPreferences } from "@/types";
import { DEFAULT_NOTIFICATION_PREFERENCES } from "@/lib/preferences";

type PreferenceKey = keyof NotificationPreferences;

interface RowFeedback {
  state: "idle" | "saving" | "success" | "error";
  message?: string;
}

const PREFERENCE_OPTIONS: {
  key: PreferenceKey;
  label: string;
  description: string;
}[] = [
  {
    key: "floodWarning",
    label: "Flood Warning Notifications",
    description:
      "Save your preference for alerts when sensor readings reach WARNING status.",
  },
  {
    key: "dangerAlerts",
    label: "Danger Alerts",
    description:
      "Save your preference for urgent alerts when sensor readings reach DANGER status.",
  },
  {
    key: "emailNotifications",
    label: "Email Notifications",
    description:
      "Allow future flood alert emails to your registered email address.",
  },
];

const INITIAL_ROW_STATUS: Record<PreferenceKey, RowFeedback> = {
  floodWarning: { state: "idle" },
  dangerAlerts: { state: "idle" },
  emailNotifications: { state: "idle" },
};

const INITIAL_PENDING: Record<PreferenceKey, boolean> = {
  floodWarning: false,
  dangerAlerts: false,
  emailNotifications: false,
};

export function NotificationPreferencesCard() {
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [pending, setPending] =
    useState<Record<PreferenceKey, boolean>>(INITIAL_PENDING);
  const [rowStatus, setRowStatus] =
    useState<Record<PreferenceKey, RowFeedback>>(INITIAL_ROW_STATUS);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef<Record<PreferenceKey, number>>({
    floodWarning: 0,
    dangerAlerts: 0,
    emailNotifications: 0,
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchPreferences = useCallback(async () => {
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "GET",
        cache: "no-store",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data.preferences) {
        throw new Error(
          data?.message || "Failed to load notification preferences."
        );
      }

      if (!mountedRef.current) return;
      const loaded = data.preferences as NotificationPreferences;
      setPreferences({
        floodWarning: Boolean(loaded.floodWarning),
        dangerAlerts: Boolean(loaded.dangerAlerts),
        emailNotifications: Boolean(loaded.emailNotifications),
      });
      setLoadError("");
    } catch (e) {
      if (!mountedRef.current) return;
      setLoadError(
        e instanceof Error
          ? e.message
          : "Failed to load notification preferences."
      );
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences]);

  const retryLoad = () => {
    setLoading(true);
    setLoadError("");
    void fetchPreferences();
  };

  const togglePreference = async (key: PreferenceKey) => {
    if (loading || loadError || pending[key]) return;

    const previousValue = preferences[key];
    const nextValue = !previousValue;
    const seq = ++requestSeqRef.current[key];

    setPreferences((prev) => ({ ...prev, [key]: nextValue }));
    setPending((prev) => ({ ...prev, [key]: true }));
    setRowStatus((prev) => ({
      ...prev,
      [key]: { state: "saving", message: "Saving…" },
    }));

    try {
      const res = await fetch("/api/profile/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: nextValue }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success || !data.preferences) {
        throw new Error(data?.message || "Failed to save preference.");
      }

      if (!mountedRef.current || requestSeqRef.current[key] !== seq) return;

      const serverValue = Boolean(
        (data.preferences as NotificationPreferences)[key]
      );
      setPreferences((prev) => ({ ...prev, [key]: serverValue }));
      setRowStatus((prev) => ({
        ...prev,
        [key]: { state: "success", message: "Saved" },
      }));
    } catch (e) {
      if (!mountedRef.current || requestSeqRef.current[key] !== seq) return;

      setPreferences((prev) => ({ ...prev, [key]: previousValue }));
      setRowStatus((prev) => ({
        ...prev,
        [key]: {
          state: "error",
          message:
            e instanceof Error ? e.message : "Could not save this preference.",
        },
      }));
    } finally {
      if (mountedRef.current && requestSeqRef.current[key] === seq) {
        setPending((prev) => ({ ...prev, [key]: false }));
      }
    }
  };

  return (
    <section
      aria-labelledby="notification-preferences-heading"
      className="max-w-md space-y-4 rounded-2xl border border-line bg-card p-6"
    >
      <div className="flex items-start gap-2">
        <BellRing className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div className="space-y-1">
          <h3 id="notification-preferences-heading" className="font-semibold">
            Notification preferences
          </h3>
          <p className="text-xs text-muted">
            These settings currently save your preferences only. Automated alert
            delivery (email, push, SMS, and browser notifications) is not active
            yet.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 py-2" aria-busy="true">
          <p className="text-sm text-muted">Loading preferences…</p>
        </div>
      ) : loadError ? (
        <div className="space-y-3 rounded-lg border border-danger/40 bg-danger/10 p-3">
          <p role="alert" className="text-sm text-danger">
            {loadError}
          </p>
          <button
            type="button"
            onClick={retryLoad}
            className="rounded-lg border border-line px-3 py-1 text-sm hover:bg-white/5"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="divide-y divide-line">
          {PREFERENCE_OPTIONS.map(({ key, label, description }) => {
            const checked = preferences[key];
            const isBusy = pending[key];
            const status = rowStatus[key];
            const labelId = `pref-label-${key}`;
            const descId = `pref-desc-${key}`;

            return (
              <div key={key} className="py-4 first:pt-2 last:pb-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p id={labelId} className="text-sm font-medium text-fg">
                      {label}
                    </p>
                    <p id={descId} className="text-xs text-muted">
                      {description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-labelledby={labelId}
                    aria-describedby={descId}
                    disabled={isBusy}
                    onClick={() => void togglePreference(key)}
                    className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60 ${
                      checked
                        ? "border-primary bg-primary"
                        : "border-line bg-bg"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full transition-transform ${
                        checked
                          ? "translate-x-6 bg-bg"
                          : "translate-x-1 bg-muted"
                      }`}
                    />
                  </button>
                </div>

                {status.state !== "idle" && status.message && (
                  <p
                    role={status.state === "error" ? "alert" : "status"}
                    className={`mt-1.5 text-xs ${
                      status.state === "error"
                        ? "text-danger"
                        : status.state === "success"
                          ? "text-ok"
                          : "text-muted"
                    }`}
                  >
                    {status.message}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
