import { dataProvider } from "@/services";
import { AlertsTable } from "@/components/shared/alerts-table";
export const dynamic = "force-dynamic";
export default async function AdminAlerts() { return <AlertsTable alerts={await dataProvider.getAlerts()} admin />; }
