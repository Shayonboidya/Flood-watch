import { Droplets, Thermometer, CloudRain, Cpu, Users, ShieldAlert, Waves } from "lucide-react";
import { dataProvider } from "@/services";
import { StatCard, Card } from "@/components/shared/ui";
import { RiskLevelCard, RiskLevelBadge } from "@/components/shared/risk";
import { TrendChart } from "@/components/charts/trend-chart";
import { formatDistanceToNow } from "date-fns";
export const dynamic = "force-dynamic";
export default async function AdminOverview() {
  const [s, hist] = await Promise.all([dataProvider.getDashboardSummary(), dataProvider.getHistory("24h")]);
  const r = s.latest;
  if (!r) return <Card><p>No sensor data yet.</p></Card>;
  const ago = formatDistanceToNow(new Date(r.timestamp), { addSuffix: true });
  return (
    <>
      <RiskLevelCard {...s.risk} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Waves}
          label="Estimated water level"
          value={r.waterLevelCm ?? "Not calibrated"}
          unit={r.waterLevelCm === null ? undefined : "cm"}
        />
        <StatCard icon={Thermometer} label="Temperature" value={r.temperature} unit="°C" note={`Updated ${ago}`} />
        <StatCard icon={Droplets} label="Humidity" value={r.humidity} unit="%" note={`Updated ${ago}`} />
        <StatCard icon={CloudRain} label="Rain sensor" value={r.rainDetected ? "Detected" : "Not detected"} note={`Raw ADC ${r.rainRawValue} (uncalibrated)`} />
        <Card><p className="text-sm text-muted">Risk level</p><div className="mt-3"><RiskLevelBadge level={s.risk.level} /></div></Card>
        <StatCard icon={Cpu} label="ESP32 status" value={s.device.online ? "Online" : "Offline"} note={`${s.device.deviceId}, heartbeat ${formatDistanceToNow(new Date(s.device.lastHeartbeat), { addSuffix: true })}`} />
        <StatCard icon={Users} label="Registered users" value={s.registeredUsers} />
        <StatCard icon={ShieldAlert} label="Active alerts" value={s.activeAlerts} />
      </div>
      <Card><h2 className="mb-3 font-semibold">Water level, last 24 hours <span className="text-xs text-warn">DEMO DATA</span></h2><TrendChart data={hist} dataKey="waterLevelCm" label="Water level" unit="cm" /></Card>
    </>
  );
}
