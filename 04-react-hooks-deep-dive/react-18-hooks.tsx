/**
 * ============================================
 * REACT 18+ HOOKS — New Hooks Deep Dive
 * ============================================
 *
 * useTransition, useDeferredValue, useId,
 * useSyncExternalStore — with real interview
 * examples from UK MNCs.
 */

import React, {
  useState,
  useTransition,
  useDeferredValue,
  useId,
  useSyncExternalStore,
  useMemo,
  useCallback,
  memo,
  Suspense,
} from "react";

// ─────────────────────────────────────────────
// 1. useTransition — Non-Urgent State Updates
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What is useTransition and when would you use it?"
 *
 * useTransition marks a state update as NON-URGENT (a "transition").
 * React can interrupt it to handle more urgent updates (typing, clicking).
 *
 * KEY INSIGHT: It doesn't make the update faster — it makes the UI
 * remain responsive WHILE the slow update happens in the background.
 *
 * Real use cases:
 * - Filtering a large list while user types
 * - Navigating between tabs with heavy content
 * - Searching with complex client-side filtering
 */

// ── Example 1: Search with Transition ──

function generateItems(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
    category: ["Electronics", "Books", "Clothing", "Food"][i % 4],
  }));
}

const LARGE_LIST = generateItems(10_000);

function SearchWithTransition() {
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

  // This is the "transitioned" state — updates are deferred
  const [filteredItems, setFilteredItems] = useState(LARGE_LIST);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // URGENT: Update the input immediately (user sees their typing)
    setQuery(value);

    // NON-URGENT: Filter the list in the background
    startTransition(() => {
      const filtered = LARGE_LIST.filter(
        (item) =>
          item.name.toLowerCase().includes(value.toLowerCase()) ||
          item.category.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredItems(filtered);
    });
  };

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={handleSearch}
        placeholder="Search 10,000 items..."
      />
      {isPending && <p>Filtering...</p>}
      <p>{filteredItems.length} results</p>
      {/* Render list... */}
    </div>
  );
}

// ── Example 2: Tab Navigation with Transition ──

function TabsWithTransition() {
  const [activeTab, setActiveTab] = useState("posts");
  const [isPending, startTransition] = useTransition();

  const handleTabClick = (tab: string) => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  return (
    <div>
      <nav>
        {["posts", "comments", "analytics"].map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabClick(tab)}
            style={{
              fontWeight: activeTab === tab ? "bold" : "normal",
              opacity: isPending ? 0.6 : 1,
            }}
          >
            {tab}
          </button>
        ))}
      </nav>
      {/* Each tab renders heavy content */}
      {/* The transition keeps previous tab visible until new one is ready */}
      <div style={{ opacity: isPending ? 0.7 : 1 }}>
        <p>Active: {activeTab}</p>
      </div>
    </div>
  );
}

/**
 * useTransition vs setTimeout:
 * ┌──────────────────────┬──────────────────────────────────────┐
 * │ setTimeout           │ useTransition                        │
 * ├──────────────────────┼──────────────────────────────────────┤
 * │ Delays execution     │ Starts immediately, can be           │
 * │ by fixed time        │ interrupted by urgent updates        │
 * │                      │                                      │
 * │ Not aware of React   │ Integrated with React scheduler      │
 * │                      │                                      │
 * │ Can cause jank if    │ React yields to browser between      │
 * │ update is still slow │ renders (time-slicing)               │
 * │                      │                                      │
 * │ No loading state     │ isPending gives loading feedback     │
 * └──────────────────────┴──────────────────────────────────────┘
 */

// ─────────────────────────────────────────────
// 2. useDeferredValue — Deferred Rendering
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What is useDeferredValue?"
 *
 * useDeferredValue defers re-rendering a part of the UI.
 * It's similar to debouncing but smarter — React controls
 * the timing based on device capability.
 *
 * Use when:
 * - You receive a prop you can't control (can't use startTransition)
 * - You want to show stale data while new data renders
 *
 * It's like useTransition for VALUES instead of SETTERS.
 */

// ── Example: Deferred Search Results ──

function SearchResults({ query }: { query: string }) {
  // Expensive filtering
  const results = useMemo(() => {
    return LARGE_LIST.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [query]);

  return (
    <ul>
      {results.slice(0, 100).map((item) => (
        <li key={item.id}>{item.name}</li>
      ))}
    </ul>
  );
}

const MemoizedSearchResults = memo(SearchResults);

function DeferredSearchExample() {
  const [query, setQuery] = useState("");

  // deferredQuery lags behind query during heavy renders
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type to search..."
      />
      {/* Input stays responsive because deferredQuery updates later */}
      <div style={{ opacity: isStale ? 0.5 : 1, transition: "opacity 0.2s" }}>
        <MemoizedSearchResults query={deferredQuery} />
      </div>
    </div>
  );
}

