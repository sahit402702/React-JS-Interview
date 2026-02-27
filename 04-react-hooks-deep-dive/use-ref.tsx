/**
 * ============================================================
 *  04C — useRef Deep Dive
 * ============================================================
 *
 * useRef gives you a mutable container that persists across renders
 * WITHOUT triggering re-renders when it changes.
 *
 * Two primary use cases:
 * 1. Accessing DOM elements
 * 2. Storing mutable values (like instance variables)
 */

import React, { useRef, useState, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. DOM ACCESS
// ═══════════════════════════════════════════════════════════

/**
 * Focus an input on mount
 */
export function AutoFocusInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return <input ref={inputRef} type="text" placeholder="I'm auto-focused!" />;
}

/**
 * Scroll to element
 */
export function ScrollToSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  const scrollToSection = () => {
    sectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      <button onClick={scrollToSection}>Scroll to Section</button>
      <div style={{ height: 2000 }} />
      <div ref={sectionRef}>
        <h2>Target Section</h2>
      </div>
    </div>
  );
}

/**
 * Measure DOM element dimensions
 */
export function MeasureElement() {
  const elementRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (elementRef.current) {
      const observer = new ResizeObserver(entries => {
        const entry = entries[0];
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      });
      observer.observe(elementRef.current);
      return () => observer.disconnect();
    }
  }, []);

  return (
    <div>
      <div ref={elementRef} style={{ padding: 20, border: '1px solid' }}>
        Resize the window!
      </div>
      <p>Width: {dimensions.width}px, Height: {dimensions.height}px</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. MUTABLE VALUES (No Re-render)
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: useRef vs useState for non-render values
 * 
 *   useState  → changes trigger re-render
 *   useRef    → changes DON'T trigger re-render
 * 
 * Use useRef when you need to track something but 
 * don't want to re-render when it changes.
 */

// Timer/Interval ID
export function StopWatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    if (isRunning) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTime(prev => prev + 10);
    }, 10);
  }, [isRunning]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    stop();
    setTime(0);
  }, [stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const centiseconds = Math.floor((ms % 1000) / 10);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div>
      <h2>{formatTime(time)}</h2>
      <button onClick={start} disabled={isRunning}>Start</button>
      <button onClick={stop} disabled={!isRunning}>Stop</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
}

/**
 * Track previous value
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current; // Returns previous value (before effect runs)
}

/**
 * Render count tracker (for debugging)
 */
export function useRenderCount(): number {
  const renderCount = useRef(0);
  renderCount.current++;
  return renderCount.current;
}

/**
 * Track if component is mounted (avoid state updates after unmount)
 */
export function useIsMounted(): () => boolean {
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  return useCallback(() => isMounted.current, []);
}

// ═══════════════════════════════════════════════════════════
// 3. CALLBACK REF PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Callback Refs
 * ────────────────────────
 * Instead of passing a ref object, pass a function.
 * React calls the function with the DOM element when it mounts
 * and with null when it unmounts.
 * 
 * Use when you need to know WHEN a ref is set (not just read it later).
 */
export function CallbackRefExample() {
  const [height, setHeight] = useState(0);

  // Called when the DOM element is created/destroyed
  const measuredRef = useCallback((node: HTMLDivElement | null) => {
    if (node !== null) {
      setHeight(node.getBoundingClientRect().height);
    }
  }, []);

  return (
    <div>
      <div ref={measuredRef} style={{ padding: 20 }}>
        Hello, I'm measured with a callback ref!
      </div>
      <p>Height: {height}px</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 4. forwardRef + useImperativeHandle
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Exposing Imperative Methods to Parent
 * ────────────────────────────────────────────────
 * Sometimes a parent needs to call methods on a child.
 * useImperativeHandle lets you control what's exposed.
 */

interface VideoPlayerHandle {
  play: () => void;
  pause: () => void;
  seekTo: (time: number) => void;
}

const VideoPlayer = forwardRef<VideoPlayerHandle, { src: string }>(
  function VideoPlayer({ src }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => ({
      play() {
        videoRef.current?.play();
      },
      pause() {
        videoRef.current?.pause();
      },
      seekTo(time: number) {
        if (videoRef.current) {
          videoRef.current.currentTime = time;
        }
      },
    }), []);

    return <video ref={videoRef} src={src} />;
  }
);

// Parent component
export function VideoPage() {
  const playerRef = useRef<VideoPlayerHandle>(null);

  return (
    <div>
      <VideoPlayer ref={playerRef} src="/video.mp4" />
      <div>
        <button onClick={() => playerRef.current?.play()}>Play</button>
        <button onClick={() => playerRef.current?.pause()}>Pause</button>
        <button onClick={() => playerRef.current?.seekTo(30)}>Jump to 0:30</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 5. COMMON PATTERNS
// ═══════════════════════════════════════════════════════════

/**
 * Latest value ref — avoid stale closures in callbacks
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

// Usage: event handler that always has latest state
function SearchComponent() {
  const [query, setQuery] = useState('');
  const latestQuery = useLatest(query);

  useEffect(() => {
    const handler = () => {
      // latestQuery.current is always up-to-date
      console.log('Current query:', latestQuery.current);
    };
    window.addEventListener('focus', handler);
    return () => window.removeEventListener('focus', handler);
  }, []); // Empty deps, but always has latest query

  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}

/**
 * Stable callback — never changes identity but always calls latest fn
 */
export function useStableCallback<T extends (...args: any[]) => any>(fn: T): T {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  return useCallback((...args: Parameters<T>) => {
    return fnRef.current(...args);
  }, []) as T;
}
