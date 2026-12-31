export type RiskLevel = "NORMAL" | "WARNING" | "DANGER" | "UNKNOWN";
export type Role = "ADMIN" | "USER";
export type SensorStatus = "OK" | "ERROR" | "OFFLINE";
export type AlertStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";

export interface SensorReading {
  deviceId: string;
  timestamp: string; // ISO 8601
  waterLevelCm: number | null;
  distanceCm: number;
  temperature: number;
  humidity: number;
  rainRawValue: number;
  rainDetected: boolean;
  sensorStatuses: Record<"waterLevel" | "temperature" | "humidity" | "rain", SensorStatus>;
}
export interface DashboardSummary {
  latest: SensorReading | null;
  risk: { level: RiskLevel; reason: string; evaluatedAt: string }; // computed by backend
  device: { deviceId: string; name: string; online: boolean; lastHeartbeat: string; firmwareVersion: string };
  registeredUsers: number;
  activeAlerts: number;
}
export interface Alert {
  alertId: string; level: Exclude<RiskLevel, "UNKNOWN">; source: string; measuredValue: number;
  threshold: number; message: string; status: AlertStatus; createdAt: string;
  acknowledgedAt?: string; resolvedAt?: string;
  delivery: { eligible: number; sent: number; failed: number };
}
export interface AppConfigThresholds {
  warningWaterLevelCm: number; dangerWaterLevelCm: number; readingIntervalSec: number;
  heartbeatTimeoutSec: number; notificationCooldownMin: number; geofenceRadiusKm: number;
  station: { latitude: number; longitude: number };
}
export interface NotificationPreferences {
  floodWarning: boolean;
  dangerAlerts: boolean;
  emailNotifications: boolean;
}
export interface SessionUser { id: string; name: string; email: string; role: Role; image?: string | null; emailVerified?: boolean; createdAt?: string; district?: string; upazila?: string }
