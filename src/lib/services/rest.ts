// REST adapter for the future Flask + MongoDB Atlas backend. Selected automatically when
// VITE_API_BASE_URL is set. Endpoint paths are the agreed contract; adjust here only.
import type { ShopServices, StaffSession } from "@/lib/shop-domain";

const SESSION_TOKEN_KEY = "freshkart-api-token";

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
    inventory: {
      adjustStock: (id, changeKg) => request(`/inventory/${id}/adjust`, send("POST", { changeKg })),
    },
    orders: {
      list: () => request("/orders"),
      find: (orderId, mobile) => request(`/orders/track?id=${encodeURIComponent(orderId)}&mobile=${encodeURIComponent(mobile)}`),
      place: (input) => request("/orders", send("POST", input)),
      updateStatus: (orderId, status) => request(`/orders/${orderId}/status`, send("PATCH", { status })),
      assignRider: (orderId, riderId) => request(`/orders/${orderId}/rider`, send("PATCH", { riderId })),
      acceptAssignment: (orderId) => request(`/orders/${orderId}/accept`, send("POST")),
    },
    areas: {
      list: () => request("/areas"),
      add: (input) => request("/areas", send("POST", input)),
      update: (id, patch) => request(`/areas/${id}`, send("PATCH", patch)),
    },
    riders: {
      list: () => request("/riders"),
      update: (id, patch) => request(`/riders/${id}`, send("PATCH", patch)),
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
