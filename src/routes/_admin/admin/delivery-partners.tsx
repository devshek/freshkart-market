import { createFileRoute } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/admin-shared";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/delivery-partners")({ head: () => ({ meta: staffMeta("Delivery Partners | FreshKart Admin", "Delivery partner management in the FreshKart demo.") }), component: () => <AdminPageHeader eyebrow="Incomplete saved build" title="Delivery partner management" detail="This section was not completed before available credits ran out. No partner controls are represented as working yet." /> });
