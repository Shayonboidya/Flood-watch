import { z } from "zod";
import type { NotificationPreferences } from "@/types";

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  floodWarning: true,
  dangerAlerts: true,
  emailNotifications: false,
};

export const notificationPreferencesPatchSchema = z
  .object({
    floodWarning: z.boolean().optional(),
    dangerAlerts: z.boolean().optional(),
    emailNotifications: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.floodWarning !== undefined ||
      data.dangerAlerts !== undefined ||
      data.emailNotifications !== undefined,
    { message: "At least one preference field is required" }
  );

export type NotificationPreferencesPatch = z.infer<
  typeof notificationPreferencesPatchSchema
>;

/**
 * Resolves saved preferences with read-time defaults only for absent or
 * non-boolean keys. Explicit saved `false` values are always preserved.
 */
export function resolveNotificationPreferences(
  raw: unknown
): NotificationPreferences {
  const obj =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};

  return {
    floodWarning:
      typeof obj.floodWarning === "boolean"
        ? obj.floodWarning
        : DEFAULT_NOTIFICATION_PREFERENCES.floodWarning,
    dangerAlerts:
      typeof obj.dangerAlerts === "boolean"
        ? obj.dangerAlerts
        : DEFAULT_NOTIFICATION_PREFERENCES.dangerAlerts,
    emailNotifications:
      typeof obj.emailNotifications === "boolean"
        ? obj.emailNotifications
        : DEFAULT_NOTIFICATION_PREFERENCES.emailNotifications,
  };
}
