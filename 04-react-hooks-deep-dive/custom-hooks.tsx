/**
 * ============================================
 * CUSTOM HOOKS — Deep Dive
 * ============================================
 *
 * Custom hooks extract reusable stateful logic.
 * They are just functions that call other hooks.
 * Convention: name starts with "use".
 */

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

// ─────────────────────────────────────────────
// 1. useLocalStorage — Persist state in localStorage
// ─────────────────────────────────────────────

function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const valueToStore =
          value instanceof Function ? value(prev) : value;
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        return valueToStore;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}

// ─────────────────────────────────────────────
// 2. useFetch — Data fetching with loading/error states
// ─────────────────────────────────────────────

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error"));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    const controller = new AbortController();
    fetchData();
    return () => controller.abort();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// ─────────────────────────────────────────────
// 3. useDebounce — Debounce a value
// ─────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Usage:
 * ```tsx
 * function SearchPage() {
 *   const [query, setQuery] = useState('');
 *   const debouncedQuery = useDebounce(query, 300);
 *
 *   useEffect(() => {
 *     if (debouncedQuery) {
 *       searchAPI(debouncedQuery);
 *     }
 *   }, [debouncedQuery]); // Only fires 300ms after user stops typing
 *
 *   return <input value={query} onChange={e => setQuery(e.target.value)} />;
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 4. useToggle — Boolean toggle
// ─────────────────────────────────────────────

function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => setValue((v) => !v), []);
  const setTrue = useCallback(() => setValue(true), []);
  const setFalse = useCallback(() => setValue(false), []);

  return { value, toggle, setTrue, setFalse, setValue } as const;
}

// ─────────────────────────────────────────────
// 5. usePrevious — Track previous value
// ─────────────────────────────────────────────

function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
}

/**
 * Usage:
 * ```tsx
 * function Counter() {
 *   const [count, setCount] = useState(0);
 *   const prevCount = usePrevious(count);
 *
 *   return (
 *     <div>
 *       Now: {count}, Before: {prevCount}
 *     </div>
 *   );
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 6. useOnClickOutside — Detect clicks outside an element
// ─────────────────────────────────────────────

function useOnClickOutside(
  ref: React.RefObject<HTMLElement>,
  handler: (event: MouseEvent | TouchEvent) => void
) {
  useEffect(() => {
    function listener(event: MouseEvent | TouchEvent) {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler(event);
    }

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

// ─────────────────────────────────────────────
// 7. useMediaQuery — Responsive design hook
// ─────────────────────────────────────────────

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    function handleChange(e: MediaQueryListEvent) {
      setMatches(e.matches);
    }

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [query]);

  return matches;
}

/**
 * Usage:
 * ```tsx
 * function ResponsiveLayout() {
 *   const isMobile = useMediaQuery('(max-width: 768px)');
 *   const isDark = useMediaQuery('(prefers-color-scheme: dark)');
 *
 *   return isMobile ? <MobileLayout /> : <DesktopLayout />;
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 8. useIntersectionObserver — Lazy loading / infinite scroll
// ─────────────────────────────────────────────

interface UseIntersectionObserverResult {
  ref: React.RefObject<HTMLElement>;
  isIntersecting: boolean;
}

function useIntersectionObserver(
  options?: IntersectionObserverInit
): UseIntersectionObserverResult {
  const ref = useRef<HTMLElement>(null!);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);

    return () => observer.disconnect();
  }, [options]);

  return { ref, isIntersecting };
}

// ─────────────────────────────────────────────
// 9. useAsync — Generic async operation handler
// ─────────────────────────────────────────────

interface AsyncState<T> {
  status: "idle" | "loading" | "success" | "error";
  data: T | null;
  error: Error | null;
}

function useAsync<T>() {
  const [state, setState] = useState<AsyncState<T>>({
    status: "idle",
    data: null,
    error: null,
  });

  const execute = useCallback(async (promise: Promise<T>) => {
    setState({ status: "loading", data: null, error: null });
    try {
      const data = await promise;
      setState({ status: "success", data, error: null });
      return data;
    } catch (error) {
      const err = error instanceof Error ? error : new Error("Unknown error");
      setState({ status: "error", data: null, error: err });
      throw err;
    }
  }, []);

  return { ...state, execute };
}

/**
 * Usage:
 * ```tsx
 * function SubmitForm() {
 *   const { status, data, error, execute } = useAsync<Response>();
 *
 *   const handleSubmit = async () => {
 *     await execute(fetch('/api/submit', { method: 'POST' }));
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={handleSubmit} disabled={status === 'loading'}>
 *         {status === 'loading' ? 'Submitting...' : 'Submit'}
 *       </button>
 *       {status === 'error' && <p>Error: {error?.message}</p>}
 *       {status === 'success' && <p>Success!</p>}
 *     </div>
 *   );
 * }
 * ```
 */

export {
  useLocalStorage,
  useFetch,
  useDebounce,
  useToggle,
  usePrevious,
  useOnClickOutside,
  useMediaQuery,
  useIntersectionObserver,
  useAsync,
};
