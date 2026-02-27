/**
 * ============================================
 * FUNCTIONAL PROGRAMMING PATTERNS — Deep Dive
 * ============================================
 *
 * Functional programming concepts used heavily in React:
 * - Pure functions, immutability
 * - Higher-order functions
 * - Function composition
 * - Declarative patterns
 */

// ─────────────────────────────────────────────
// 1. PURE FUNCTIONS
// ─────────────────────────────────────────────

/**
 * A pure function:
 * 1. Always returns the same output for the same input
 * 2. Has no side effects (no mutation, no I/O)
 *
 * React components should be pure functions of their props!
 */

// ❌ IMPURE — depends on external state
let taxRate = 0.1;
function impureCalculateTotal(price: number) {
  return price + price * taxRate; // depends on external `taxRate`
}

// ✅ PURE — all inputs are explicit
function pureCalculateTotal(price: number, taxRate: number) {
  return price + price * taxRate;
}

// ─────────────────────────────────────────────
// 2. IMMUTABILITY PATTERNS
// ─────────────────────────────────────────────

interface TodoItem {
  id: number;
  text: string;
  done: boolean;
}

// ✅ Immutable array operations (common in React state management)
const todos: TodoItem[] = [
  { id: 1, text: "Learn React", done: false },
  { id: 2, text: "Build app", done: false },
];

// Add item
const addTodo = (list: TodoItem[], todo: TodoItem): TodoItem[] => [
  ...list,
  todo,
];

// Remove item
const removeTodo = (list: TodoItem[], id: number): TodoItem[] =>
  list.filter((todo) => todo.id !== id);

// Update item
const toggleTodo = (list: TodoItem[], id: number): TodoItem[] =>
  list.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo));

// Insert at index
const insertAt = <T>(arr: T[], index: number, item: T): T[] => [
  ...arr.slice(0, index),
  item,
  ...arr.slice(index),
];

// Move item
const moveItem = <T>(arr: T[], fromIndex: number, toIndex: number): T[] => {
  const result = [...arr];
  const [item] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, item);
  return result;
};

// Deep freeze (truly immutable)
function deepFreeze<T extends object>(obj: T): Readonly<T> {
  Object.freeze(obj);
  Object.getOwnPropertyNames(obj).forEach((prop) => {
    const value = (obj as any)[prop];
    if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });
  return obj;
}

// ─────────────────────────────────────────────
// 3. HIGHER-ORDER FUNCTIONS
// ─────────────────────────────────────────────

/**
 * HOFs are functions that take or return other functions.
 * React's HOCs are based on this concept.
 */

// map, filter, reduce
const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const doubled = numbers.map((n) => n * 2);
const evens = numbers.filter((n) => n % 2 === 0);
const sum = numbers.reduce((acc, n) => acc + n, 0);

// Custom HOF: withLogging
function withLogging<T extends (...args: any[]) => any>(fn: T): T {
  return ((...args: Parameters<T>): ReturnType<T> => {
    console.log(`Calling ${fn.name} with:`, args);
    const result = fn(...args);
    console.log(`${fn.name} returned:`, result);
    return result;
  }) as T;
}

const loggedAdd = withLogging(function add(a: number, b: number) {
  return a + b;
});
loggedAdd(2, 3); // logs call and result

// ─────────────────────────────────────────────
// 4. FUNCTION COMPOSITION
// ─────────────────────────────────────────────

/** Compose: right-to-left */
function compose<T>(...fns: ((arg: T) => T)[]): (arg: T) => T {
  return (arg: T) => fns.reduceRight((result, fn) => fn(result), arg);
}

/** Pipe: left-to-right (more readable) */
function pipe<T>(...fns: ((arg: T) => T)[]): (arg: T) => T {
  return (arg: T) => fns.reduce((result, fn) => fn(result), arg);
}

// Example: data transformation pipeline
const trim = (s: string) => s.trim();
const toLowerCase = (s: string) => s.toLowerCase();
const replaceSpaces = (s: string) => s.replace(/\s+/g, "-");

const slugify = pipe(trim, toLowerCase, replaceSpaces);

console.log(slugify("  Hello World  ")); // "hello-world"

// Numeric pipeline
const double = (n: number) => n * 2;
const addOne = (n: number) => n + 1;
const square = (n: number) => n * n;

const transform = pipe(double, addOne, square);
console.log(transform(3)); // square(addOne(double(3))) = square(7) = 49

// ─────────────────────────────────────────────
// 5. PRACTICAL: REDUCER PATTERN (Redux-style)
// ─────────────────────────────────────────────

interface AppState {
  todos: TodoItem[];
  filter: "all" | "active" | "completed";
  loading: boolean;
}

type Action =
  | { type: "ADD_TODO"; payload: { text: string } }
  | { type: "TOGGLE_TODO"; payload: { id: number } }
  | { type: "REMOVE_TODO"; payload: { id: number } }
  | { type: "SET_FILTER"; payload: { filter: AppState["filter"] } }
  | { type: "SET_LOADING"; payload: boolean };

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_TODO":
      return {
        ...state,
        todos: [
          ...state.todos,
          {
            id: Date.now(),
            text: action.payload.text,
            done: false,
          },
        ],
      };

    case "TOGGLE_TODO":
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload.id
            ? { ...todo, done: !todo.done }
            : todo
        ),
      };

    case "REMOVE_TODO":
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload.id),
      };

    case "SET_FILTER":
      return { ...state, filter: action.payload.filter };

    case "SET_LOADING":
      return { ...state, loading: action.payload };

    default:
      return state;
  }
}

// ─────────────────────────────────────────────
// 6. PRACTICAL: LENS PATTERN (Functional getters/setters)
// ─────────────────────────────────────────────

interface Lens<S, A> {
  get: (source: S) => A;
  set: (value: A, source: S) => S;
}

function lens<S, A>(
  getter: (source: S) => A,
  setter: (value: A, source: S) => S
): Lens<S, A> {
  return { get: getter, set: setter };
}

function view<S, A>(l: Lens<S, A>, source: S): A {
  return l.get(source);
}

function set<S, A>(l: Lens<S, A>, value: A, source: S): S {
  return l.set(value, source);
}

function over<S, A>(l: Lens<S, A>, fn: (a: A) => A, source: S): S {
  return l.set(fn(l.get(source)), source);
}

// Usage
interface Profile {
  user: { name: string; age: number };
  settings: { theme: string };
}

const nameLens = lens<Profile, string>(
  (p) => p.user.name,
  (name, p) => ({ ...p, user: { ...p.user, name } })
);

const profile: Profile = {
  user: { name: "Alice", age: 30 },
  settings: { theme: "dark" },
};

console.log(view(nameLens, profile)); // "Alice"
const updated = set(nameLens, "Bob", profile);
console.log(view(nameLens, updated)); // "Bob"
const uppercased = over(nameLens, (n) => n.toUpperCase(), profile);
console.log(view(nameLens, uppercased)); // "ALICE"

export {
  pureCalculateTotal,
  addTodo,
  removeTodo,
  toggleTodo,
  deepFreeze,
  compose,
  pipe,
  slugify,
  appReducer,
  lens,
  view,
  set,
  over,
};
