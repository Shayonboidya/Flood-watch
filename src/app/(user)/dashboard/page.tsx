// import { Droplets, Thermometer, CloudRain, Waves } from "lucide-react";
// import { dataProvider } from "@/services";
// import { StatCard, Card } from "@/components/shared/ui";
// import { RiskLevelCard } from "@/components/shared/risk";
// import { TrendChart } from "@/components/charts/trend-chart";
// export const dynamic = "force-dynamic";
// export default async function UserOverview() {
//   const [s, hist, alerts] = await Promise.all([dataProvider.getDashboardSummary(), dataProvider.getHistory("24h"), dataProvider.getAlerts()]);
//   const r = s.latest;
//   if (!r) return <Card><p>No sensor data yet.</p></Card>;
//   return (
//     <>
//       <RiskLevelCard {...s.risk} />
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <StatCard icon={Waves} label="Water level" value={r.waterLevelCm} unit="cm" />
//         <StatCard icon={Thermometer} label="Temperature" value={r.temperature} unit="°C" />
//         <StatCard icon={Droplets} label="Humidity" value={r.humidity} unit="%" />
//         <StatCard icon={CloudRain} label="Rain sensor" value={r.rainDetected ? "Detected" : "Not detected"} />
//       </div>
//       <Card><p className="text-sm text-muted">Latest alert</p><p className="mt-1">{alerts[0]?.message ?? "No alerts."}</p></Card>
//       <Card><h2 className="mb-3 font-semibold">Water level, last 24 hours <span className="text-xs text-warn">DEMO DATA</span></h2><TrendChart data={hist} dataKey="waterLevelCm" label="Water level" unit="cm" /></Card>
//     </>
//   );
// }

import { dataProvider } from "@/services";
import { DashboardLive } from "@/components/dashboard/dashboard-live";

export const dynamic = "force-dynamic";

export default async function UserOverview() {
  const [summary, history, alerts] = await Promise.all([
    dataProvider.getDashboardSummary(),
    dataProvider.getHistory("24h"),
    dataProvider.getAlerts(),
  ]);

  return (
    <DashboardLive
      initialSummary={summary}
      initialHistory={history}
      initialAlerts={alerts}
    />
  );
}