
import type {
  Alert,
  AppConfigThresholds,
  DashboardSummary,
  SensorReading,
  RiskLevel,
  SensorStatus,
} from "@/types";

import type { DataProvider, HistoryRange } from "./data-provider";
import { appConfig } from "@/config/app";

interface ApiReading {
  _id: string;
  waterDistance: number;
  temperature: number;
  humidity: number;
  rainDetected: boolean;
  rainValue: number;
  status: string;
  createdAt: string;
}

interface ApiResponse {
  success: boolean;
  latest: ApiReading | null;
  readings: ApiReading[];
  message?: string;
}

const DEVICE_ID = "ESP32-FLOOD-001";
// Temporary reference height for prototype testing
const SENSOR_REFERENCE_HEIGHT_CM = 150;

const THRESHOLDS: AppConfigThresholds = {
  warningWaterLevelCm: 60,
  dangerWaterLevelCm: 80,
  readingIntervalSec: 5,
  heartbeatTimeoutSec: 120,
  notificationCooldownMin: 30,
  geofenceRadiusKm: 10,
  station: {
    latitude: 22.3569,
    longitude: 91.7832,
  },
};

function mapRisk(status: string): RiskLevel {
  if (status === "NORMAL") return "NORMAL";
  if (status === "WARNING") return "WARNING";
  if (status === "DANGER") return "DANGER";
  return "UNKNOWN";
}

function mapReading(reading: ApiReading): SensorReading {
  const validDistance = Number.isFinite(reading.waterDistance);
  const validTemperature = Number.isFinite(reading.temperature);
  const validHumidity = Number.isFinite(reading.humidity);
  const validRain = Number.isFinite(reading.rainValue);

  const sensorStatuses: Record<
    "waterLevel" | "temperature" | "humidity" | "rain",
    SensorStatus
  > = {
    waterLevel: validDistance ? "OK" : "ERROR",
    temperature: validTemperature ? "OK" : "ERROR",
    humidity: validHumidity ? "OK" : "ERROR",
    rain: validRain ? "OK" : "ERROR",
  };

  return {
    deviceId: DEVICE_ID,
    timestamp: reading.createdAt,
    // waterLevelCm: null,
    waterLevelCm:
  reading.waterDistance >= 0 &&
  reading.waterDistance <= SENSOR_REFERENCE_HEIGHT_CM
    ? Number(
        (
          SENSOR_REFERENCE_HEIGHT_CM - reading.waterDistance
        ).toFixed(1)
      )
    : null,
    distanceCm: reading.waterDistance,
    temperature: reading.temperature,
    humidity: reading.humidity,
    rainRawValue: reading.rainValue,
    rainDetected: reading.rainDetected,
    sensorStatuses,
  };
}

async function fetchSensorData(range: HistoryRange): Promise<ApiResponse> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const apiUrl = new URL(
    `${appConfig.apiBaseUrl}/sensors?range=${range}`,
    baseUrl
  );

  console.log("[API Provider] Request URL:", apiUrl.toString());

  try {
    const response = await fetch(apiUrl.toString(), {
      cache: "no-store",
    });

    console.log("[API Provider] Status:", response.status);

    const responseText = await response.text();

    if (!response.ok) {
      console.error("[API Provider] Error response:", responseText);

      throw new Error(
        `Sensor API failed: ${response.status} ${response.statusText}`
      );
    }

    return JSON.parse(responseText) as ApiResponse;
  } catch (error) {
    console.error("[API Provider] Fetch error:", error);
    throw error;
  }
}

async function getLatest(): Promise<ApiReading | null> {
  const data = await fetchSensorData("24h");
  return data.latest;
}

export const apiProvider: DataProvider = {
  async getDashboardSummary(): Promise<DashboardSummary> {
    const latestReading = await getLatest();

    const latest = latestReading
      ? mapReading(latestReading)
      : null;

    const online = latest
      ? Date.now() - new Date(latest.timestamp).getTime() <
        THRESHOLDS.heartbeatTimeoutSec * 1000
      : false;

    return {
      isDemo: false,
      latest,
      risk: {
        level: latestReading
          ? mapRisk(latestReading.status)
          : "UNKNOWN",
        reason: latestReading
          ? `Latest sensor status: ${latestReading.status}`
          : "No sensor readings available.",
        evaluatedAt: latest?.timestamp ?? new Date().toISOString(),
      },
      device: {
        deviceId: DEVICE_ID,
        name: "ESP32 Flood Monitoring Station",
        online,
        lastHeartbeat: latest?.timestamp ?? "",
        firmwareVersion: "ESP32",
      },
      registeredUsers: 0,
      activeAlerts: 0,
    };
  },

  async getHistory(range: HistoryRange): Promise<SensorReading[]> {
    const data = await fetchSensorData(range);

    return data.readings.map(mapReading);
  },

  async getAlerts(): Promise<Alert[]> {
    // Real alert management will be implemented separately.
    return [];
  },

  async getThresholds(): Promise<AppConfigThresholds> {
    return THRESHOLDS;
  },
};
