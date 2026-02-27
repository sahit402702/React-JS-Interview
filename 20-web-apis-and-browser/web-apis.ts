/**
 * ============================================================
 *  20A — Web APIs & Browser Concepts
 * ============================================================
 *
 * Practical examples of browser APIs that come up in
 * senior frontend interviews.
 */

// ═══════════════════════════════════════════════════════════
// 1. INTERSECTION OBSERVER
// ═══════════════════════════════════════════════════════════

/**
 * Detect when elements enter/exit the viewport.
 * Use for: lazy loading images, infinite scroll, analytics tracking.
 *
 * Performance: O(1) per intersection event — much better than
 * scroll event listeners with getBoundingClientRect().
 */

// Lazy load images
function setupLazyImages(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          if (src) {
            img.src = src;
            img.removeAttribute('data-src');
          }
          observer.unobserve(img);
        }
      });
    },
    {
      rootMargin: '200px', // Start loading 200px before viewport
      threshold: 0,
    }
  );

  document.querySelectorAll('img[data-src]').forEach((img) => {
    observer.observe(img);
  });
}

// Infinite scroll trigger
function setupInfiniteScroll(
  sentinel: HTMLElement,
  loadMore: () => Promise<void>
): () => void {
  let isLoading = false;

  const observer = new IntersectionObserver(
    async (entries) => {
      if (entries[0].isIntersecting && !isLoading) {
        isLoading = true;
        await loadMore();
        isLoading = false;
      }
    },
    { threshold: 0.1 }
  );

  observer.observe(sentinel);
  return () => observer.disconnect();
}

// ═══════════════════════════════════════════════════════════
// 2. PERFORMANCE API & CORE WEB VITALS
// ═══════════════════════════════════════════════════════════

/**
 * Measure real user performance metrics.
 * Critical for UK companies like Google, Meta, Sky, BBC.
 */

// Measure component render time
function measurePerformance(label: string, fn: () => void): number {
  const start = performance.now();
  fn();
  const duration = performance.now() - start;
  console.log(`${label}: ${duration.toFixed(2)}ms`);
  return duration;
}

// Mark and measure specific operations
function measureApiCall(name: string): {
  end: () => PerformanceMeasure;
} {
  const markStart = `${name}-start`;
  const markEnd = `${name}-end`;
  performance.mark(markStart);

  return {
    end: () => {
      performance.mark(markEnd);
      return performance.measure(name, markStart, markEnd);
    },
  };
}

// Report Core Web Vitals
function reportWebVitals(
  onMetric: (metric: { name: string; value: number; rating: string }) => void
): void {
  // LCP — Largest Contentful Paint
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1] as any;
    const value = lastEntry.startTime;
    onMetric({
      name: 'LCP',
      value,
      rating: value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor',
    });
  });
  lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

  // CLS — Cumulative Layout Shift
  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as any[]) {
      if (!entry.hadRecentInput) {
        clsValue += entry.value;
      }
    }
    onMetric({
      name: 'CLS',
      value: clsValue,
      rating: clsValue <= 0.1 ? 'good' : clsValue <= 0.25 ? 'needs-improvement' : 'poor',
    });
  });
  clsObserver.observe({ type: 'layout-shift', buffered: true });

  // FCP — First Contentful Paint
  const fcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const fcp = entries.find((e) => e.name === 'first-contentful-paint');
    if (fcp) {
      onMetric({
        name: 'FCP',
        value: fcp.startTime,
        rating: fcp.startTime <= 1800 ? 'good' : fcp.startTime <= 3000 ? 'needs-improvement' : 'poor',
      });
    }
  });
  fcpObserver.observe({ type: 'paint', buffered: true });
}

// ═══════════════════════════════════════════════════════════
// 3. WEB WORKERS
// ═══════════════════════════════════════════════════════════

/**
 * Run CPU-intensive tasks off the main thread.
 * Prevents UI blocking / jank.
 *
 * Interview question: "How would you handle heavy computation
 * without freezing the UI?"
 */

// Create a worker from a function (inline worker pattern)
function createWorker<TInput, TOutput>(
  workerFn: (input: TInput) => TOutput
): {
  execute: (input: TInput) => Promise<TOutput>;
  terminate: () => void;
} {
  // Convert function to blob URL
  const blob = new Blob(
    [
      `self.onmessage = function(e) {
        const fn = ${workerFn.toString()};
        const result = fn(e.data);
        self.postMessage(result);
      }`,
    ],
    { type: 'application/javascript' }
  );

  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);

  return {
    execute: (input: TInput) =>
      new Promise<TOutput>((resolve, reject) => {
        worker.onmessage = (e) => resolve(e.data);
        worker.onerror = (e) => reject(new Error(e.message));
        worker.postMessage(input);
      }),

    terminate: () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    },
  };
}

// Usage:
// const sortWorker = createWorker((data: number[]) => {
//   return data.sort((a, b) => a - b);
// });
// const sorted = await sortWorker.execute([3, 1, 4, 1, 5]);
// sortWorker.terminate();

// ═══════════════════════════════════════════════════════════
// 4. SERVICE WORKER & CACHING STRATEGIES
// ═══════════════════════════════════════════════════════════

/**
 * Service Workers act as a network proxy.
 * Enable offline support, push notifications, background sync.
 *
 * Caching Strategies:
 *  1. Cache First       — fast, may be stale
 *  2. Network First     — fresh, slower
 *  3. Stale While Revalidate — fast + eventually fresh
 *  4. Cache Only        — only cached (offline)
 *  5. Network Only      — only network (no cache)
 */

// Register a service worker
async function registerServiceWorker(swPath: string): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    console.warn('Service Workers not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register(swPath);
    console.log('SW registered:', registration.scope);
    return registration;
  } catch (error) {
    console.error('SW registration failed:', error);
    return null;
  }
}

