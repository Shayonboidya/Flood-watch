import type { Alert, AppConfigThresholds, DashboardSummary, SensorReading } from "@/types";
import type { DataProvider, HistoryRange } from "./data-provider";

// ALL demo values live here. Everything is DEMO DATA, not real sensor readings.
const DEVICE = "ESP32-FLOOD-001";
const MINUTES: Record<HistoryRange, number> = { "1h": 60, "6h": 360, "24h": 1440, "7d": 10080 };
const THRESHOLDS: AppConfigThresholds = {
  warningWaterLevelCm: 60, dangerWaterLevelCm: 80, readingIntervalSec: 30, heartbeatTimeoutSec: 120,
  notificationCooldownMin: 30, geofenceRadiusKm: 10, station: { latitude: 22.3569, longitude: 91.7832 },
};
function point(t: number): SensorReading {
  const x = t / 60000;
  const level = 55 + 14 * Math.sin(x / 180) + 4 * Math.sin(x / 17);
  return {
    deviceId: DEVICE, timestamp: new Date(t).toISOString(),
    waterLevelCm: +level.toFixed(1), distanceCm: +(100 - level).toFixed(1),
    temperature: +(28 + 3 * Math.sin(x / 400)).toFixed(1), humidity: +(76 + 8 * Math.sin(x / 300)).toFixed(0),
    rainRawValue: Math.round(2400 - 900 * (Math.sin(x / 220) + 1) / 2), rainDetected: Math.sin(x / 220) > 0.3,
    sensorStatuses: { waterLevel: "OK", temperature: "OK", humidity: "OK", rain: "OK" },
  };
}
export const mockProvider: DataProvider = {
  async getHistory(range) {
    const now = Date.now(), n = 60, span = MINUTES[range] * 60000;
    return Array.from({ length: n }, (_, i) => point(now - span + (span * i) / (n - 1)));
  },
  async getDashboardSummary(): Promise<DashboardSummary> {
    const now = Date.now(), latest = point(now);
    const level = latest.waterLevelCm ?? 0;
    const lvl = level >= THRESHOLDS.dangerWaterLevelCm ? "DANGER" : level >= THRESHOLDS.warningWaterLevelCm ? "WARNING" : "NORMAL";
    return {
      isDemo: true, latest,
      risk: { level: lvl, reason: `Demo evaluation of ${level} cm against demo thresholds.`, evaluatedAt: new Date(now).toISOString() },
      device: { deviceId: DEVICE, name: "Demo Station ESP32", online: true, lastHeartbeat: new Date(now - 20000).toISOString(), firmwareVersion: "placeholder" },
      registeredUsers: 42, activeAlerts: 1,
    };
  },
  async getAlerts(): Promise<Alert[]> {
    const now = Date.now();
    return [
      { alertId: "ALT-DEMO-003", level: "WARNING", source: "Water level", measuredValue: 62.4, threshold: 60, message: "Demo: water level exceeded warning threshold.", status: "ACTIVE", createdAt: new Date(now - 3600e3).toISOString(), delivery: { eligible: 0, sent: 0, failed: 0 } },
      { alertId: "ALT-DEMO-002", level: "DANGER", source: "Water level", measuredValue: 82.1, threshold: 80, message: "Demo: danger threshold exceeded.", status: "RESOLVED", createdAt: new Date(now - 86400e3).toISOString(), resolvedAt: new Date(now - 82000e3).toISOString(), delivery: { eligible: 12, sent: 11, failed: 1 } },
      { alertId: "ALT-DEMO-001", level: "WARNING", source: "Water level", measuredValue: 64, threshold: 60, message: "Demo: warning threshold exceeded.", status: "ACKNOWLEDGED", createdAt: new Date(now - 3 * 86400e3).toISOString(), acknowledgedAt: new Date(now - 3 * 86400e3 + 600e3).toISOString(), delivery: { eligible: 0, sent: 0, failed: 0 } },
    ];
  },
  async getThresholds() { return THRESHOLDS; },
};
