/**
 * ============================================
 * ADVANCED TYPESCRIPT PATTERNS
 * ============================================
 */

// ─────────────────────────────────────────────
// 1. DISCRIMINATED UNIONS (Tagged Unions)
// ─────────────────────────────────────────────

/**
 * Each variant has a common "discriminant" property (`type`)
 * TypeScript uses it for exhaustive type narrowing.
 * Used heavily in Redux actions and state machines.
 */

type Shape =
  | { type: "circle"; radius: number }
  | { type: "rectangle"; width: number; height: number }
  | { type: "triangle"; base: number; height: number };

function calculateArea(shape: Shape): number {
  switch (shape.type) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "rectangle":
      return shape.width * shape.height;
    case "triangle":
      return (shape.base * shape.height) / 2;
    default:
      // Exhaustiveness check — errors if a case is missing
      const _exhaustive: never = shape;
      return _exhaustive;
  }
}

// Real-world: Component state machine
type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: Error };

function renderState<T>(state: AsyncState<T>): string {
  switch (state.status) {
    case "idle":
      return "Ready to start";
    case "loading":
      return "Loading...";
    case "success":
      return `Data: ${JSON.stringify(state.data)}`;
    case "error":
      return `Error: ${state.error.message}`;
  }
}

// ─────────────────────────────────────────────
// 2. BRANDED / NOMINAL TYPES
// ─────────────────────────────────────────────

/**
 * TypeScript's type system is structural (not nominal).
 * Branded types add a phantom tag to prevent mixing up
 * structurally identical but semantically different types.
 */

type Brand<T, B extends string> = T & { __brand: B };

type USD = Brand<number, "USD">;
type EUR = Brand<number, "EUR">;
type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

// Constructor functions
function usd(amount: number): USD {
  return amount as USD;
}

function eur(amount: number): EUR {
  return amount as EUR;
}

function userId(id: string): UserId {
  return id as UserId;
}

// Now TypeScript prevents accidentally mixing them
function chargeInUSD(amount: USD): void {
  console.log(`Charging $${amount}`);
}

chargeInUSD(usd(100)); // ✅
// chargeInUSD(eur(100)); // ❌ Type error!
// chargeInUSD(100);       // ❌ Type error!

function getUser(id: UserId): void {
  console.log(`Fetching user ${id}`);
}

getUser(userId("user-1")); // ✅
// getUser("user-1");       // ❌ Type error!

// ─────────────────────────────────────────────
// 3. TYPE-SAFE EVENT EMITTER
// ─────────────────────────────────────────────

interface EventMap {
  userCreated: { userId: string; name: string };
  userDeleted: { userId: string };
  orderPlaced: { orderId: string; amount: number };
}

class TypedEventEmitter<Events extends Record<string, any>> {
  private listeners = new Map<keyof Events, Set<Function>>();

  on<K extends keyof Events>(
    event: K,
    listener: (payload: Events[K]) => void
  ): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(listener);
    };
  }

  emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    this.listeners.get(event)?.forEach((fn) => fn(payload));
  }
}

const emitter = new TypedEventEmitter<EventMap>();

// ✅ Type-safe — payload is inferred
emitter.on("userCreated", (payload) => {
  console.log(payload.userId, payload.name);
});

emitter.emit("userCreated", { userId: "1", name: "Alice" });
// emitter.emit('userCreated', { userId: '1' }); // ❌ missing `name`

// ─────────────────────────────────────────────
// 4. BUILDER PATTERN WITH TYPE ACCUMULATION
// ─────────────────────────────────────────────

type QueryConfig = {
  table?: string;
  where?: string;
  orderBy?: string;
  limit?: number;
};

class QueryBuilder<Config extends Partial<QueryConfig> = {}> {
  private config: QueryConfig = {};

  from<T extends string>(
    table: T
  ): QueryBuilder<Config & { table: T }> {
    this.config.table = table;
    return this as any;
  }

  where(condition: string): QueryBuilder<Config & { where: string }> {
    this.config.where = condition;
    return this as any;
  }

  orderBy(field: string): QueryBuilder<Config & { orderBy: string }> {
    this.config.orderBy = field;
    return this as any;
  }

  limit(n: number): QueryBuilder<Config & { limit: number }> {
    this.config.limit = n;
    return this as any;
  }

  // Only callable when `table` has been set
  build(this: QueryBuilder<{ table: string }>): string {
    const parts = [`SELECT * FROM ${this.config.table}`];
    if (this.config.where) parts.push(`WHERE ${this.config.where}`);
    if (this.config.orderBy) parts.push(`ORDER BY ${this.config.orderBy}`);
    if (this.config.limit) parts.push(`LIMIT ${this.config.limit}`);
    return parts.join(" ");
  }
}

const query = new QueryBuilder()
  .from("users")
  .where("age > 18")
  .orderBy("name")
  .limit(10)
  .build();

console.log(query);
// "SELECT * FROM users WHERE age > 18 ORDER BY name LIMIT 10"

// ─────────────────────────────────────────────
// 5. EXHAUSTIVE SWITCH HELPER
// ─────────────────────────────────────────────

function assertNever(value: never, message?: string): never {
  throw new Error(message ?? `Unexpected value: ${value}`);
}

type Theme = "light" | "dark" | "system";

function getThemeColors(theme: Theme) {
  switch (theme) {
    case "light":
      return { bg: "#fff", text: "#000" };
    case "dark":
      return { bg: "#000", text: "#fff" };
    case "system":
      return { bg: "#f5f5f5", text: "#333" };
    default:
      return assertNever(theme); // Compile error if case is missing
  }
}

// ─────────────────────────────────────────────
// 6. CONDITIONAL PROPS PATTERN (React)
// ─────────────────────────────────────────────

/**
 * Enforce that certain props are required together
 * or mutually exclusive.
 */

// Either `href` (link) or `onClick` (button), never both
type LinkProps = {
  variant: "link";
  href: string;
  onClick?: never;
};

type ButtonProps = {
  variant: "button";
  onClick: () => void;
  href?: never;
};

type ActionProps = LinkProps | ButtonProps;

/**
 * ```tsx
 * function Action(props: ActionProps) {
 *   if (props.variant === 'link') {
 *     return <a href={props.href}>Click</a>;
 *   }
 *   return <button onClick={props.onClick}>Click</button>;
 * }
 *
 * <Action variant="link" href="/about" />  // ✅
 * <Action variant="button" onClick={fn} /> // ✅
 * <Action variant="link" onClick={fn} />   // ❌ Type error
 * ```
 */

export {
  calculateArea,
  renderState,
  usd,
  eur,
  userId,
  TypedEventEmitter,
  QueryBuilder,
  assertNever,
};
export type { Shape, AsyncState, Brand, ActionProps };
