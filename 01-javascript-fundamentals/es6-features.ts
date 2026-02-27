/**
 * ============================================
 * ES6+ FEATURES — Deep Dive
 * ============================================
 *
 * Modern JavaScript features that every React developer must know.
 */

// ─────────────────────────────────────────────
// 1. DESTRUCTURING
// ─────────────────────────────────────────────

// Object destructuring
const userObj = { name: "Alice", age: 30, role: "Dev", city: "NYC" };
const { name, age, role: jobTitle, city = "Unknown" } = userObj;
console.log(name, age, jobTitle, city);

// Nested destructuring
const response = {
  data: {
    users: [
      { id: 1, name: "Alice" },
      { id: 2, name: "Bob" },
    ],
    meta: { total: 100, page: 1 },
  },
  status: 200,
};

const {
  data: {
    users: [firstUser],
    meta: { total },
  },
} = response;
console.log(firstUser, total); // { id: 1, name: 'Alice' }, 100

// Array destructuring
const [first, second, ...rest] = [1, 2, 3, 4, 5];
console.log(first, second, rest); // 1, 2, [3, 4, 5]

// Swap variables
let a = 1,
  b = 2;
[a, b] = [b, a];

// Function parameter destructuring (very common in React)
interface ComponentProps {
  title: string;
  isVisible?: boolean;
  children?: string;
}

function MyComponent({ title, isVisible = true, children }: ComponentProps) {
  return `${title} - ${isVisible} - ${children}`;
}

// ─────────────────────────────────────────────
// 2. SPREAD & REST OPERATORS
// ─────────────────────────────────────────────

// Object spread (immutable updates — used everywhere in React/Redux)
const state = { count: 0, theme: "dark", lang: "en" };
const newState = { ...state, count: state.count + 1 };
console.log(newState); // { count: 1, theme: 'dark', lang: 'en' }

// Nested spread (shallow copy!)
const deepState = {
  user: { name: "Alice", address: { city: "NYC" } },
  settings: { theme: "dark" },
};

// ❌ BAD: This mutates the original!
// deepState.user.address.city = 'LA';

// ✅ GOOD: Immutable nested update
const updatedDeepState = {
  ...deepState,
  user: {
    ...deepState.user,
    address: {
      ...deepState.user.address,
      city: "LA",
    },
  },
};

// Array spread
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2]; // [1, 2, 3, 4, 5, 6]

// Rest parameters
function sum(...numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}

// ─────────────────────────────────────────────
// 3. TEMPLATE LITERALS
// ─────────────────────────────────────────────

const greeting = `Hello, ${name}!`;

// Tagged template literals
function highlight(strings: TemplateStringsArray, ...values: any[]) {
  return strings.reduce((result, str, i) => {
    const value = values[i] !== undefined ? `**${values[i]}**` : "";
    return result + str + value;
  }, "");
}

const highlighted = highlight`Welcome ${name}, you are ${age} years old`;
console.log(highlighted); // "Welcome **Alice**, you are **30** years old"

// ─────────────────────────────────────────────
// 4. OPTIONAL CHAINING & NULLISH COALESCING
// ─────────────────────────────────────────────

interface User {
  name: string;
  address?: {
    street?: string;
    city?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  getFullName?: () => string;
}

const user2: User = { name: "Alice" };

// Optional chaining (?.)
const city2 = user2.address?.city; // undefined (no error)
const lat = user2.address?.coordinates?.lat; // undefined
const fullName = user2.getFullName?.(); // undefined

// Nullish coalescing (??) — only for null/undefined
const displayName = user2.name ?? "Anonymous"; // "Alice"
const count = 0;
const displayCount = count ?? 10; // 0 (not 10! — unlike ||)
const displayCountOr = count || 10; // 10 (falsy check)

// ─────────────────────────────────────────────
// 5. MAP, SET, WEAKMAP, WEAKSET
// ─────────────────────────────────────────────

// Map — any key type, ordered, iterable
const cache = new Map<string, any>();
cache.set("user:1", { name: "Alice" });
cache.set("user:2", { name: "Bob" });
console.log(cache.get("user:1")); // { name: 'Alice' }
console.log(cache.size); // 2

// Set — unique values only
const uniqueIds = new Set([1, 2, 3, 2, 1]);
console.log([...uniqueIds]); // [1, 2, 3]

// Practical: Remove duplicates
const dedup = <T>(arr: T[]): T[] => [...new Set(arr)];

// WeakMap — keys are garbage-collected when no other references exist
// Great for private data, metadata, caching
const privateData = new WeakMap<object, any>();
const obj = {};
privateData.set(obj, { secret: "hidden" });

// ─────────────────────────────────────────────
// 6. ITERATORS & GENERATORS
// ─────────────────────────────────────────────

// Generator function
function* fibonacci(): Generator<number> {
  let a = 0,
    b = 1;
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

const fib = fibonacci();
console.log(fib.next().value); // 0
console.log(fib.next().value); // 1
console.log(fib.next().value); // 1
console.log(fib.next().value); // 2

// Practical: Paginated data fetcher
async function* paginatedFetch(url: string) {
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const response = await fetch(`${url}?page=${page}`);
    const data = await response.json();
    hasMore = data.hasMore;
    page++;
    yield data.items;
  }
}

// Usage:
// for await (const items of paginatedFetch('/api/users')) {
//   console.log('Page items:', items);
// }

// ─────────────────────────────────────────────
// 7. PROXY & REFLECT
// ─────────────────────────────────────────────

// Reactive state (similar to Vue's reactivity system)
function reactive<T extends object>(target: T, onChange: () => void): T {
  return new Proxy(target, {
    set(obj, prop, value) {
      const result = Reflect.set(obj, prop, value);
      onChange(); // Trigger re-render or side effect
      return result;
    },
    get(obj, prop) {
      const value = Reflect.get(obj, prop);
      // Deep proxy for nested objects
      if (typeof value === "object" && value !== null) {
        return reactive(value, onChange);
      }
      return value;
    },
  });
}

const reactiveState = reactive({ count: 0, name: "test" }, () => {
  console.log("State changed!", reactiveState);
});

// reactiveState.count = 1; // Logs: "State changed! { count: 1, name: 'test' }"

// ─────────────────────────────────────────────
// 8. MODULES (import / export)
// ─────────────────────────────────────────────

/**
 * Named exports:
 *   export const foo = 'bar';
 *   export function baz() {}
 *   import { foo, baz } from './module';
 *
 * Default export:
 *   export default function Component() {}
 *   import Component from './module';
 *
 * Re-exports:
 *   export { foo } from './module';
 *   export * from './module';
 *
 * Dynamic import (code splitting):
 *   const module = await import('./heavy-module');
 *
 * In React:
 *   const LazyComponent = React.lazy(() => import('./HeavyComponent'));
 */

export { MyComponent, sum, dedup, fibonacci, reactive, highlight };
