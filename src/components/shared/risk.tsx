import type { RiskLevel } from "@/types";
import { format } from "date-fns";
const STYLE: Record<RiskLevel, { cls: string; label: string; text: string }> = {
  NORMAL: { cls: "text-ok border-ok/40 bg-ok/10", label: "Normal", text: "Readings are within configured limits." },
  WARNING: { cls: "text-warn border-warn/40 bg-warn/10", label: "Warning", text: "Water level passed the warning threshold. Monitor closely." },
  DANGER: { cls: "text-danger border-danger/40 bg-danger/10", label: "Danger", text: "Water level passed the danger threshold." },
  UNKNOWN: { cls: "text-muted border-line bg-white/5", label: "Unknown", text: "Data is missing, invalid, or stale." },
};
export function RiskLevelBadge({ level }: { level: RiskLevel }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLE[level].cls}`}><span className="size-1.5 rounded-full bg-current" />{STYLE[level].label}</span>;
}
export function RiskLevelCard({ level, reason, evaluatedAt }: { level: RiskLevel; reason: string; evaluatedAt: string }) {
  return (
    <section aria-label="Current risk level" className={`rounded-2xl border p-6 ${STYLE[level].cls}`}>
      <p className="text-xs uppercase tracking-widest opacity-80">Current risk level</p>
      <p className="mt-1 text-4xl font-bold">{STYLE[level].label.toUpperCase()}</p>
      <p className="mt-2 text-sm text-fg/90">{STYLE[level].text}</p>
      <p className="mt-1 text-xs text-muted">{reason} Evaluated {format(new Date(evaluatedAt), "PPp")}.</p>
    </section>
  );
}
