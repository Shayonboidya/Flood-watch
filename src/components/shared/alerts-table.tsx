import { format } from "date-fns";
import type { Alert } from "@/types";
import { Card } from "./ui";
import { RiskLevelBadge } from "./risk";
export function AlertsTable({ alerts, admin }: { alerts: Alert[]; admin?: boolean }) {
  if (!alerts.length) return <Card><p className="text-sm text-muted">No alerts recorded.</p></Card>;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="text-muted"><tr><th className="pb-2">ID</th><th>Level</th><th>Message</th><th>Value / Threshold</th><th>Created</th><th>Status</th>{admin && <th>Actions</th>}</tr></thead>
        <tbody>{alerts.map((a) => (
          <tr key={a.alertId} className="border-t border-line">
            <td className="py-2 font-mono text-xs">{a.alertId}</td><td><RiskLevelBadge level={a.level} /></td><td>{a.message}</td>
            <td>{a.measuredValue} / {a.threshold} cm</td><td>{format(new Date(a.createdAt), "PP p")}</td><td>{a.status}</td>
            {admin && <td className="text-xs text-muted">Acknowledge / Resolve (placeholder, needs backend)</td>}
          </tr>))}</tbody>
      </table>
    </Card>
  );
}
