import { createFileRoute } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/admin-shared";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/settings")({ head: () => ({ meta: staffMeta("Settings | FreshKart Admin", "FreshKart demo store settings.") }), component: () => <AdminPageHeader eyebrow="Incomplete saved build" title="Store settings" detail="This section was not completed before available credits ran out. No settings controls are represented as working yet." /> });
