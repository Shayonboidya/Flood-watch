import { dataProvider } from "@/services";
import { Card } from "@/components/shared/ui";
export const dynamic = "force-dynamic";
export default async function Settings() {
  const t = await dataProvider.getThresholds();
  const rows: [string, string][] = [["Warning water level", `${t.warningWaterLevelCm} cm`], ["Danger water level", `${t.dangerWaterLevelCm} cm`], ["Reading interval", `${t.readingIntervalSec} s`], ["Heartbeat timeout", `${t.heartbeatTimeoutSec} s`], ["Notification cooldown", `${t.notificationCooldownMin} min`], ["Geofence radius", `${t.geofenceRadiusKm} km`], ["Station coordinates", `${t.station.latitude}, ${t.station.longitude}`]];
  return (
    <Card>
      <p className="mb-4 rounded-lg border border-warn/30 bg-warn/10 p-3 text-sm text-warn">These are demo values that need calibration for the demonstration tank. They are not validated real-world flood thresholds.</p>
      <dl className="grid gap-3 sm:grid-cols-2">{rows.map(([k, v]) => <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      <p className="mt-4 text-xs text-muted">PLACEHOLDER: the editable form (React Hook Form + Zod) needs the backend config endpoint.</p>
    </Card>
  );
}
