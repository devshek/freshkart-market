import { createFileRoute, redirect } from "@tanstack/react-router";

import { AdminLayout } from "@/components/admin/admin-layout";
import { shopServices } from "@/lib/shop";
import { staffMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/_admin")({
  ssr: false,
  beforeLoad: async () => {
    const session = await shopServices.authentication.currentSession();
    if (session?.role !== "admin") throw redirect({ to: "/admin/login", replace: true });
    return { staffSession: session };
  },
  head: () => ({ meta: staffMeta("FreshKart Admin", "FreshKart's frontend-only shop administration demo.") }),
  component: AdminLayout,
});
