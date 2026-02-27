/**
 * ============================================
 * useEffect — Deep Dive
 * ============================================
 *
 * useEffect synchronizes a component with an external system.
 * It runs AFTER the browser has painted.
 *
 * Mental Model: "When X changes, do Y. Clean up Z."
 */

import { useState, useEffect, useLayoutEffect } from "react";

// ─────────────────────────────────────────────
// 1. DEPENDENCY ARRAY PATTERNS
// ─────────────────────────────────────────────

/**
 * useEffect(fn)           — runs after EVERY render
 * useEffect(fn, [])       — runs ONCE on mount
 * useEffect(fn, [a, b])   — runs when a or b changes
 *
 * Timeline:
 *
 *   Render 1                    Render 2
 *   ┌─────────┐               ┌─────────┐
 *   │ Render  │               │ Render  │
 *   │ (pure)  │               │ (pure)  │
 *   └────┬────┘               └────┬────┘
 *        │                         │
 *   ┌────▼────┐               ┌────▼────┐
 *   │ Commit  │               │ Commit  │
 *   │ (DOM)   │               │ (DOM)   │
 *   └────┬────┘               └────┬────┘
 *        │                         │
 *   ┌────▼────┐               ┌────▼────┐
 *   │  Paint  │               │  Paint  │
 *   └────┬────┘               └────┬────┘
 *        │                         │
 *   ┌────▼────┐          ┌────────▼────────┐
 *   │ Effect  │          │ Cleanup (prev)  │
 *   │  runs   │          │ then Effect     │
 *   └─────────┘          └─────────────────┘
 */

// ─────────────────────────────────────────────
// 2. DATA FETCHING WITH CLEANUP
// ─────────────────────────────────────────────

interface User {
  id: number;
  name: string;
}

function UserProfile({ userId }: { userId: number }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false; // Prevent state updates on unmounted component

    async function fetchUser() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/users/${userId}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();

        if (!cancelled) {
          setUser(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unknown error");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchUser();

    // Cleanup: cancel if userId changes before fetch completes
    return () => {
      cancelled = true;
    };
  }, [userId]); // Re-fetch when userId changes

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return null;
  return <div>{user.name}</div>;
}

// ─────────────────────────────────────────────
// 3. AbortController FOR FETCH CANCELLATION
// ─────────────────────────────────────────────

function SearchResults({ query }: { query: string }) {
  const [results, setResults] = useState<string[]>([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    const controller = new AbortController();

    async function search() {
      try {
        const response = await fetch(`/api/search?q=${query}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        setResults(data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Search failed:", err);
        }
      }
    }

    search();

    // Cleanup: abort the fetch request
    return () => controller.abort();
  }, [query]);

  return (
    <ul>
      {results.map((result, i) => (
        <li key={i}>{result}</li>
      ))}
    </ul>
  );
}

// ─────────────────────────────────────────────
// 4. EVENT LISTENER CLEANUP
// ─────────────────────────────────────────────

function WindowSize() {
  const [size, setSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 0,
    height: typeof window !== "undefined" ? window.innerHeight : 0,
  });

  useEffect(() => {
    function handleResize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    window.addEventListener("resize", handleResize);

    // Cleanup: remove listener on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []); // Empty deps = mount/unmount only

  return (
    <div>
      {size.width} x {size.height}
    </div>
  );
}

// ─────────────────────────────────────────────
// 5. TIMER WITH CLEANUP
// ─────────────────────────────────────────────

function Timer() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;

    const id = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    // Cleanup: clear interval when isRunning changes or unmount
    return () => clearInterval(id);
  }, [isRunning]);

  return (
    <div>
      <p>Time: {seconds}s</p>
      <button onClick={() => setIsRunning(!isRunning)}>
        {isRunning ? "Pause" : "Start"}
      </button>
      <button
        onClick={() => {
          setIsRunning(false);
          setSeconds(0);
        }}
      >
        Reset
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────
// 6. useLayoutEffect vs useEffect
// ─────────────────────────────────────────────

/**
 * useEffect:       fires AFTER browser paint (async)
 * useLayoutEffect: fires BEFORE browser paint (sync, blocking)
 *
 * ┌────────┐   ┌────────┐   ┌──────────────────┐   ┌───────┐
 * │ Render │──▶│ Commit │──▶│ useLayoutEffect  │──▶│ Paint │──▶ useEffect
 * └────────┘   └────────┘   └──────────────────┘   └───────┘
 *
 * Use useLayoutEffect when:
 * - Measuring DOM elements (getBoundingClientRect)
 * - Synchronously mutating DOM before paint
 * - Preventing visual flickers
 */

function Tooltip({ targetRef, content }: { targetRef: React.RefObject<HTMLElement>; content: string }) {
  const [position, setPosition] = useState({ top: 0, left: 0 });

  // useLayoutEffect to avoid tooltip "jumping"
  useLayoutEffect(() => {
    if (targetRef.current) {
      const rect = targetRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2,
      });
    }
  }, [targetRef]);

  return (
    <div
      style={{
        position: "fixed",
        top: position.top,
        left: position.left,
        transform: "translateX(-50%)",
      }}
    >
      {content}
    </div>
  );
}

// ─────────────────────────────────────────────
// 7. COMMON MISTAKES
// ─────────────────────────────────────────────

/**
 * ❌ MISTAKE 1: Object/array in deps (always "new" reference)
 *
 * useEffect(() => {
 *   // runs on EVERY render because {} !== {}
 * }, [{ key: 'value' }]);
 *
 * ✅ FIX: Use primitive values or useMemo
 *
 *
 * ❌ MISTAKE 2: Missing cleanup
 *
 * useEffect(() => {
 *   const id = setInterval(() => ..., 1000);
 *   // Forgot to return cleanup! Memory leak!
 * }, []);
 *
 *
 * ❌ MISTAKE 3: Infinite loop
 *
 * useEffect(() => {
 *   setCount(count + 1); // triggers re-render, which triggers effect
 * }); // No deps = runs every render
 *
 *
 * ❌ MISTAKE 4: Stale closure
 *
 * useEffect(() => {
 *   const id = setInterval(() => {
 *     console.log(count); // Always logs initial count!
 *   }, 1000);
 *   return () => clearInterval(id);
 * }, []); // count is not in deps
 */

export { UserProfile, SearchResults, WindowSize, Timer, Tooltip };
