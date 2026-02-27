/**
 * ============================================================
 *  06C — Render Props Pattern
 * ============================================================
 *
 * Render props = a prop whose value is a function that returns
 * React elements. The component calls this function to render
 * its output, passing data to the caller.
 *
 *   <DataProvider render={(data) => <div>{data}</div>} />
 *   or
 *   <DataProvider>{(data) => <div>{data}</div>}</DataProvider>
 *
 * Like HOCs, render props are largely replaced by hooks.
 * But they're still used (e.g., Formik, React Motion).
 */

import React, { useState, useEffect, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. BASIC RENDER PROP
// ═══════════════════════════════════════════════════════════

/**
 * Mouse position tracker
 */
interface MousePosition {
  x: number;
  y: number;
}

interface MouseTrackerProps {
  children: (position: MousePosition) => React.ReactNode;
}

function MouseTracker({ children }: MouseTrackerProps) {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return <>{children(position)}</>;
}

// Usage — the consumer decides how to render
function MouseExample() {
  return (
    <MouseTracker>
      {({ x, y }) => (
        <div>
          <p>Mouse position: ({x}, {y})</p>
          <div
            style={{
              position: 'absolute',
              left: x - 10,
              top: y - 10,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: 'red',
              pointerEvents: 'none',
            }}
          />
        </div>
      )}
    </MouseTracker>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. TOGGLE RENDER PROP
// ═══════════════════════════════════════════════════════════

interface ToggleRenderProps {
  on: boolean;
  toggle: () => void;
  setOn: (value: boolean) => void;
}

function Toggle({ children }: { children: (props: ToggleRenderProps) => React.ReactNode }) {
  const [on, setOn] = useState(false);
  const toggle = useCallback(() => setOn(prev => !prev), []);

  return <>{children({ on, toggle, setOn })}</>;
}

function ToggleExample() {
  return (
    <Toggle>
      {({ on, toggle }) => (
        <div>
          <p>The light is {on ? 'ON' : 'OFF'}</p>
          <button onClick={toggle}>Toggle</button>
          {on && <p>💡 Light is shining!</p>}
        </div>
      )}
    </Toggle>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. DATA FETCHING RENDER PROP
// ═══════════════════════════════════════════════════════════

interface FetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

interface FetchProps<T> {
  url: string;
  children: (state: FetchState<T>) => React.ReactNode;
}

function Fetch<T>({ url, children }: FetchProps<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    
    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return <>{children({ data, loading, error, refetch: fetchData })}</>;
}

// Usage:
function FetchExample() {
  return (
    <Fetch<{ name: string; email: string }> url="/api/user">
      {({ data, loading, error, refetch }) => {
        if (loading) return <div>Loading...</div>;
        if (error) return (
          <div>
            Error: {error.message}
            <button onClick={refetch}>Retry</button>
          </div>
        );
        return (
          <div>
            <h2>{data?.name}</h2>
            <p>{data?.email}</p>
          </div>
        );
      }}
    </Fetch>
  );
}

// ═══════════════════════════════════════════════════════════
// 4. RENDER PROP → HOOK MIGRATION
// ═══════════════════════════════════════════════════════════

/**
 * Render Prop version (above):
 *   <MouseTracker>
 *     {({ x, y }) => <div>{x}, {y}</div>}
 *   </MouseTracker>
 * 
 * Hook version (preferred):
 *   function Component() {
 *     const { x, y } = useMousePosition();
 *     return <div>{x}, {y}</div>;
 *   }
 */
function useMousePosition(): MousePosition {
  const [position, setPosition] = useState<MousePosition>({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return position;
}

// ═══════════════════════════════════════════════════════════
// 5. WHEN RENDER PROPS STILL MAKE SENSE
// ═══════════════════════════════════════════════════════════

/**
 * 1. Libraries that need to support both class and function components
 * 2. When you need to share rendering control (not just logic)
 * 3. When a component needs to "inject" content into a specific slot
 * 4. Animation libraries (React Spring, Framer Motion use variants)
 * 
 * But generally: prefer hooks for sharing logic.
 */

export { MouseTracker, Toggle, Fetch, useMousePosition };
