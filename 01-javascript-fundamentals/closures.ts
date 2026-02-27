/**
 * ============================================
 * CLOSURES — Deep Dive
 * ============================================
 *
 * A closure is a function that "remembers" the variables from its
 * outer (lexical) scope even after the outer function has returned.
 *
 * WHY IT MATTERS IN REACT:
 * - Every React component re-render creates a new closure
 * - useEffect callbacks close over state/props
 * - Event handlers in JSX are closures
 * - Custom hooks rely heavily on closures
 */

// ─────────────────────────────────────────────
// 1. BASIC CLOSURE
// ─────────────────────────────────────────────
function createGreeter(greeting: string) {
  // `greeting` is captured by the inner function
  return function (name: string): string {
    return `${greeting}, ${name}!`;
  };
}

const sayHello = createGreeter("Hello");
const sayHola = createGreeter("Hola");

console.log(sayHello("Alice")); // "Hello, Alice!"
console.log(sayHola("Bob")); // "Hola, Bob!"
// `greeting` is still accessible even though createGreeter has returned

// ─────────────────────────────────────────────
// 2. CLOSURE WITH PRIVATE STATE (Module Pattern)
// ─────────────────────────────────────────────
function createCounter(initialValue = 0) {
  let count = initialValue; // private — not accessible from outside

  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count,
    reset: () => {
      count = initialValue;
      return count;
    },
  };
}

const counter = createCounter(10);
console.log(counter.increment()); // 11
console.log(counter.increment()); // 12
console.log(counter.decrement()); // 11
console.log(counter.getCount()); // 11
console.log(counter.reset()); // 10
// console.log(counter.count); // ❌ undefined — `count` is private!

// ─────────────────────────────────────────────
// 3. THE CLASSIC LOOP PROBLEM
// ─────────────────────────────────────────────

// ❌ BUG: All callbacks log 5
function buggyLoop() {
  for (var i = 0; i < 5; i++) {
    setTimeout(() => {
      console.log("buggy:", i); // All print 5
    }, i * 100);
  }
}

// ✅ FIX 1: Use `let` (block scoping)
function fixedLoopWithLet() {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      console.log("let fix:", i); // 0, 1, 2, 3, 4
    }, i * 100);
  }
}

// ✅ FIX 2: Use IIFE to create a new scope
function fixedLoopWithIIFE() {
  for (var i = 0; i < 5; i++) {
    ((j) => {
      setTimeout(() => {
        console.log("IIFE fix:", j); // 0, 1, 2, 3, 4
      }, j * 100);
    })(i);
  }
}

// ✅ FIX 3: Use closure factory
function fixedLoopWithClosure() {
  function createLogger(value: number) {
    return () => console.log("closure fix:", value);
  }
  for (var i = 0; i < 5; i++) {
    setTimeout(createLogger(i), i * 100);
  }
}

// ─────────────────────────────────────────────
// 4. CLOSURE IN REACT — Stale Closure Problem
// ─────────────────────────────────────────────
/**
 * In React, stale closures occur when a callback captures
 * an old value of state or props.
 *
 * Example of the problem:
 *
 * ```tsx
 * function Timer() {
 *   const [count, setCount] = useState(0);
 *
 *   useEffect(() => {
 *     const id = setInterval(() => {
 *       // ❌ BUG: `count` is always 0 (stale closure)
 *       setCount(count + 1);
 *     }, 1000);
 *     return () => clearInterval(id);
 *   }, []); // empty deps = closure captures initial `count`
 *
 *   return <div>{count}</div>;
 * }
 * ```
 *
 * FIX: Use functional updater:
 *
 * ```tsx
 * useEffect(() => {
 *   const id = setInterval(() => {
 *     // ✅ FIX: functional update doesn't need `count`
 *     setCount(prev => prev + 1);
 *   }, 1000);
 *   return () => clearInterval(id);
 * }, []);
 * ```
 */

// ─────────────────────────────────────────────
// 5. PRACTICAL: MEMOIZE / CACHE FUNCTION
// ─────────────────────────────────────────────
function memoize<T extends (...args: any[]) => any>(fn: T): T {
  const cache = new Map<string, ReturnType<T>>();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log(`  [cache hit] key=${key}`);
      return cache.get(key)!;
    }
    console.log(`  [cache miss] key=${key}`);
    const result = fn(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

// Usage
const expensiveAdd = memoize((a: number, b: number) => {
  console.log("  Computing...");
  return a + b;
});

console.log(expensiveAdd(1, 2)); // cache miss, Computing..., 3
console.log(expensiveAdd(1, 2)); // cache hit, 3
console.log(expensiveAdd(3, 4)); // cache miss, Computing..., 7

// ─────────────────────────────────────────────
// 6. PRACTICAL: DEBOUNCE & THROTTLE
// ─────────────────────────────────────────────

/** Debounce: delay execution until pause in calls */
function debounce<T extends (...args: any[]) => void>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

/** Throttle: execute at most once per interval */
function throttle<T extends (...args: any[]) => void>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Usage example:
// const handleSearch = debounce((query: string) => {
//   fetch(`/api/search?q=${query}`);
// }, 300);
//
// const handleScroll = throttle(() => {
//   console.log('Scroll position:', window.scrollY);
// }, 200);

// ─────────────────────────────────────────────
// 7. PRACTICAL: ONCE FUNCTION
// ─────────────────────────────────────────────
function once<T extends (...args: any[]) => any>(fn: T): T {
  let called = false;
  let result: ReturnType<T>;

  return ((...args: Parameters<T>): ReturnType<T> => {
    if (!called) {
      called = true;
      result = fn(...args);
    }
    return result;
  }) as T;
}

const initializeOnce = once(() => {
  console.log("Initializing app...");
  return { initialized: true };
});

console.log(initializeOnce()); // "Initializing app..." { initialized: true }
console.log(initializeOnce()); // { initialized: true } — no log, returns cached

// ─────────────────────────────────────────────
// 8. PRACTICAL: CURRY FUNCTION
// ─────────────────────────────────────────────
function curry(fn: (...args: any[]) => any) {
  return function curried(...args: any[]): any {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...moreArgs: any[]) => curried(...args, ...moreArgs);
  };
}

const add = (a: number, b: number, c: number) => a + b + c;
const curriedAdd = curry(add);

console.log(curriedAdd(1)(2)(3)); // 6
console.log(curriedAdd(1, 2)(3)); // 6
console.log(curriedAdd(1)(2, 3)); // 6
console.log(curriedAdd(1, 2, 3)); // 6

export {
  createGreeter,
  createCounter,
  memoize,
  debounce,
  throttle,
  once,
  curry,
  buggyLoop,
  fixedLoopWithLet,
  fixedLoopWithIIFE,
  fixedLoopWithClosure,
};