// Stale-While-Revalidate implementation concept
// (This would go inside sw.js)
const STALE_WHILE_REVALIDATE = `
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open('my-cache').then(async (cache) => {
      const cachedResponse = await cache.match(event.request);
      
      // Fetch fresh copy in background
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        cache.put(event.request, networkResponse.clone());
        return networkResponse;
      });
      
      // Return cached version immediately, or wait for network
      return cachedResponse || fetchPromise;
    })
  );
});
`;

// ═══════════════════════════════════════════════════════════
// 5. ABORT CONTROLLER
// ═══════════════════════════════════════════════════════════

/**
 * Cancel fetch requests, event listeners, or any async operation.
 * Essential for React component cleanup.
 */

// Cancellable fetch with timeout
async function fetchWithTimeout<T>(
  url: string,
  options: RequestInit = {},
  timeoutMs = 5000
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

// Race multiple requests — first response wins
async function fetchRace<T>(urls: string[]): Promise<{ url: string; data: T }> {
  const controller = new AbortController();

  const promises = urls.map(async (url) => {
    const res = await fetch(url, { signal: controller.signal });
    const data: T = await res.json();
    return { url, data };
  });

  const result = await Promise.race(promises);
  controller.abort(); // Cancel remaining requests
  return result;
}

// ═══════════════════════════════════════════════════════════
// 6. BROADCAST CHANNEL (Cross-Tab Communication)
// ═══════════════════════════════════════════════════════════

/**
 * Communicate between browser tabs/windows on the same origin.
 * Use for: sync logout, shared state, notifications.
 */

class CrossTabSync<T> {
  private channel: BroadcastChannel;
  private listeners = new Set<(data: T) => void>();

  constructor(channelName: string) {
    this.channel = new BroadcastChannel(channelName);
    this.channel.onmessage = (event) => {
      this.listeners.forEach((fn) => fn(event.data));
    };
  }

  send(data: T): void {
    this.channel.postMessage(data);
  }

  subscribe(listener: (data: T) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  close(): void {
    this.channel.close();
  }
}

// Usage: Sync logout across tabs
// const authSync = new CrossTabSync<{ type: 'logout' | 'login'; userId?: string }>('auth');
// authSync.subscribe((data) => {
//   if (data.type === 'logout') {
//     // Clear local state, redirect to login
//   }
// });
// authSync.send({ type: 'logout' });

// ═══════════════════════════════════════════════════════════
// 7. requestAnimationFrame & requestIdleCallback
// ═══════════════════════════════════════════════════════════

/**
 * requestAnimationFrame  → smooth 60fps animations
 * requestIdleCallback    → non-urgent background work
 *
 * Interview: "How would you implement smooth scrolling?"
 */

// Smooth animation using rAF
function animateValue(
  from: number,
  to: number,
  durationMs: number,
  onUpdate: (value: number) => void
): () => void {
  const startTime = performance.now();
  let animationId: number;

  function tick(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / durationMs, 1);

    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = from + (to - from) * eased;

    onUpdate(currentValue);

    if (progress < 1) {
      animationId = requestAnimationFrame(tick);
    }
  }

  animationId = requestAnimationFrame(tick);

  // Return cancel function
  return () => cancelAnimationFrame(animationId);
}

// Batch non-urgent work
function scheduleIdleWork(
  tasks: Array<() => void>,
  deadline = 50 // ms
): void {
  const queue = [...tasks];

  function processQueue(idleDeadline: IdleDeadline) {
    while (queue.length > 0 && idleDeadline.timeRemaining() > 0) {
      const task = queue.shift();
      task?.();
    }

    if (queue.length > 0) {
      requestIdleCallback(processQueue, { timeout: deadline });
    }
  }

  requestIdleCallback(processQueue, { timeout: deadline });
}

// ═══════════════════════════════════════════════════════════
// 8. STORAGE PATTERNS
// ═══════════════════════════════════════════════════════════

/**
 * Type-safe localStorage wrapper with expiry support.
 */

class TypedStorage<T extends Record<string, any>> {
  constructor(private prefix: string = 'app') {}

  set<K extends keyof T>(key: K, value: T[K], expiryMs?: number): void {
    const item = {
      value,
      expiry: expiryMs ? Date.now() + expiryMs : null,
    };
    localStorage.setItem(`${this.prefix}:${String(key)}`, JSON.stringify(item));
  }

  get<K extends keyof T>(key: K): T[K] | null {
    const raw = localStorage.getItem(`${this.prefix}:${String(key)}`);
    if (!raw) return null;

    try {
      const item = JSON.parse(raw);
      if (item.expiry && Date.now() > item.expiry) {
        this.remove(key);
        return null;
      }
      return item.value;
    } catch {
      return null;
    }
  }

  remove<K extends keyof T>(key: K): void {
    localStorage.removeItem(`${this.prefix}:${String(key)}`);
  }

  clear(): void {
    const keys = Object.keys(localStorage).filter((k) =>
      k.startsWith(`${this.prefix}:`)
    );
    keys.forEach((k) => localStorage.removeItem(k));
  }
}

// Usage:
// interface AppStorage {
//   theme: 'light' | 'dark';
//   token: string;
//   user: { id: string; name: string };
// }
// const storage = new TypedStorage<AppStorage>('myapp');
// storage.set('theme', 'dark');
// storage.set('token', 'jwt', 3600000); // Expires in 1 hour

export {
  setupLazyImages,
  setupInfiniteScroll,
  measurePerformance,
  measureApiCall,
  reportWebVitals,
  createWorker,
  registerServiceWorker,
  fetchWithTimeout,
  fetchRace,
  CrossTabSync,
  animateValue,
  scheduleIdleWork,
  TypedStorage,
};
