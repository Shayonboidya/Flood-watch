import type { Alert, AppConfigThresholds, DashboardSummary, SensorReading } from "@/types";
export type HistoryRange = "1h" | "6h" | "24h" | "7d";
/** Single seam between UI and data. Implement this with real REST calls later. */
export interface DataProvider {
  getDashboardSummary(): Promise<DashboardSummary>;
  getHistory(range: HistoryRange): Promise<SensorReading[]>;
  getAlerts(): Promise<Alert[]>;
  getThresholds(): Promise<AppConfigThresholds>;
}
