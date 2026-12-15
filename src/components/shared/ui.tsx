import type { LucideIcon } from "lucide-react";
export const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) =>
  <div className={`rounded-2xl border border-line bg-card p-5 shadow-lg shadow-black/20 ${className}`}>{children}</div>;
export function StatCard({ icon: Icon, label, value, unit, note }: { icon: LucideIcon; label: string; value: string | number; unit?: string; note?: string }) {
  return (
    <Card>
      <div className="flex items-center justify-between text-muted"><span className="text-sm">{label}</span><Icon className="size-4 text-primary" aria-hidden /></div>
      <p className="mt-3 text-3xl font-semibold">{value}<span className="ml-1 text-base text-muted">{unit}</span></p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </Card>
  );
}
export const DemoBanner = () =>
  <div role="status" className="border-b border-warn/30 bg-warn/10 px-4 py-1.5 text-center text-xs font-medium text-warn">DEMO DATA: simulated values, not real sensor readings. Educational prototype, not an official flood warning.</div>;
export const Placeholder = ({ title, note }: { title: string; note: string }) =>
  <Card><h2 className="text-lg font-semibold">{title}</h2><p className="mt-2 text-sm text-muted">PLACEHOLDER: {note}</p></Card>;
