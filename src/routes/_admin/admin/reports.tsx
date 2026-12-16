import { createFileRoute } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/admin-shared";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/reports")({ head: () => ({ meta: staffMeta("Reports | FreshKart Admin", "FreshKart demo reports.") }), component: () => <AdminPageHeader eyebrow="Incomplete saved build" title="Reports" detail="This section was not completed before available credits ran out. No report controls are represented as working yet." /> });
