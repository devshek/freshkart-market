// FreshKart data layer entry point. Pages talk to `shopServices` only; the implementation is the
// browser mock today and the REST backend once VITE_API_BASE_URL is configured.
import { createMockServices } from "@/lib/services/mock";
import { createRestServices } from "@/lib/services/rest";
import type { ShopServices } from "@/lib/shop-domain";

export * from "@/lib/shop-domain";
export { categoryCards, categoryImage, photos, sampleTrackingOrder } from "@/lib/mock-data";

export interface ApiConfig {
  baseUrl: string;
  useMockData: boolean;
}

const baseUrl = (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "";

export const apiConfig: ApiConfig = { baseUrl, useMockData: !baseUrl };

export const shopServices: ShopServices = apiConfig.useMockData ? createMockServices() : createRestServices(apiConfig.baseUrl);
