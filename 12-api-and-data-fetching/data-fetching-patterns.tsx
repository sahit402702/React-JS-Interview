/**
 * ============================================================
 *  12B — Data Fetching Patterns (without React Query)
 * ============================================================
 *
 * Classic patterns for data fetching using built-in React APIs.
 * Useful when you can't use React Query or want to understand
 * what React Query does under the hood.
 */

import React, { useState, useEffect, useReducer, useCallback, useRef } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. BASIC useEffect + fetch
// ═══════════════════════════════════════════════════════════

/**
 * ❌ NAIVE APPROACH — Common mistakes:
 * - No cleanup / race condition handling
 * - No loading state
 * - No error handling
 */
export function NaiveFetch({ userId }: { userId: string }) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // ❌ This can cause race conditions if userId changes quickly
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(data => setUser(data));
  }, [userId]);

  return <div>{user?.name}</div>;
}

/**
 * ✅ CORRECT APPROACH — with cleanup
 */
export function CorrectFetch({ userId }: { userId: string }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    
    setLoading(true);
    setError(null);

    fetch(`/api/users/${userId}`, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {
        setUser(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err);
          setLoading(false);
        }
      });

    // Cleanup: abort if userId changes before fetch completes
    return () => controller.abort();
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  return <div>{user?.name}</div>;
}

// ═══════════════════════════════════════════════════════════
// 2. CUSTOM useFetch HOOK
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Generic Reusable Fetch Hook
 * ──────────────────────────────────────
 * Extracts the fetch-loading-error pattern into a reusable hook.
 */

interface UseFetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

type FetchAction<T> =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: T }
  | { type: 'FETCH_ERROR'; payload: Error };

function fetchReducer<T>(state: UseFetchState<T>, action: FetchAction<T>): UseFetchState<T> {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { data: action.payload, loading: false, error: null };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
}

export function useFetch<T>(url: string, options?: RequestInit) {
  const [state, dispatch] = useReducer(fetchReducer<T>, {
    data: null,
    loading: true,
    error: null,
  });

  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'FETCH_START' });

    fetch(url, { ...optionsRef.current, signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => dispatch({ type: 'FETCH_SUCCESS', payload: data }))
      .catch(err => {
        if (err.name !== 'AbortError') {
          dispatch({ type: 'FETCH_ERROR', payload: err });
        }
      });

    return () => controller.abort();
  }, [url]);

  return state;
}

// Usage:
function UserList() {
  const { data: users, loading, error } = useFetch<Array<{ id: string; name: string }>>('/api/users');

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  return (
    <ul>
      {users?.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. RACE CONDITION SOLUTIONS
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Race Conditions in Data Fetching
 * ───────────────────────────────────────────
 * When a fast response arrives AFTER a slow response:
 * 
 *   Request A (slow) ────────────────────→ Response A
 *   Request B (fast) ────→ Response B
 *   
 *   Without fix: Shows Response A (wrong!)
 *   With fix:    Shows Response B (correct!)
 */

// Solution 1: AbortController (recommended)
export function useAbortableFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    fetch(url, { signal: controller.signal })
      .then(res => res.json())
      .then(setData)
      .catch(err => {
        if (err.name !== 'AbortError') console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [url]);

  return { data, loading };
}

// Solution 2: Boolean flag (simpler but doesn't cancel network request)
export function useFetchWithFlag<T>(url: string) {
  const [data, setData] = useState<T | null>(null);

  useEffect(() => {
    let isCancelled = false;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (!isCancelled) setData(data);
      });

    return () => { isCancelled = true; };
  }, [url]);

  return data;
}

// Solution 3: Request ID tracking
export function useFetchWithRequestId<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const currentRequestId = ++requestIdRef.current;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        // Only update if this is still the latest request
        if (currentRequestId === requestIdRef.current) {
          setData(data);
        }
      });
  }, [url]);

  return data;
}

// ═══════════════════════════════════════════════════════════
// 4. RETRY WITH EXPONENTIAL BACKOFF
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Retry Pattern
 * ────────────────────────
 * Automatically retry failed requests with increasing delays.
 * 
 *   Attempt 1: immediate
 *   Attempt 2: wait 1 second
 *   Attempt 3: wait 2 seconds
 *   Attempt 4: wait 4 seconds
 *   ...capped at maxDelay
 */
