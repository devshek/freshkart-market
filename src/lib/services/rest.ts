// REST adapter for a Flask API selected with VITE_API_BASE_URL. No API contract was included
// in the supplied archive, so these original paths remain provisional and demo-only features
// fail explicitly instead of pretending unsupported endpoints exist. Verify every path first.
import type { ShopServices, StaffSession } from "@/lib/shop-domain";

const SESSION_TOKEN_KEY = "freshkart-api-token";
const unsupported = (feature: string): never => {
  throw new Error(`${feature} is available in the browser demo only until its Flask API contract is supplied.`);
};

export function createRestServices(baseUrl: string): ShopServices {
  const token = () => (typeof window === "undefined" ? null : window.localStorage.getItem(SESSION_TOKEN_KEY));

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("Content-Type", "application/json");
    const bearer = token();
    if (bearer) headers.set("Authorization", `Bearer ${bearer}`);
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, { ...init, headers });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new Error(body?.message ?? `Request failed (${response.status})`);
    }
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  }
  const send = (method: string, body?: unknown): RequestInit => (body === undefined ? { method } : { method, body: JSON.stringify(body) });

  return {
    products: {
      list: () => request("/products"),
      add: (input) => request("/products", send("POST", input)),
      update: (id, patch) => request(`/products/${id}`, send("PATCH", patch)),
      remove: (id) => request(`/products/${id}`, send("DELETE")),
    },
    categories: {
      list: () => request("/categories"),
      add: () => unsupported("Category creation"),
      update: () => unsupported("Category editing"),
    },
    inventory: {
      adjustStock: (id, changeKg) => request(`/inventory/${id}/adjust`, send("POST", { changeKg })),
      history: () => unsupported("Stock history"),
    },
    orders: {
      list: () => request("/orders"),
      find: (orderId, mobile) => request(`/orders/track?id=${encodeURIComponent(orderId)}&mobile=${encodeURIComponent(mobile)}`),
      place: (input) => request("/orders", send("POST", input)),
      updateStatus: (orderId, status) => request(`/orders/${orderId}/status`, send("PATCH", { status })),
      assignRider: (orderId, riderId) => request(`/orders/${orderId}/rider`, send("PATCH", { riderId })),
      acceptAssignment: (orderId) => request(`/orders/${orderId}/accept`, send("POST")),
      confirmPickup: () => unsupported("Pickup confirmation"),
      markOutForDelivery: () => unsupported("Delivery status"),
      completeDelivery: () => unsupported("COD collection"),
      failDelivery: () => unsupported("Failed delivery reporting"),
    },
    areas: {
      list: () => request("/areas"),
      add: (input) => request("/areas", send("POST", input)),
      update: (id, patch) => request(`/areas/${id}`, send("PATCH", patch)),
    },
    riders: {
      list: () => request("/riders"),
      add: () => unsupported("Delivery partner creation"),
      update: (id, patch) => request(`/riders/${id}`, send("PATCH", patch)),
    },
    settings: {
      get: () => unsupported("Store settings"),
      update: () => unsupported("Store settings"),
    },
    authentication: {
      currentSession: () => (token() ? request<StaffSession>("/auth/me") : Promise.resolve(null)),
      signIn: async (role, email, password) => {
        const result = await request<{ token: string; session: StaffSession }>("/auth/login", send("POST", { role, email, password }));
        window.localStorage.setItem(SESSION_TOKEN_KEY, result.token);
        return result.session;
      },
      signOut: async () => {
        window.localStorage.removeItem(SESSION_TOKEN_KEY);
      },
    },
  };
}
