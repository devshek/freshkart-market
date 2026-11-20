// Browser mock of the FreshKart API. Persists to localStorage (in-memory fallback for SSR and tests)
// and enforces the same rules the real backend will, so the UI behaves the same after the swap.
import { demoStaffAccounts, seedAreas, seedOrders, seedProducts, seedRiders, categoryImage } from "@/lib/mock-data";
import {
  cartSubtotal,
  deliveryCharge,
  itemPrice,
  normalizeMobile,
  slugify,
  ORDER_STAGES,
  type DeliveryArea,
  type Order,
  type OrderStatus,
  type Product,
  type Rider,
  type ShopServices,
  type StaffSession,
} from "@/lib/shop-domain";

export const STORAGE_KEYS = {
  products: "freshkart-products-v2",
  orders: "freshkart-orders-v2",
  areas: "freshkart-areas-v2",
  riders: "freshkart-riders-v2",
  session: "freshkart-staff-session-v2",
  cart: "freshkart-cart-v2",
  myOrders: "freshkart-my-orders-v2",
  area: "freshkart-selected-area-v2",
} as const;

type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

let fallbackStorage: KeyValueStorage | null = null;
export function browserStorage(): KeyValueStorage {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  fallbackStorage ??= memoryStorage();
  return fallbackStorage;
}

export function readJson<T>(storage: KeyValueStorage, key: string, fallback: () => T): T {
  try {
    const raw = storage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // corrupted entry — fall through to seed
  }
  const value = fallback();
  storage.setItem(key, JSON.stringify(value));
  return value;
}

export function writeJson(storage: KeyValueStorage, key: string, value: unknown): void {
  storage.setItem(key, JSON.stringify(value));
}

export class ServiceError extends Error {}

export interface MockOptions {
  storage?: KeyValueStorage;
  latencyMs?: number;
}

