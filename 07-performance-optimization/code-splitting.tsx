/**
 * ============================================
 * CODE SPLITTING & LAZY LOADING — Deep Dive
 * ============================================
 *
 * Split your bundle so users only download what they need.
 */

import React, { Suspense, lazy, useState } from "react";

// ─────────────────────────────────────────────
// 1. React.lazy + Suspense
// ─────────────────────────────────────────────

/**
 * React.lazy splits the component into a separate chunk.
 * Suspense shows a fallback while loading.
 *
 * Bundle Analysis:
 *
 *   Before (single bundle):
 *   ┌────────────────────────────────────┐
 *   │ main.js (500KB)                    │
 *   │ App + Dashboard + Settings + Admin │
 *   └────────────────────────────────────┘
 *
 *   After (code splitting):
 *   ┌──────────────┐ ┌───────────┐ ┌──────────┐ ┌─────────┐
 *   │ main.js      │ │ dashboard │ │ settings │ │ admin   │
 *   │ (200KB)      │ │ (100KB)   │ │ (80KB)   │ │ (120KB) │
 *   │ App + Router │ │ lazy      │ │ lazy     │ │ lazy    │
 *   └──────────────┘ └───────────┘ └──────────┘ └─────────┘
 */

// Lazy load route components
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Settings = lazy(() => import("./pages/Settings"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));

// Loading fallback
function LoadingSpinner() {
  return (
    <div className="loading-spinner">
      <div className="spinner" />
      <p>Loading...</p>
    </div>
  );
}

// Route-based code splitting
function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      {/* Routes would be here using react-router */}
      <Dashboard />
    </Suspense>
  );
}

// ─────────────────────────────────────────────
// 2. NAMED EXPORTS WITH LAZY
// ─────────────────────────────────────────────

// React.lazy only supports default exports by default
// Workaround for named exports:
const MyComponent = lazy(() =>
  import("./components/MyModule").then((module) => ({
    default: module.MyNamedComponent,
  }))
);

// ─────────────────────────────────────────────
// 3. PRELOADING / PREFETCHING
// ─────────────────────────────────────────────

/**
 * Preload on hover/focus to reduce perceived loading time
 */

// Create a preloadable lazy component
function lazyWithPreload<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  let Component: React.LazyExoticComponent<T>;
  let factoryPromise: Promise<{ default: T }>;

  const LazyComponent = lazy(() => {
    if (!factoryPromise) {
      factoryPromise = factory();
    }
    return factoryPromise;
  });

  return Object.assign(LazyComponent, {
    preload: () => {
      if (!factoryPromise) {
        factoryPromise = factory();
      }
      return factoryPromise;
    },
  });
}

// Usage
const HeavyChart = lazyWithPreload(() => import("./components/HeavyChart"));

function ChartButton() {
  const [showChart, setShowChart] = useState(false);

  return (
    <>
      <button
        onMouseEnter={() => HeavyChart.preload()} // Start loading on hover
        onClick={() => setShowChart(true)}
      >
        Show Chart
      </button>
      {showChart && (
        <Suspense fallback={<LoadingSpinner />}>
          <HeavyChart />
        </Suspense>
      )}
    </>
  );
}

// ─────────────────────────────────────────────
// 4. ERROR BOUNDARY FOR LAZY COMPONENTS
// ─────────────────────────────────────────────

/**
 * Always wrap Suspense with an Error Boundary
 * to handle chunk loading failures:
 *
 * ```tsx
 * <ErrorBoundary fallback={<p>Failed to load</p>}>
 *   <Suspense fallback={<LoadingSpinner />}>
 *     <LazyComponent />
 *   </Suspense>
 * </ErrorBoundary>
 * ```
 */

// ─────────────────────────────────────────────
// 5. BUNDLE ANALYSIS TIPS
// ─────────────────────────────────────────────

/**
 * Tools:
 * - `npx vite-bundle-visualizer`  (Vite)
 * - `npm run build -- --stats`    (Webpack)
 * - `source-map-explorer`
 *
 * Common issues:
 * 1. Large libraries imported entirely
 *    ❌ import _ from 'lodash'           // imports everything
 *    ✅ import debounce from 'lodash/debounce'  // tree-shakeable
 *
 * 2. Moment.js locales (can be 500KB+)
 *    ✅ Use `date-fns` or `dayjs` instead
 *
 * 3. Icon libraries
 *    ❌ import { icons } from 'lucide-react'
 *    ✅ import { Search, Menu } from 'lucide-react'  // named imports
 */

export { LoadingSpinner, AppRoutes, ChartButton, lazyWithPreload };