/**
 * useTransition vs useDeferredValue:
 * ┌───────────────────────┬──────────────────────────────────────┐
 * │ useTransition         │ useDeferredValue                     │
 * ├───────────────────────┼──────────────────────────────────────┤
 * │ Wraps the setState    │ Wraps a value                        │
 * │ You control the       │ You can't control the state setter   │
 * │ state setter          │ (e.g., a prop from parent)           │
 * │                       │                                      │
 * │ Returns [isPending,   │ Returns deferred value               │
 * │ startTransition]      │ Compare with original for isStale    │
 * │                       │                                      │
 * │ Use when you OWN      │ Use when you RECEIVE the value       │
 * │ the state             │ (props, context)                     │
 * └───────────────────────┴──────────────────────────────────────┘
 *
 * Both require the child to be memoized (React.memo) to actually
 * skip re-rendering with the stale value.
 */

// ─────────────────────────────────────────────
// 3. useId — Unique IDs for Accessibility
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you generate unique IDs in React?"
 *
 * Problem: IDs must be unique across the entire page.
 * With SSR, IDs must match between server and client.
 * Math.random() or counters don't work with SSR (hydration mismatch).
 *
 * useId generates stable, unique IDs that are consistent
 * between server and client renders.
 */

function FormField({
  label,
  type = "text",
  error,
}: {
  label: string;
  type?: string;
  error?: string;
}) {
  const id = useId();
  const inputId = `${id}-input`;
  const errorId = `${id}-error`;
  const descriptionId = `${id}-description`;

  return (
    <div>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        type={type}
        aria-describedby={error ? errorId : descriptionId}
        aria-invalid={!!error}
      />
      {error && (
        <p id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Usage: Multiple FormFields on the same page get unique IDs:
 *
 * <FormField label="Email" type="email" />
 * <FormField label="Password" type="password" />
 *
 * Generates: :r0:-input, :r0:-error, :r1:-input, :r1:-error
 * These IDs are stable across server and client.
 *
 * ⚠️ DO NOT use useId for list keys. Use data IDs instead.
 * ⚠️ useId returns a string that includes colons — fine for
 *     HTML id but not for CSS selectors (escape with \\:).
 */

// ── Multiple IDs for complex components ──

function ComboboxField({ label, options }: { label: string; options: string[] }) {
  const id = useId();

  return (
    <div>
      <label id={`${id}-label`}>{label}</label>
      <input
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-controls={`${id}-listbox`}
        aria-expanded="false"
      />
      <ul id={`${id}-listbox`} role="listbox" aria-labelledby={`${id}-label`}>
        {options.map((opt, i) => (
          <li key={opt} id={`${id}-option-${i}`} role="option">
            {opt}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─────────────────────────────────────────────
// 4. useSyncExternalStore — External State
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What is useSyncExternalStore?"
 *
 * It's a hook for subscribing to EXTERNAL state sources
 * (not React state). Ensures consistent reads during
 * concurrent rendering (React 18).
 *
 * Use cases:
 * - Browser APIs (online status, window size, localStorage)
 * - Third-party state libraries (Redux, Zustand internally use this)
 * - WebSocket data
 * - Shared state between micro-frontends
 *
 * Why not just useEffect + useState?
 * In concurrent mode, useEffect can cause "tearing" — different
 * components reading different values from the same source in
 * the same render. useSyncExternalStore prevents this.
 */

// ── Example 1: Online Status ──

function useOnlineStatus() {
  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener("online", callback);
    window.addEventListener("offline", callback);
    return () => {
      window.removeEventListener("online", callback);
      window.removeEventListener("offline", callback);
    };
  }, []);

  const getSnapshot = useCallback(() => navigator.onLine, []);

  // For SSR — server always assumes online
  const getServerSnapshot = useCallback(() => true, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function OnlineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <div>
      Status: {isOnline ? "🟢 Online" : "🔴 Offline"}
    </div>
  );
}

// ── Example 2: Window Size ──

function useWindowSize() {
  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener("resize", callback);
    return () => window.removeEventListener("resize", callback);
  }, []);

  const getSnapshot = useCallback(
    () => ({ width: window.innerWidth, height: window.innerHeight }),
    []
  );

  // This won't work because getSnapshot must return a stable reference
  // for useSyncExternalStore to know if the value changed.
  // Fix: serialize to string, or use a store pattern.

  // Better approach: store as string, parse in component
  const getSnapshotString = useCallback(
    () => `${window.innerWidth}x${window.innerHeight}`,
    []
  );

  const sizeString = useSyncExternalStore(subscribe, getSnapshotString);
  const [width, height] = sizeString.split("x").map(Number);

  return { width, height };
}

// ── Example 3: Create a Generic External Store ──

function createStore<T>(initialState: T) {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState: (newState: T | ((prev: T) => T)) => {
      state =
        typeof newState === "function"
          ? (newState as (prev: T) => T)(state)
          : newState;
      listeners.forEach((l) => l());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

// Usage:
const counterStore = createStore({ count: 0 });

function useStore<T>(store: ReturnType<typeof createStore<T>>) {
  return useSyncExternalStore(store.subscribe, store.getState);
}

function CounterA() {
  const { count } = useStore(counterStore);
  return (
    <div>
      <p>Counter A: {count}</p>
      <button onClick={() => counterStore.setState((s) => ({ count: s.count + 1 }))}>
        +
      </button>
    </div>
  );
}

function CounterB() {
  const { count } = useStore(counterStore);
  return <p>Counter B sees: {count}</p>;
  // Both components stay in sync — no tearing
}

/**
 * INTERVIEW QUESTION: "How does Zustand use useSyncExternalStore?"
 *
 * Zustand v4+ uses useSyncExternalStore internally:
 * - The store is an external state object
 * - subscribe() notifies React of changes
 * - getSnapshot() returns the current state
 * - Selectors prevent unnecessary re-renders:
 *
 *   const count = useStore(state => state.count);
 *   // Only re-renders when `count` changes, not other state
 */

// ─────────────────────────────────────────────
// 5. React 19 Preview Hooks (Upcoming)
// ─────────────────────────────────────────────

/**
 * These are NOT yet stable but commonly asked about in interviews:
 *
 * useOptimistic (React 19):
 * - Similar to optimistic updates with React Query
 * - Shows optimistic state while async action is pending
 *
 * const [optimisticMessages, addOptimisticMessage] = useOptimistic(
 *   messages,
 *   (state, newMessage) => [...state, { ...newMessage, sending: true }]
 * );
 *
 * useFormStatus (React 19):
 * - Access parent <form> submission state from child components
 * - const { pending, data, method, action } = useFormStatus();
 *
 * use() (React 19):
 * - Read a promise or context inside render (not a hook per se)
 * - Can be called conditionally, inside loops
 * - const data = use(fetchPromise);  // Suspends until resolved
 * - const theme = use(ThemeContext);  // Like useContext but conditional
 *
 * useActionState (React 19):
 * - Manage form state with server actions
 * - const [state, formAction] = useActionState(serverAction, initialState);
 */

// ─────────────────────────────────────────────
// 6. HOOKS RULES & GOTCHAS SUMMARY
// ─────────────────────────────────────────────

/**
 * Rules of Hooks:
 * 1. Only call hooks at the TOP LEVEL (no if/loops/nested functions)
 * 2. Only call hooks from React function components or custom hooks
 * 3. Custom hooks MUST start with "use" (useXxx)
 *
 * Why these rules?
 * React tracks hooks by CALL ORDER. If hooks are conditional,
 * the order can change between renders, causing bugs.
 *
 * Common Mistakes:
 *
 * ❌ if (condition) { useState(0); }        // Conditional hook
 * ❌ items.forEach(() => { useEffect(...) }) // Hook in loop
 * ❌ function helper() { useState(0); }      // Not a component/hook
 *
 * ✅ const [value, setValue] = useState(condition ? 1 : 0);
 * ✅ useEffect(() => { if (condition) { ... } }, [condition]);
 *
 * Stale Closure Pitfall:
 * useEffect(() => {
 *   const timer = setInterval(() => {
 *     setCount(count + 1); // ❌ Stale! Uses initial count forever
 *   }, 1000);
 *   return () => clearInterval(timer);
 * }, []); // Empty deps = closure captures initial count
 *
 * Fix:
 * setCount(c => c + 1); // ✅ Functional update, always has latest
 */

export {
  SearchWithTransition,
  TabsWithTransition,
  DeferredSearchExample,
  FormField,
  ComboboxField,
  OnlineIndicator,
  CounterA,
  CounterB,
  createStore,
};
