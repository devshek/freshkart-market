import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/admin/dashboard-page";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/dashboard")({ head: () => ({ meta: staffMeta("Admin Overview | FreshKart", "Demo order, revenue, stock and rider overview.") }), component: DashboardPage });
