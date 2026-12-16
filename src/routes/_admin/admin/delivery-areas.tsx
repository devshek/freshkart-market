import { createFileRoute } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/admin-shared";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/delivery-areas")({ head: () => ({ meta: staffMeta("Delivery Areas | FreshKart Admin", "Delivery area management in the FreshKart demo.") }), component: () => <AdminPageHeader eyebrow="Incomplete saved build" title="Delivery area management" detail="This section was not completed before available credits ran out. No area controls are represented as working yet." /> });
