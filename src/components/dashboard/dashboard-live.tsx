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

const DASHBOARD_CACHE_KEY = "flood-monitor-dashboard-cache";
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
  const validDistance = Number.isFinite(reading.waterDistance) && reading.waterDistance >= 0;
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
    waterLevelCm: null,
    distanceCm: reading.waterDistance,
    temperature: reading.temperature,
    humidity: reading.humidity,
    rainRawValue: reading.rainValue,
    rainDetected: reading.rainDetected,
    sensorStatuses,
  };
}

export function DashboardLive({
  initialSummary,
  initialHistory,
  initialAlerts,
}: DashboardLiveProps) {
  const [summary, setSummary] = useState(initialSummary);
  const [history, setHistory] = useState<SensorReading[]>(initialHistory);
  const [alerts] = useState(initialAlerts);
  const [isOffline, setIsOffline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(
    initialSummary.latest ? new Date(initialSummary.latest.timestamp).toLocaleTimeString() : null
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const cached = localStorage.getItem(DASHBOARD_CACHE_KEY);
      if (cached) {
        try {
          const { summary: cachedSummary, history: cachedHistory } = JSON.parse(cached);
          if (cachedSummary) {
            setSummary(cachedSummary);
            setHistory(cachedHistory ?? []);
            if (cachedSummary?.latest?.timestamp) {
              setLastUpdated(new Date(cachedSummary.latest.timestamp).toLocaleTimeString());
            }
            setIsOffline(true);
          }
        } catch {
          // ignore corrupt cache
        }
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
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

          const updatedSummary = {
            latest,
            risk: {
              level: mapRisk(data.latest!.status),
              reason: `Latest sensor status: ${data.latest!.status}`,
              evaluatedAt: latest.timestamp,
            },
            device: {
              deviceId: DEVICE_ID,
              name: "ESP32 Flood Monitoring Station",
              online: isOnline,
              lastHeartbeat: latest.timestamp,
              firmwareVersion: "ESP32",
            },
            registeredUsers: 0,
            activeAlerts: 0,
          };

          setSummary(updatedSummary);
          localStorage.setItem(DASHBOARD_CACHE_KEY, JSON.stringify({ summary: updatedSummary, history: mappedHistory }));
        }

        setIsOffline(false);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (error) {
        console.error("Dashboard refresh error:", error);
        if (active) {
          setIsOffline(true);
          const cached = localStorage.getItem(DASHBOARD_CACHE_KEY);
          if (cached) {
            try {
              const { summary: cachedSummary, history: cachedHistory } = JSON.parse(cached);
              if (cachedSummary) {
                setSummary(cachedSummary);
                setHistory(cachedHistory ?? []);
                if (cachedSummary?.latest?.timestamp) {
                  setLastUpdated(new Date(cachedSummary.latest.timestamp).toLocaleTimeString());
                }
              }
            } catch {
              // ignore corrupt cache
            }
          }
        }
      } finally {
        inFlight = false;
      }
    };

    void refreshData();
    const interval = setInterval(refreshData, POLLING_INTERVAL);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const reading = summary.latest;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`size-2 rounded-full ${
              isOffline ? "bg-amber-400" : "bg-emerald-400"
            }`}
          />
          <span className="text-xs font-semibold tracking-wide text-muted">
            {isOffline ? "OFFLINE / STALE DATA" : "LIVE SENSOR DATA"}
          </span>
        </div>
        <span className="text-xs text-muted">
          {lastUpdated
            ? `Last update: ${lastUpdated}`
            : "Waiting for sensor data..."}
        </span>
      </div>

      {isOffline && (
        <Card className="border-amber-400/30 bg-amber-400/10">
          <p className="text-sm text-amber-400">
            Connection Lost. Showing last received sensor data.
          </p>
        </Card>
      )}

      <RiskLevelCard {...summary.risk} />

      {!reading ? (
        <Card>
          <p className="text-center text-sm text-muted">
            No sensor data available. Waiting for connection.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Waves}
              label="Water distance"
              value={reading.distanceCm.toFixed(1)}
              unit="cm"
              note="From sensor, uncalibrated"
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

      <Card>
        <p className="text-sm text-muted">Latest alert</p>
        <p className="mt-1">{alerts[0]?.message ?? "No alerts available."}</p>
      </Card>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Sensor distance, last 24 hours</h2>
          <span className="text-xs text-muted">Refreshes every 5 seconds</span>
        </div>
        <TrendChart
          data={history}
          dataKey="distanceCm"
          label="Sensor distance"
          unit="cm"
        />
        <p className="mt-3 text-xs text-muted">
          Measurements show raw sensor distance. Water level is not calibrated.
        </p>
      </Card>
    </div>
  );
}
