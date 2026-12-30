"use client";
import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import type { SensorReading } from "@/types";
type Key = "waterLevelCm" | "distanceCm" | "temperature" | "humidity" | "rainRawValue";
export function TrendChart({ data, dataKey, label, unit }: { data: SensorReading[]; dataKey: Key; label: string; unit: string }) {
  // const rows = useMemo(() => data.map((d) => ({ t: format(new Date(d.timestamp), "HH:mm"), v: d[dataKey] })), [data, dataKey]);
  
  const rows = useMemo(
  () =>
    data
      .filter((d) => typeof d[dataKey] === "number")
      .map((d) => ({
        t: format(new Date(d.timestamp), "HH:mm"),
        v: d[dataKey] as number,
      })),
  [data, dataKey]
);

  if (!rows.length) return <p className="py-10 text-center text-sm text-muted">No readings for this range.</p>;
  return (
    <div role="img" aria-label={`${label} over time`} className="h-64 w-full">
      <ResponsiveContainer>
        <AreaChart data={rows}>
          <defs><linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} /><stop offset="100%" stopColor="#22d3ee" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="#1e2b42" vertical={false} />
          <XAxis dataKey="t" stroke="#94a3b8" fontSize={11} minTickGap={32} />
          <YAxis stroke="#94a3b8" fontSize={11} width={40} />
          <Tooltip contentStyle={{ background: "#0d1422", border: "1px solid #1e2b42", borderRadius: 8 }} formatter={(v) => [`${v} ${unit}`, label]} />
          <Area dataKey="v" stroke="#22d3ee" fill={`url(#g-${dataKey})`} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
