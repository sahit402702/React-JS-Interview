/**
 * ============================================
 * TYPESCRIPT TYPE SYSTEM — Deep Dive
 * ============================================
 */

// ─────────────────────────────────────────────
// 1. PRIMITIVE TYPES
// ─────────────────────────────────────────────
let str: string = "hello";
let num: number = 42;
let bool: boolean = true;
let n: null = null;
let u: undefined = undefined;
let sym: symbol = Symbol("unique");
let big: bigint = 100n;

// ─────────────────────────────────────────────
// 2. INTERFACE vs TYPE
// ─────────────────────────────────────────────

/**
 * ┌────────────────────────┬────────────┬──────────┐
 * │ Feature                │ Interface  │ Type     │
 * ├────────────────────────┼────────────┼──────────┤
 * │ Object shape           │ ✅         │ ✅       │
 * │ Extend/Inherit         │ extends    │ &        │
 * │ Declaration merging    │ ✅         │ ❌       │
 * │ Union types            │ ❌         │ ✅       │
 * │ Mapped types           │ ❌         │ ✅       │
 * │ Primitives             │ ❌         │ ✅       │
 * │ Tuple                  │ ❌         │ ✅       │
 * │ Computed properties    │ ❌         │ ✅       │
 * └────────────────────────┴────────────┴──────────┘
 *
 * Rule of thumb:
 * - Use `interface` for object shapes (APIs, component props)
 * - Use `type` for unions, intersections, computed types
 */

// Interface — extensible, mergeable
interface User {
  id: number;
  name: string;
  email: string;
}

interface Admin extends User {
  permissions: string[];
}

// Declaration merging (interfaces only)
interface User {
  avatar?: string; // merged with above
}

// Type — flexible, composable
type ID = string | number;
type Status = "active" | "inactive" | "pending";
type Coordinates = [number, number];

type UserWithStatus = User & { status: Status };

// ─────────────────────────────────────────────
// 3. UNION & INTERSECTION TYPES
// ─────────────────────────────────────────────

// Union (OR) — value can be one of several types
type Result<T> = { success: true; data: T } | { success: false; error: string };

function handleResult(result: Result<User>) {
  if (result.success) {
    console.log(result.data.name); // TypeScript narrows to success branch
  } else {
    console.error(result.error); // TypeScript narrows to error branch
  }
}

// Intersection (AND) — combines all properties
type Timestamped = { createdAt: Date; updatedAt: Date };
type SoftDeletable = { deletedAt: Date | null };
type AuditableUser = User & Timestamped & SoftDeletable;

// ─────────────────────────────────────────────
// 4. LITERAL TYPES & NARROWING
// ─────────────────────────────────────────────

// Literal types
type Direction = "north" | "south" | "east" | "west";
type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;

// Type narrowing
function processValue(value: string | number | boolean) {
  if (typeof value === "string") {
    return value.toUpperCase(); // string methods available
  }
  if (typeof value === "number") {
    return value.toFixed(2); // number methods available
  }
  return value ? "yes" : "no"; // boolean
}

// instanceof narrowing
class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
  }
}

function handleError(error: Error | ApiError) {
  if (error instanceof ApiError) {
    console.log(`HTTP ${error.statusCode}: ${error.message}`);
  } else {
    console.log(`Error: ${error.message}`);
  }
}

// `in` operator narrowing
interface Dog {
  bark(): void;
}
interface Cat {
  meow(): void;
}

function makeSound(animal: Dog | Cat) {
  if ("bark" in animal) {
    animal.bark();
  } else {
    animal.meow();
  }
}

// Custom type guard
function isString(value: unknown): value is string {
  return typeof value === "string";
}

function process(value: unknown) {
  if (isString(value)) {
    console.log(value.toUpperCase()); // typed as string
  }
}

// ─────────────────────────────────────────────
// 5. INDEX SIGNATURES & RECORD TYPE
// ─────────────────────────────────────────────

// Index signature
interface StringMap {
  [key: string]: string;
}

// Record type (cleaner)
type UserRoles = Record<string, "admin" | "user" | "viewer">;

const roles: UserRoles = {
  alice: "admin",
  bob: "user",
  charlie: "viewer",
};

// ─────────────────────────────────────────────
// 6. CONST ASSERTIONS
// ─────────────────────────────────────────────

// Without `as const` — types are widened
const config = {
  endpoint: "/api", // string
  retries: 3, // number
  methods: ["GET", "POST"], // string[]
};

// With `as const` — types are narrowed to literals
const configConst = {
  endpoint: "/api", // "/api"
  retries: 3, // 3
  methods: ["GET", "POST"], // readonly ["GET", "POST"]
} as const;

// Useful for creating type-safe enums
const COLORS = {
  RED: "#ff0000",
  GREEN: "#00ff00",
  BLUE: "#0000ff",
} as const;

type Color = (typeof COLORS)[keyof typeof COLORS]; // "#ff0000" | "#00ff00" | "#0000ff"

export type { User, Admin, Result, Status, ID };
