/**
 * ============================================
 * GENERICS — Deep Dive
 * ============================================
 *
 * Generics allow creating reusable components that work with
 * multiple types while preserving type safety.
 */

// ─────────────────────────────────────────────
// 1. BASIC GENERICS
// ─────────────────────────────────────────────

function identity<T>(value: T): T {
  return value;
}

const num = identity(42); // inferred as number
const str = identity("hello"); // inferred as string
const explicit = identity<boolean>(true); // explicit

// Generic interface
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}

// Usage
type UserResponse = ApiResponse<{ id: number; name: string }>;
type UsersResponse = ApiResponse<{ id: number; name: string }[]>;

// ─────────────────────────────────────────────
// 2. GENERIC CONSTRAINTS
// ─────────────────────────────────────────────

// `extends` constrains what types T can be
function getLength<T extends { length: number }>(item: T): number {
  return item.length;
}

getLength("hello"); // ✅ strings have length
getLength([1, 2, 3]); // ✅ arrays have length
// getLength(42);     // ❌ numbers don't have length

// Constraint with keyof
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { name: "Alice", age: 30, email: "alice@example.com" };
const name = getProperty(user, "name"); // string
const age = getProperty(user, "age"); // number
// getProperty(user, 'foo'); // ❌ 'foo' is not a key of user

// ─────────────────────────────────────────────
// 3. GENERIC CLASSES
// ─────────────────────────────────────────────

class TypedMap<K, V> {
  private items = new Map<K, V>();

  set(key: K, value: V): this {
    this.items.set(key, value);
    return this;
  }

  get(key: K): V | undefined {
    return this.items.get(key);
  }

  has(key: K): boolean {
    return this.items.has(key);
  }

  values(): V[] {
    return [...this.items.values()];
  }
}

const userMap = new TypedMap<number, string>();
userMap.set(1, "Alice").set(2, "Bob");

// ─────────────────────────────────────────────
// 4. GENERIC REACT PATTERNS
// ─────────────────────────────────────────────

/**
 * Generic List Component (conceptual):
 *
 * ```tsx
 * interface ListProps<T> {
 *   items: T[];
 *   renderItem: (item: T, index: number) => React.ReactNode;
 *   keyExtractor: (item: T) => string;
 * }
 *
 * function List<T>({ items, renderItem, keyExtractor }: ListProps<T>) {
 *   return (
 *     <ul>
 *       {items.map((item, index) => (
 *         <li key={keyExtractor(item)}>
 *           {renderItem(item, index)}
 *         </li>
 *       ))}
 *     </ul>
 *   );
 * }
 *
 * // Usage — TypeScript infers T from items
 * <List
 *   items={users}
 *   renderItem={(user) => <span>{user.name}</span>}
 *   keyExtractor={(user) => user.id.toString()}
 * />
 * ```
 */

// Generic hook pattern
interface UseQueryResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

function createUseQuery<T>(fetcher: () => Promise<T>): () => UseQueryResult<T> {
  return () => {
    // Simplified — in real code this would use useState/useEffect
    return {
      data: null,
      loading: true,
      error: null,
      refetch: async () => {
        await fetcher();
      },
    };
  };
}

// ─────────────────────────────────────────────
// 5. CONDITIONAL TYPES
// ─────────────────────────────────────────────

// Basic conditional type
type IsString<T> = T extends string ? true : false;
type A = IsString<string>; // true
type B = IsString<number>; // false

// Extract array element type
type ElementOf<T> = T extends (infer E)[] ? E : never;
type NumElement = ElementOf<number[]>; // number
type StrElement = ElementOf<string[]>; // string

// Extract function return type (built-in: ReturnType)
type MyReturnType<T> = T extends (...args: any[]) => infer R ? R : never;
type FnReturn = MyReturnType<() => string>; // string

// Extract Promise value
type Awaited2<T> = T extends Promise<infer V> ? Awaited2<V> : T;
type PromiseValue = Awaited2<Promise<Promise<string>>>; // string

// Distributive conditional types
type ToArray<T> = T extends any ? T[] : never;
type NumOrStrArr = ToArray<number | string>; // number[] | string[]

// Non-distributive (wrap in tuple)
type ToArrayNonDist<T> = [T] extends [any] ? T[] : never;
type Mixed = ToArrayNonDist<number | string>; // (number | string)[]

// ─────────────────────────────────────────────
// 6. MAPPED TYPES
// ─────────────────────────────────────────────

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}

// Make all properties optional
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

// Make all properties required
type MyRequired<T> = {
  [K in keyof T]-?: T[K];
};

// Make all properties readonly
type MyReadonly<T> = {
  readonly [K in keyof T]: T[K];
};

// Pick specific properties
type MyPick<T, K extends keyof T> = {
  [P in K]: T[P];
};

// Omit specific properties
type MyOmit<T, K extends keyof T> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};

// Practical: Form state (all string values for form inputs)
type FormState<T> = {
  [K in keyof T]: string;
};

type UserFormState = FormState<User>;
// { id: string; name: string; email: string; age: string }

// ─────────────────────────────────────────────
// 7. TEMPLATE LITERAL TYPES
// ─────────────────────────────────────────────

type EventName = "click" | "focus" | "blur";
type EventHandler = `on${Capitalize<EventName>}`;
// "onClick" | "onFocus" | "onBlur"

type HttpEndpoint = `/${string}`;
type ApiEndpoint = `/api/v${1 | 2}/${string}`;

// Practical: CSS class builder
type Size = "sm" | "md" | "lg" | "xl";
type Variant = "primary" | "secondary" | "danger";
type ButtonClass = `btn-${Size}-${Variant}`;
// "btn-sm-primary" | "btn-sm-secondary" | ... (12 combinations)

export { identity, getProperty, TypedMap, createUseQuery };
export type {
  ApiResponse,
  UseQueryResult,
  IsString,
  ElementOf,
  EventHandler,
};