async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  config = { maxRetries: 3, baseDelay: 1000, maxDelay: 10000 }
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      
      if (!response.ok) {
        // Don't retry 4xx errors (client errors)
        if (response.status >= 400 && response.status < 500) {
          throw new Error(`Client error: ${response.status}`);
        }
        throw new Error(`Server error: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      lastError = error as Error;

      if (attempt < config.maxRetries) {
        const delay = Math.min(
          config.baseDelay * Math.pow(2, attempt),
          config.maxDelay
        );
        // Add jitter to prevent thundering herd
        const jitter = delay * (0.5 + Math.random() * 0.5);
        await new Promise(resolve => setTimeout(resolve, jitter));
      }
    }
  }

  throw lastError!;
}

// Hook version
export function useFetchWithRetry<T>(url: string, maxRetries = 3) {
  const [state, setState] = useState<{
    data: T | null;
    loading: boolean;
    error: Error | null;
    retryCount: number;
  }>({
    data: null,
    loading: true,
    error: null,
    retryCount: 0,
  });

  const fetchData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchWithRetry<T>(url, {}, { maxRetries, baseDelay: 1000, maxDelay: 10000 });
      setState({ data, loading: false, error: null, retryCount: 0 });
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error as Error,
        retryCount: prev.retryCount + 1,
      }));
    }
  }, [url, maxRetries]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, retry: fetchData };
}

// ═══════════════════════════════════════════════════════════
// 5. REQUEST DEDUPLICATION
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Request Deduplication
 * ────────────────────────────────
 * If the same URL is requested multiple times simultaneously,
 * only make one network request and share the result.
 * 
 * This is what React Query does automatically!
 */

const inflightRequests = new Map<string, Promise<any>>();

async function deduplicatedFetch<T>(url: string): Promise<T> {
  // If there's already an inflight request for this URL, reuse it
  if (inflightRequests.has(url)) {
    return inflightRequests.get(url)!;
  }

  const promise = fetch(url)
    .then(res => res.json())
    .finally(() => {
      inflightRequests.delete(url);
    });

  inflightRequests.set(url, promise);
  return promise;
}

// ═══════════════════════════════════════════════════════════
// 6. CACHING LAYER
// ═══════════════════════════════════════════════════════════

/**
 * Simple in-memory cache with TTL
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class SimpleCache {
  private cache = new Map<string, CacheEntry<any>>();

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.data;
  }

  set<T>(key: string, data: T, ttl = 5 * 60 * 1000): void {
    this.cache.set(key, { data, timestamp: Date.now(), ttl });
  }

  invalidate(pattern: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(pattern)) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }
}

const cache = new SimpleCache();

export function useCachedFetch<T>(url: string, ttl = 5 * 60 * 1000) {
  const [data, setData] = useState<T | null>(() => cache.get<T>(url));
  const [loading, setLoading] = useState(!cache.get(url));
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const cached = cache.get<T>(url);
    if (cached) {
      setData(cached);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    fetch(url, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: T) => {
        cache.set(url, data, ttl);
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [url, ttl]);

  return { data, loading, error };
}

// ═══════════════════════════════════════════════════════════
// 7. SUSPENSE FOR DATA FETCHING (React 18+)
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Suspense Integration
 * ──────────────────────────────
 * Suspense lets you declaratively "wait" for something.
 * Instead of loading states inside components, you throw
 * a Promise that Suspense catches.
 * 
 * Note: This is a simplified pattern. In production, use
 * React Query's `useSuspenseQuery` or a framework like Next.js.
 */

// Simple resource wrapper for Suspense
function createResource<T>(promise: Promise<T>) {
  let status: 'pending' | 'success' | 'error' = 'pending';
  let result: T;
  let error: Error;

  const suspender = promise.then(
    (data) => {
      status = 'success';
      result = data;
    },
    (err) => {
      status = 'error';
      error = err;
    }
  );

  return {
    read(): T {
      switch (status) {
        case 'pending':
          throw suspender;  // Suspense catches this
        case 'error':
          throw error;      // ErrorBoundary catches this
        case 'success':
          return result;
      }
    },
  };
}

// Usage with Suspense:
function SuspenseExample() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <UserData userId="1" />
    </React.Suspense>
  );
}

// Resource created outside render (or memoized)
const userResource = createResource(fetch('/api/users/1').then(r => r.json()));

function UserData({ userId }: { userId: string }) {
  const user = userResource.read();  // Suspends if not ready
  return <div>{user.name}</div>;
}

// ═══════════════════════════════════════════════════════════
// 8. ERROR BOUNDARY FOR DATA FETCHING
// ═══════════════════════════════════════════════════════════

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class DataErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Data fetching error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="error-boundary">
          <h3>Something went wrong</h3>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Combined Suspense + ErrorBoundary pattern:
export function DataBoundary({ children }: { children: React.ReactNode }) {
  return (
    <DataErrorBoundary>
      <React.Suspense fallback={<div>Loading...</div>}>
        {children}
      </React.Suspense>
    </DataErrorBoundary>
  );
}
