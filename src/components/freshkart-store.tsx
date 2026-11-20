import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { browserStorage, readJson, writeJson, STORAGE_KEYS } from "@/lib/services/mock";
import {
  cartCount,
  shopServices,
  updateCartItem,
  type CartItem,
  type DeliveryArea,
  type Order,
  type Product,
  type Rider,
  type ShopServices,
  type StaffSession,
} from "@/lib/shop";
import { seedAreas, seedProducts } from "@/lib/mock-data";

interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
  areas: DeliveryArea[];
  riders: Rider[];
  orders: Order[];
  session: StaffSession | null;
  cart: CartItem[];
  count: number;
  addItem: (productId: string, grams: number, change?: number) => void;
  removeItem: (productId: string, grams: number) => void;
  clearCart: () => void;
  selectedArea: string;
  setSelectedArea: (area: string) => void;
  myOrderIds: string[];
  rememberOrder: (orderId: string) => void;
  refresh: () => Promise<void>;
  /** Runs a service call, refreshes shared data, and toasts any error. Returns null on failure. */
  run: <T>(action: (services: ShopServices) => Promise<T>, success?: string) => Promise<T | null>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function FreshKartStore({ children }: { children: ReactNode }) {
  // Server render and first client render both start from the static catalog so markup matches;
  // browser-only data (cart, orders, admin edits) loads after hydration.
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [areas, setAreas] = useState<DeliveryArea[]>(seedAreas);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [session, setSession] = useState<StaffSession | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedArea, setSelectedAreaState] = useState("Anna Nagar");
  const [myOrderIds, setMyOrderIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(async () => {
    const [nextProducts, nextAreas, nextRiders, nextOrders, nextSession] = await Promise.all([
      shopServices.products.list(),
      shopServices.areas.list(),
      shopServices.riders.list(),
      shopServices.orders.list(),
      shopServices.authentication.currentSession(),
    ]);
    setProducts(nextProducts);
    setAreas(nextAreas);
    setRiders(nextRiders);
    setOrders(nextOrders);
    setSession(nextSession);
  }, []);

  useEffect(() => {
    const storage = browserStorage();
    setCart(readJson<CartItem[]>(storage, STORAGE_KEYS.cart, () => []));
    setSelectedAreaState(readJson<string>(storage, STORAGE_KEYS.area, () => "Anna Nagar"));
    setMyOrderIds(readJson<string[]>(storage, STORAGE_KEYS.myOrders, () => []));
    void refresh()
      .catch(() => toast.error("We couldn't load the latest shop data. Please refresh."))
      .finally(() => setHydrated(true));

    // Keep tabs in sync: an admin update in one tab shows up on the tracking page in another.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.cart) setCart(readJson<CartItem[]>(storage, STORAGE_KEYS.cart, () => []));
      else if (event.key?.startsWith("freshkart-")) void refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const updateCart = useCallback((change: (current: CartItem[]) => CartItem[]) => {
    setCart((current) => {
      const next = change(current);
      writeJson(browserStorage(), STORAGE_KEYS.cart, next);
      return next;
    });
  }, []);
  const addItem = useCallback(
    (productId: string, grams: number, change = 1) => updateCart((current) => updateCartItem(current, productId, grams, change)),
    [updateCart],
  );
  const removeItem = useCallback(
    (productId: string, grams: number) => updateCart((current) => current.filter((item) => item.productId !== productId || item.grams !== grams)),
    [updateCart],
  );
  const clearCart = useCallback(() => updateCart(() => []), [updateCart]);
  const setSelectedArea = useCallback((area: string) => {
    setSelectedAreaState(area);
    writeJson(browserStorage(), STORAGE_KEYS.area, area);
  }, []);
  const rememberOrder = useCallback((orderId: string) => {
    setMyOrderIds((current) => {
      const next = [orderId, ...current.filter((id) => id !== orderId)].slice(0, 5);
      writeJson(browserStorage(), STORAGE_KEYS.myOrders, next);
      return next;
    });
  }, []);

  const run = useCallback(
    async <T,>(action: (services: ShopServices) => Promise<T>, success?: string): Promise<T | null> => {
      try {
        const result = await action(shopServices);
        await refresh();
        if (success) toast.success(success);
        return result;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
        await refresh().catch(() => undefined);
        return null;
      }
    },
    [refresh],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated, products, areas, riders, orders, session, cart, count: cartCount(cart),
      addItem, removeItem, clearCart, selectedArea, setSelectedArea, myOrderIds, rememberOrder, refresh, run,
    }),
    [hydrated, products, areas, riders, orders, session, cart, addItem, removeItem, clearCart, selectedArea, setSelectedArea, myOrderIds, rememberOrder, refresh, run],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useFreshKartStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useFreshKartStore must be used inside FreshKartStore");
  return value;
}