export function createMockServices(options: MockOptions = {}): ShopServices {
  const storage = () => options.storage ?? browserStorage();
  const latency = options.latencyMs ?? 450;
  const wait = (ms = latency) => (ms > 0 ? new Promise<void>((resolve) => setTimeout(resolve, ms)) : Promise.resolve());

  const products = () => readJson<Product[]>(storage(), STORAGE_KEYS.products, seedProducts);
  const orders = () => readJson<Order[]>(storage(), STORAGE_KEYS.orders, () => seedOrders());
  const areas = () => readJson<DeliveryArea[]>(storage(), STORAGE_KEYS.areas, seedAreas);
  const riders = () => readJson<Rider[]>(storage(), STORAGE_KEYS.riders, seedRiders);
  const save = (key: string, value: unknown) => writeJson(storage(), key, value);

  function patchOne<T extends { id: string }>(key: string, rows: T[], id: string, patch: (row: T) => T, label: string): T {
    const row = rows.find((item) => item.id === id);
    if (!row) throw new ServiceError(`${label} not found.`);
    const updated = patch(row);
    save(key, rows.map((item) => (item.id === id ? updated : item)));
    return updated;
  }

  function patchOrder(orderId: string, patch: (order: Order) => Order): Order {
    return patchOne(STORAGE_KEYS.orders, orders(), orderId, patch, "Order");
  }

  function newOrderId(existing: Order[]): string {
    const year = new Date().getFullYear();
    for (;;) {
      const id = `FK-${year}-${Math.floor(10000 + Math.random() * 90000)}`;
      if (!existing.some((order) => order.id === id)) return id;
    }
  }

  return {
    products: {
      list: async () => products(),
      add: async (input) => {
        await wait();
        const name = input.name.trim();
        if (!name) throw new ServiceError("Give the cut a name.");
        if (input.pricePerKg <= 0) throw new ServiceError("Price per kg must be more than zero.");
        const rows = products();
        let id = slugify(name) || "cut";
        while (rows.some((row) => row.id === id)) id = `${id}-${rows.length}`;
        const product: Product = { ...input, name, id, image: categoryImage(input.category), badge: "New", available: input.stockKg > 0, pieces: "Cut to order" };
        save(STORAGE_KEYS.products, [...rows, product]);
        return product;
      },
      update: async (id, patch) => patchOne(STORAGE_KEYS.products, products(), id, (row) => ({ ...row, ...patch }), "Cut"),
      remove: async (id) => {
        await wait(200);
        save(STORAGE_KEYS.products, products().filter((row) => row.id !== id));
      },
    },
    inventory: {
      adjustStock: async (id, changeKg) =>
        patchOne(STORAGE_KEYS.products, products(), id, (row) => ({ ...row, stockKg: Math.max(0, Math.round((row.stockKg + changeKg) * 10) / 10) }), "Cut"),
    },
    orders: {
      list: async () => [...orders()].sort((a, b) => b.placedAt.localeCompare(a.placedAt)),
      find: async (orderId, mobile) => {
        await wait();
        const id = orderId.trim().toLowerCase();
        const phone = normalizeMobile(mobile);
        return orders().find((order) => order.id.toLowerCase() === id && normalizeMobile(order.mobile) === phone) ?? null;
      },
      place: async (input) => {
        await wait(800);
        if (input.items.length === 0) throw new ServiceError("Your basket is empty.");
        const catalog = products();
        const area = areas().find((row) => row.name === input.address.area);
        if (!area) throw new ServiceError("Choose a delivery area.");
        if (!area.active) throw new ServiceError(`We're not delivering to ${area.name} right now.`);
        const lines = input.items.map((item) => {
          const product = catalog.find((row) => row.id === item.productId);
          if (!product || !product.available) throw new ServiceError(`${product?.name ?? "An item"} is no longer available.`);
          return { product, item };
        });
        for (const { product } of lines) {
          const needKg = input.items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + (item.grams * item.quantity) / 1000, 0);
          if (needKg > product.stockKg) throw new ServiceError(`Only ${product.stockKg} kg of ${product.name} is left. Please reduce the quantity.`);
        }
        const subtotal = cartSubtotal(input.items, catalog);
        if (subtotal < area.minOrder) throw new ServiceError(`The minimum order for ${area.name} is ₹${area.minOrder}.`);
        const deliveryFee = deliveryCharge(subtotal, area.deliveryFee);
        const existing = orders();
        const now = new Date().toISOString();
        const order: Order = {
          id: newOrderId(existing),
          customerName: input.customerName.trim(),
          mobile: normalizeMobile(input.mobile),
          alternateMobile: normalizeMobile(input.alternateMobile),
          address: input.address,
          items: lines.map(({ product, item }) => ({ productId: product.id, name: product.name, grams: item.grams, quantity: item.quantity, price: itemPrice(product, item.grams, item.quantity) })),
          subtotal,
          deliveryFee,
          total: subtotal + deliveryFee,
          paymentMethod: input.paymentMethod,
          status: "Order Placed",
          placedAt: now,
          estimatedMinutes: area.etaMinutes,
          history: [{ status: "Order Placed", at: now }],
        };
        save(STORAGE_KEYS.orders, [order, ...existing]);
        save(
          STORAGE_KEYS.products,
          catalog.map((product) => {
            const usedKg = input.items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + (item.grams * item.quantity) / 1000, 0);
            return usedKg ? { ...product, stockKg: Math.max(0, Math.round((product.stockKg - usedKg) * 10) / 10) } : product;
          }),
        );
        return order;
      },
      updateStatus: async (orderId, status: OrderStatus) => {
        await wait(250);
        return patchOrder(orderId, (order) => {
          if (order.status === "Delivered" || order.status === "Cancelled") throw new ServiceError(`Order is already ${order.status.toLowerCase()}.`);
          if (status !== "Cancelled" && ORDER_STAGES.indexOf(status) <= ORDER_STAGES.indexOf(order.status)) throw new ServiceError("Orders can only move forward.");
          if (status === "Out for Delivery" && !order.riderId) throw new ServiceError("Assign a rider before sending it out.");
          return { ...order, status, history: [...order.history, { status, at: new Date().toISOString() }] };
        });
      },
      assignRider: async (orderId, riderId) => {
        await wait(250);
        if (riderId && !riders().some((rider) => rider.id === riderId)) throw new ServiceError("Rider not found.");
        return patchOrder(orderId, (order) => {
          if (order.status === "Out for Delivery" || order.status === "Delivered" || order.status === "Cancelled") throw new ServiceError("This order can't be reassigned now.");
          return { ...order, riderId: riderId ?? undefined, riderAccepted: false };
        });
      },
      acceptAssignment: async (orderId, riderId) => {
        await wait(250);
        return patchOrder(orderId, (order) => {
          if (order.riderId !== riderId) throw new ServiceError("This order isn't assigned to you.");
          return { ...order, riderAccepted: true };
        });
      },
    },
    areas: {
      list: async () => areas(),
      add: async (input) => {
        await wait(250);
        const name = input.name.trim();
        if (!name) throw new ServiceError("Give the area a name.");
        if (!/^\d{6}$/.test(input.pincode)) throw new ServiceError("Pincode must be 6 digits.");
        const rows = areas();
        if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase())) throw new ServiceError(`${name} is already on the list.`);
        const area: DeliveryArea = { ...input, name, id: slugify(name), active: true };
        save(STORAGE_KEYS.areas, [...rows, area]);
        return area;
      },
      update: async (id, patch) => patchOne(STORAGE_KEYS.areas, areas(), id, (row) => ({ ...row, ...patch }), "Area"),
    },
    riders: {
      list: async () => riders(),
      update: async (id, patch) => patchOne(STORAGE_KEYS.riders, riders(), id, (row) => ({ ...row, ...patch }), "Rider"),
    },
    authentication: {
      currentSession: async () => readJson<StaffSession | null>(storage(), STORAGE_KEYS.session, () => null),
      signIn: async (role, email, password) => {
        await wait(600);
        const account = demoStaffAccounts.find((row) => row.email === email.trim().toLowerCase() && row.password === password);
        if (!account) throw new ServiceError("That email and password don't match. Check them and try again.");
        if (account.role !== role) throw new ServiceError(role === "admin" ? "This is a delivery partner account. Use the delivery sign-in instead." : "This is a shop admin account. Use the admin sign-in instead.");
        const session: StaffSession = { role: account.role, email: account.email, name: account.name, riderId: account.riderId };
        save(STORAGE_KEYS.session, session);
        return session;
      },
      signOut: async () => {
        storage().removeItem(STORAGE_KEYS.session);
      },
    },
  };
}

