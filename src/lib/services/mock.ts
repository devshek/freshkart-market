// Explicit browser demo of the FreshKart API. It persists locally and enforces the same
// business rules a backend should enforce. It is never represented as live shop data.
import { demoStaffAccounts, seedAreas, seedCategories, seedOrders, seedProducts, seedRiders, seedSettings, categoryImage } from "@/lib/mock-data";
import {
  amountDue,
  cartSubtotal,
  deliveryCharge,
  isActiveOrder,
  itemPrice,
  normalizeMobile,
  paymentStatusFor,
  slugify,
  ORDER_STAGES,
  type Category,
  type DeliveryArea,
  type Order,
  type OrderStatus,
  type Product,
  type Rider,
  type ShopServices,
  type StaffSession,
  type StockAdjustment,
  type StoreSettings,
} from "@/lib/shop-domain";

export const STORAGE_KEYS = {
  products: "freshkart-products-v2",
  categories: "freshkart-categories-v1",
  orders: "freshkart-orders-v2",
  areas: "freshkart-areas-v2",
  riders: "freshkart-riders-v2",
  settings: "freshkart-settings-v1",
  stockHistory: "freshkart-stock-history-v1",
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
    // A corrupted demo entry falls back to its seed.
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
  const latency = options.latencyMs ?? 350;
  const wait = (ms = latency) => (ms > 0 ? new Promise<void>((resolve) => setTimeout(resolve, ms)) : Promise.resolve());

  const products = () => readJson<Product[]>(storage(), STORAGE_KEYS.products, seedProducts);
  const categories = () => readJson<Category[]>(storage(), STORAGE_KEYS.categories, seedCategories).sort((a, b) => a.displayOrder - b.displayOrder);
  const orders = () => readJson<Order[]>(storage(), STORAGE_KEYS.orders, () => seedOrders());
  const areas = () => readJson<DeliveryArea[]>(storage(), STORAGE_KEYS.areas, seedAreas);
  const riders = () => readJson<Rider[]>(storage(), STORAGE_KEYS.riders, seedRiders);
  const settings = () => readJson<StoreSettings>(storage(), STORAGE_KEYS.settings, seedSettings);
  const stockHistory = () => readJson<StockAdjustment[]>(storage(), STORAGE_KEYS.stockHistory, () => []);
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

  function riderOrder(orderId: string, riderId: string): Order {
    const order = orders().find((row) => row.id === orderId);
    if (!order || order.riderId !== riderId) throw new ServiceError("This order isn't assigned to you.");
    return order;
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
        if (input.stockKg < 0) throw new ServiceError("Stock cannot be negative.");
        const rows = products();
        let id = slugify(name) || "cut";
        while (rows.some((row) => row.id === id)) id = `${id}-${rows.length}`;
        const product: Product = { ...input, name, id, image: input.image.trim() || categoryImage(input.category) };
        save(STORAGE_KEYS.products, [...rows, product]);
        if (input.stockKg > 0) {
          save(STORAGE_KEYS.stockHistory, [{ id: `stock-${Date.now()}`, productId: id, changeKg: input.stockKg, resultingKg: input.stockKg, reason: "Opening stock", at: new Date().toISOString() }, ...stockHistory()]);
        }
        return product;
      },
      update: async (id, patch) => {
        if (patch.pricePerKg !== undefined && patch.pricePerKg <= 0) throw new ServiceError("Price per kg must be more than zero.");
        return patchOne(STORAGE_KEYS.products, products(), id, (row) => ({ ...row, ...patch }), "Cut");
      },
      remove: async (id) => {
        await wait(200);
        // Archive rather than delete so old order lines and reports retain their meaning.
        patchOne(STORAGE_KEYS.products, products(), id, (row) => ({ ...row, available: false }), "Cut");
      },
    },
    categories: {
      list: async () => categories(),
      add: async (input) => {
        await wait(200);
        const name = input.name.trim();
        if (!name) throw new ServiceError("Give the category a name.");
        const rows = categories();
        if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase())) throw new ServiceError("That category already exists.");
        let id = slugify(name);
        while (rows.some((row) => row.id === id)) id = `${id}-${rows.length}`;
        const category: Category = { ...input, name, id, displayOrder: rows.length + 1, image: input.image.trim() || categoryImage(name) };
        save(STORAGE_KEYS.categories, [...rows, category]);
        return category;
      },
      update: async (id, patch) => patchOne(STORAGE_KEYS.categories, categories(), id, (row) => ({ ...row, ...patch }), "Category"),
    },
    inventory: {
      adjustStock: async (id, changeKg, reason = "Manual adjustment") => {
        if (!Number.isFinite(changeKg) || changeKg === 0) throw new ServiceError("Enter a stock adjustment other than zero.");
        const updated = patchOne(STORAGE_KEYS.products, products(), id, (row) => {
          const stockKg = Math.round((row.stockKg + changeKg) * 10) / 10;
          if (stockKg < 0) throw new ServiceError(`Only ${row.stockKg} kg is available to remove.`);
          return { ...row, stockKg };
        }, "Cut");
        const event: StockAdjustment = { id: `stock-${Date.now()}-${Math.floor(Math.random() * 1000)}`, productId: id, changeKg, resultingKg: updated.stockKg, reason: reason.trim() || "Manual adjustment", at: new Date().toISOString() };
        save(STORAGE_KEYS.stockHistory, [event, ...stockHistory()].slice(0, 100));
        return updated;
      },
      history: async () => stockHistory(),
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
        await wait(700);
        if (input.items.length === 0) throw new ServiceError("Your basket is empty.");
        const catalog = products();
        const area = areas().find((row) => row.name === input.address.area);
        if (!area) throw new ServiceError("Choose a delivery area.");
        if (!area.active) throw new ServiceError(`We're not delivering to ${area.name} right now.`);
        if (input.address.pincode !== area.pincode) throw new ServiceError(`${area.name} uses pincode ${area.pincode}. Please check the address.`);
        const lines = input.items.map((item) => {
          const product = catalog.find((row) => row.id === item.productId);
          if (!product || !product.available) throw new ServiceError(`${product?.name ?? "An item"} is no longer available.`);
          if (!Number.isInteger(item.grams) || item.grams < 250 || item.grams % 250 !== 0 || item.quantity < 1) throw new ServiceError("Choose a valid weight and quantity.");
          return { product, item };
        });
        for (const { product } of lines) {
          const needKg = input.items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + (item.grams * item.quantity) / 1000, 0);
          if (needKg > product.stockKg) throw new ServiceError(`Only ${product.stockKg} kg of ${product.name} is left. Please reduce the quantity.`);
        }
        const subtotal = cartSubtotal(input.items, catalog);
        if (subtotal < area.minOrder) throw new ServiceError(`The minimum order for ${area.name} is ₹${area.minOrder}.`);
        const deliveryFee = deliveryCharge(subtotal, area.deliveryFee, settings().freeDeliveryThreshold);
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
          paymentStatus: "Pending",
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
        await wait(200);
        return patchOrder(orderId, (order) => {
          if (!isActiveOrder(order)) throw new ServiceError(`Order is already ${order.status.toLowerCase()}.`);
          const currentIndex = order.status === "Cancelled" ? -1 : ORDER_STAGES.indexOf(order.status);
          if (status !== "Cancelled" && ORDER_STAGES.indexOf(status) <= currentIndex) throw new ServiceError("Orders can only move forward.");
          if (status === "Out for Delivery" && !order.riderId) throw new ServiceError("Assign a rider before sending it out.");
          return { ...order, status, history: [...order.history, { status, at: new Date().toISOString() }] };
        });
      },
      assignRider: async (orderId, riderId) => {
        await wait(200);
        if (riderId && !riders().some((rider) => rider.id === riderId && rider.onDuty)) throw new ServiceError("Choose an active delivery partner.");
        return patchOrder(orderId, (order) => {
          if (order.status === "Out for Delivery" || !isActiveOrder(order)) throw new ServiceError("This order can't be reassigned now.");
          return { ...order, riderId: riderId ?? undefined, riderAccepted: false, pickedUp: false };
        });
      },
      acceptAssignment: async (orderId, riderId) => {
        await wait(200);
        return patchOrder(orderId, (order) => {
          riderOrder(orderId, riderId);
          if (!isActiveOrder(order)) throw new ServiceError("This delivery is no longer active.");
          return { ...order, riderAccepted: true };
        });
      },
      confirmPickup: async (orderId, riderId) => {
        await wait(200);
        return patchOrder(orderId, (order) => {
          riderOrder(orderId, riderId);
          if (order.status !== "Ready for Pickup") throw new ServiceError("The shop hasn't marked this order ready yet.");
          if (!order.riderAccepted) throw new ServiceError("Accept the assignment first.");
          return { ...order, pickedUp: true };
        });
      },
      markOutForDelivery: async (orderId, riderId) => {
        await wait(200);
        return patchOrder(orderId, (order) => {
          riderOrder(orderId, riderId);
          if (order.status !== "Ready for Pickup" || !order.pickedUp) throw new ServiceError("Confirm pickup before starting the delivery.");
          const now = new Date().toISOString();
          return { ...order, status: "Out for Delivery", history: [...order.history, { status: "Out for Delivery", at: now }] };
        });
      },
      completeDelivery: async (orderId, riderId, collection) => {
        await wait(250);
        if (collection.amount <= 0) throw new ServiceError("Enter the amount collected, or report a failed delivery.");
        return patchOrder(orderId, (order) => {
          riderOrder(orderId, riderId);
          if (order.status !== "Out for Delivery") throw new ServiceError("Start the delivery before collecting payment.");
          if (collection.amount > order.total) throw new ServiceError(`Collection cannot be more than the ₹${order.total} order total.`);
          const now = new Date().toISOString();
          return {
            ...order,
            status: "Delivered",
            collectionMethod: collection.method,
            amountCollected: collection.amount,
            paymentStatus: paymentStatusFor(order, collection.amount),
            history: [...order.history, { status: "Delivered", at: now }],
          };
        });
      },
      failDelivery: async (orderId, riderId, reason) => {
        await wait(200);
        if (reason.trim().length < 3) throw new ServiceError("Choose or enter a reason for the failed delivery.");
        return patchOrder(orderId, (order) => {
          riderOrder(orderId, riderId);
          if (!isActiveOrder(order)) throw new ServiceError("This delivery is already closed.");
          const now = new Date().toISOString();
          return { ...order, status: "Cancelled", failureReason: reason.trim(), history: [...order.history, { status: "Cancelled", at: now }] };
        });
      },
    },
    areas: {
      list: async () => areas(),
      add: async (input) => {
        await wait(200);
        const name = input.name.trim();
        if (!name) throw new ServiceError("Give the area a name.");
        if (!/^\d{6}$/.test(input.pincode)) throw new ServiceError("Pincode must be 6 digits.");
        if (input.deliveryFee < 0 || input.minOrder < 0 || input.etaMinutes < 5) throw new ServiceError("Check the fee, minimum order and estimate.");
        const rows = areas();
        if (rows.some((row) => row.name.toLowerCase() === name.toLowerCase() || row.pincode === input.pincode)) throw new ServiceError("That area or pincode is already on the list.");
        const area: DeliveryArea = { ...input, name, id: slugify(name), active: true };
        save(STORAGE_KEYS.areas, [...rows, area]);
        return area;
      },
      update: async (id, patch) => patchOne(STORAGE_KEYS.areas, areas(), id, (row) => ({ ...row, ...patch }), "Area"),
    },
    riders: {
      list: async () => riders(),
      add: async (input) => {
        await wait(200);
        const name = input.name.trim();
        const phone = normalizeMobile(input.phone);
        if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) throw new ServiceError("Enter a name and a valid 10-digit mobile number.");
        const rows = riders();
        if (rows.some((row) => normalizeMobile(row.phone) === phone)) throw new ServiceError("A rider with that mobile number already exists.");
        const rider: Rider = { ...input, name, phone, id: `rider-${slugify(name)}-${rows.length + 1}` };
        save(STORAGE_KEYS.riders, [...rows, rider]);
        return rider;
      },
      update: async (id, patch) => patchOne(STORAGE_KEYS.riders, riders(), id, (row) => ({ ...row, ...patch, phone: patch.phone ? normalizeMobile(patch.phone) : row.phone }), "Rider"),
    },
    settings: {
      get: async () => settings(),
      update: async (patch) => {
        await wait(200);
        if ((patch.freeDeliveryThreshold ?? 1) < 0 || (patch.defaultDeliveryFee ?? 1) < 0 || (patch.defaultMinOrder ?? 1) < 0) throw new ServiceError("Delivery values cannot be negative.");
        const updated = { ...settings(), ...patch };
        save(STORAGE_KEYS.settings, updated);
        return updated;
      },
    },
    authentication: {
      currentSession: async () => readJson<StaffSession | null>(storage(), STORAGE_KEYS.session, () => null),
      signIn: async (role, email, password) => {
        await wait(450);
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
