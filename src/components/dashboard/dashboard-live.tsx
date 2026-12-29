"use client";

import { useEffect, useState } from "react";
import {
  Droplets,
  Thermometer,
  CloudRain,
  Waves,
} from "lucide-react";

import type {
  Alert,
  DashboardSummary,
  SensorReading,
  RiskLevel,
  SensorStatus,
} from "@/types";

import { Card, StatCard } from "@/components/shared/ui";
import { RiskLevelCard } from "@/components/shared/risk";
import { TrendChart } from "@/components/charts/trend-chart";

const SENSOR_REFERENCE_HEIGHT_CM = 150;
const DEVICE_ID = "ESP32-FLOOD-001";
const POLLING_INTERVAL = 5000;
const HEARTBEAT_TIMEOUT = 120;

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

interface DashboardLiveProps {
  initialSummary: DashboardSummary;
  initialHistory: SensorReading[];
  initialAlerts: Alert[];
}

function mapRisk(status: string): RiskLevel {
  if (status === "NORMAL") return "NORMAL";
  if (status === "WARNING") return "WARNING";
  if (status === "DANGER") return "DANGER";
  return "UNKNOWN";
}

function mapReading(reading: ApiReading): SensorReading {
  const validDistance =
    Number.isFinite(reading.waterDistance) &&
    reading.waterDistance >= 0 &&
    reading.waterDistance <= SENSOR_REFERENCE_HEIGHT_CM;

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
    waterLevelCm: validDistance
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

function addEstimate(reading: SensorReading): SensorReading {
  if (reading.waterLevelCm !== null) return reading;

  const validDistance =
    Number.isFinite(reading.distanceCm) &&
    reading.distanceCm >= 0 &&
    reading.distanceCm <= SENSOR_REFERENCE_HEIGHT_CM;

  return {
    ...reading,
    waterLevelCm: validDistance
      ? Number(
          (SENSOR_REFERENCE_HEIGHT_CM - reading.distanceCm).toFixed(1)
        )
      : null,
  };
}

export function DashboardLive({
  initialSummary,
  initialHistory,
  initialAlerts,
}: DashboardLiveProps) {
  const [summary, setSummary] = useState(initialSummary);

  const [history, setHistory] = useState<SensorReading[]>(
    initialHistory.map(addEstimate)
  );

  const [alerts] = useState(initialAlerts);
  const [connectionError, setConnectionError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    if (initialSummary.isDemo) return;

    let active = true;
    let inFlight = false;

    const refreshData = async () => {
      if (inFlight) return;

      inFlight = true;

      try {
        const response = await fetch("/api/sensors?range=24h", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch sensor data");
        }

        const data: ApiResponse = await response.json();

        if (!active || !data.success) return;

        const mappedHistory = (data.readings ?? []).map(mapReading);

        setHistory(mappedHistory);

        if (data.latest) {
          const latest = mapReading(data.latest);
          const isOnline =
            Date.now() - new Date(latest.timestamp).getTime() <
            HEARTBEAT_TIMEOUT * 1000;

          setSummary((previous) => ({
            ...previous,
            latest,
            risk: {
              level: mapRisk(data.latest!.status),
              reason: `Latest sensor status: ${data.latest!.status}`,
              evaluatedAt: latest.timestamp,
            },
            device: {
              ...previous.device,
              deviceId: DEVICE_ID,
              online: isOnline,
              lastHeartbeat: latest.timestamp,
            },
          }));
        } else {
          setSummary((previous) => ({
            ...previous,
            latest: null,
            risk: {
              level: "UNKNOWN",
              reason: "No sensor readings available.",
              evaluatedAt: new Date().toISOString(),
            },
            device: {
              ...previous.device,
              online: false,
              lastHeartbeat: "",
            },
          }));
        }

        setConnectionError(false);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (error) {
        console.error("Dashboard refresh error:", error);

        if (active) {
          setConnectionError(true);
        }
      } finally {
        inFlight = false;
      }
    };

    void refreshData();

    const interval = setInterval(
      refreshData,
      POLLING_INTERVAL
    );

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [initialSummary.isDemo]);

  const reading = summary.latest;

  return (
    <div className="space-y-6">
      {/* Data source status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`size-2 rounded-full ${
              summary.isDemo ? "bg-amber-400" : "bg-emerald-400"
            }`}
          />

          <span className="text-xs font-semibold tracking-wide text-muted">
            {summary.isDemo ? "DEMO DATA" : "LIVE SENSOR DATA"}
          </span>
        </div>

        <span className="text-xs text-muted">
          {lastUpdated
            ? `Last updated: ${lastUpdated}`
            : "Waiting for sensor data..."}
        </span>
      </div>

      {connectionError && (
        <Card>
          <p className="text-sm text-amber-400">
            Connection issue. Showing the last available readings.
          </p>
        </Card>
      )}

      {/* Risk status */}
      <RiskLevelCard {...summary.risk} />

      {!reading ? (
        <Card>
          <p className="text-center text-sm text-muted">
            No sensor data available yet.
          </p>
        </Card>
      ) : (
        <>
          {/* Sensor statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Waves}
              label="Estimated water level"
              value={reading.waterLevelCm ?? "Not calibrated"}
              unit={reading.waterLevelCm === null ? undefined : "cm"}
              note={`Sensor distance: ${reading.distanceCm.toFixed(1)} cm`}
            />

            <StatCard
              icon={Thermometer}
              label="Temperature"
              value={reading.temperature}
              unit="°C"
            />

            <StatCard
              icon={Droplets}
              label="Humidity"
              value={reading.humidity}
              unit="%"
            />

            <StatCard
              icon={CloudRain}
              label="Rain sensor"
              value={reading.rainDetected ? "Detected" : "Not detected"}
            />
          </div>
        </>
      )}

      {/* Latest alert */}
      <Card>
        <p className="text-sm text-muted">Latest alert</p>
        <p className="mt-1">
          {alerts[0]?.message ?? "No alerts available."}
        </p>
      </Card>

      {/* Live graph */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">
            Estimated water level, last 24 hours
          </h2>

          <span className="text-xs text-muted">
            Refreshes every 5 seconds
          </span>
        </div>

        <TrendChart
          data={history}
          dataKey="waterLevelCm"
          label="Estimated water level"
          unit="cm"
        />

        <p className="mt-3 text-xs text-muted">
          Experimental estimate using a 150 cm reference height.
          Not a calibrated flood measurement.
        </p>
      </Card>
    </div>
  );
}