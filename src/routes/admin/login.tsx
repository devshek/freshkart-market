import { createFileRoute, redirect } from "@tanstack/react-router";

import { StaffLogin } from "@/components/staff/staff-login";
import { shopServices } from "@/lib/shop";
import { staffMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/admin/login")({
  ssr: false,
  beforeLoad: async () => {
    const session = await shopServices.authentication.currentSession();
    if (session?.role === "admin") throw redirect({ to: "/admin/dashboard", replace: true });
  },
  head: () => ({ meta: staffMeta("Admin Sign In | FreshKart", "Sign in to the FreshKart shop administration demo.") }),
  component: () => <StaffLogin role="admin" />,
});
