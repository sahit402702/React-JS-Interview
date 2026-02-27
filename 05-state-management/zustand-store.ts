/**
 * ============================================
 * ZUSTAND — Simple, scalable state management
 * ============================================
 *
 * Zustand is a lightweight state management library.
 * No providers, no boilerplate, just a store.
 *
 * npm install zustand
 */

import { create } from "zustand";
import { devtools, persist, subscribeWithSelector } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

// ─────────────────────────────────────────────
// 1. BASIC STORE
// ─────────────────────────────────────────────

interface CounterStore {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  incrementBy: (amount: number) => void;
}

const useCounterStore = create<CounterStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
  incrementBy: (amount) => set((state) => ({ count: state.count + amount })),
}));

/**
 * Usage:
 * ```tsx
 * function Counter() {
 *   const count = useCounterStore((state) => state.count);
 *   const increment = useCounterStore((state) => state.increment);
 *
 *   return <button onClick={increment}>{count}</button>;
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 2. ASYNC ACTIONS
// ─────────────────────────────────────────────

interface User {
  id: string;
  name: string;
  email: string;
}

interface UserStore {
  users: User[];
  loading: boolean;
  error: string | null;
  fetchUsers: () => Promise<void>;
  addUser: (user: User) => void;
  removeUser: (id: string) => void;
}

const useUserStore = create<UserStore>((set, get) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    set({ loading: true, error: null });
    try {
      const response = await fetch("/api/users");
      const users = await response.json();
      set({ users, loading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to fetch",
        loading: false,
      });
    }
  },

  addUser: (user) =>
    set((state) => ({ users: [...state.users, user] })),

  removeUser: (id) =>
    set((state) => ({
      users: state.users.filter((u) => u.id !== id),
    })),
}));

// ─────────────────────────────────────────────
// 3. SLICES PATTERN (Modular stores)
// ─────────────────────────────────────────────

/**
 * Split large stores into logical slices:
 *
 * ┌───────────────────────────────────────┐
 * │           Combined Store              │
 * │  ┌──────────┐  ┌──────────────────┐  │
 * │  │ AuthSlice│  │   CartSlice      │  │
 * │  │ user     │  │   items          │  │
 * │  │ login()  │  │   addToCart()    │  │
 * │  │ logout() │  │   removeItem()  │  │
 * │  └──────────┘  └──────────────────┘  │
 * │  ┌──────────────────────────────────┐ │
 * │  │        UISlice                   │ │
 * │  │  theme, sidebarOpen, modal       │ │
 * │  └──────────────────────────────────┘ │
 * └───────────────────────────────────────┘
 */

// Auth slice
interface AuthSlice {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
}

const createAuthSlice = (
  set: any
): AuthSlice => ({
  user: null,
  isAuthenticated: false,
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
});

// Cart slice
interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartSlice {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalPrice: () => number;
}

const createCartSlice = (
  set: any,
  get: any
): CartSlice => ({
  items: [],
  addItem: (item) =>
    set((state: { items: CartItem[] }) => {
      const existing = state.items.find((i) => i.id === item.id);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { items: [...state.items, { ...item, quantity: 1 }] };
    }),
  removeItem: (id) =>
    set((state: { items: CartItem[] }) => ({
      items: state.items.filter((i) => i.id !== id),
    })),
  clearCart: () => set({ items: [] }),
  totalPrice: () =>
    get().items.reduce(
      (sum: number, item: CartItem) => sum + item.price * item.quantity,
      0
    ),
});

// Combined store
type AppStore = AuthSlice & CartSlice;

const useAppStore = create<AppStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...createAuthSlice(set),
        ...createCartSlice(set, get),
      }),
      { name: "app-store" }
    )
  )
);

// ─────────────────────────────────────────────
// 4. SELECTORS (Prevent unnecessary re-renders)
// ─────────────────────────────────────────────

/**
 * ❌ BAD: Component re-renders when ANY store value changes
 * const store = useAppStore();
 *
 * ✅ GOOD: Only re-renders when selected value changes
 * const user = useAppStore((state) => state.user);
 * const itemCount = useAppStore((state) => state.items.length);
 */

// Derived selectors
const selectCartItemCount = (state: AppStore) =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

const selectIsLoggedIn = (state: AppStore) => state.isAuthenticated;

/**
 * Usage:
 * ```tsx
 * function CartBadge() {
 *   const count = useAppStore(selectCartItemCount);
 *   return <span className="badge">{count}</span>;
 * }
 * ```
 */

export {
  useCounterStore,
  useUserStore,
  useAppStore,
  selectCartItemCount,
  selectIsLoggedIn,
};
