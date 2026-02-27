/**
 * ============================================
 * UTILITY TYPES — Built-in & Custom
 * ============================================
 */

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  role: "admin" | "user";
  createdAt: Date;
}

// ─────────────────────────────────────────────
// 1. BUILT-IN UTILITY TYPES
// ─────────────────────────────────────────────

// Partial<T> — all props optional
type UpdateUserDTO = Partial<User>;
// { id?: number; name?: string; email?: string; ... }

// Required<T> — all props required
type CompleteUser = Required<Partial<User>>;

// Readonly<T> — all props immutable
type FrozenUser = Readonly<User>;
// const user: FrozenUser = { ... };
// user.name = 'Bob'; // ❌ Error!

// Pick<T, K> — select specific props
type UserPreview = Pick<User, "id" | "name" | "role">;
// { id: number; name: string; role: 'admin' | 'user' }

// Omit<T, K> — exclude specific props
type PublicUser = Omit<User, "email" | "createdAt">;

// Record<K, V> — construct object type
type UserById = Record<number, User>;
type PageRoutes = Record<string, () => void>;

// Exclude<T, U> — remove types from union
type NonAdminRole = Exclude<User["role"], "admin">; // "user"

// Extract<T, U> — extract types from union
type AdminRole = Extract<User["role"], "admin">; // "admin"

// NonNullable<T>
type MaybeString = string | null | undefined;
type DefiniteString = NonNullable<MaybeString>; // string

// ReturnType<T>
function createUser() {
  return { id: 1, name: "Alice" };
}
type CreatedUser = ReturnType<typeof createUser>;
// { id: number; name: string }

// Parameters<T>
function greet(name: string, age: number): string {
  return `${name} is ${age}`;
}
type GreetParams = Parameters<typeof greet>; // [string, number]

// ─────────────────────────────────────────────
// 2. CUSTOM UTILITY TYPES
// ─────────────────────────────────────────────

/** Make specific properties optional */
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
type CreateUserDTO = PartialBy<User, "id" | "createdAt">;
// id and createdAt are optional, rest required

/** Make specific properties required */
type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

/** Deep Partial — recursively make all props optional */
type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

interface AppConfig {
  database: {
    host: string;
    port: number;
    credentials: {
      username: string;
      password: string;
    };
  };
  server: {
    port: number;
    cors: boolean;
  };
}

type PartialConfig = DeepPartial<AppConfig>;
// All nested properties are optional

/** Deep Readonly */
type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

/** Nullable — make all props nullable */
type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

/** Mutable — remove readonly from all props */
type Mutable<T> = {
  -readonly [K in keyof T]: T[K];
};

/** Get keys of specific value type */
type KeysOfType<T, V> = {
  [K in keyof T]: T[K] extends V ? K : never;
}[keyof T];

type StringKeys = KeysOfType<User, string>; // "name" | "email"
type NumberKeys = KeysOfType<User, number>; // "id" | "age"

/** Rename keys */
type RenameKey<T, Old extends keyof T, New extends string> = Omit<T, Old> & {
  [K in New]: T[Old];
};

type RenamedUser = RenameKey<User, "name", "fullName">;
// { id: number; fullName: string; email: string; ... }

// ─────────────────────────────────────────────
// 3. PRACTICAL: API RESPONSE TYPES
// ─────────────────────────────────────────────

type ApiSuccess<T> = {
  status: "success";
  data: T;
  meta?: {
    page: number;
    total: number;
    limit: number;
  };
};

type ApiError = {
  status: "error";
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
};

type ApiResponse<T> = ApiSuccess<T> | ApiError;

// Usage with type guard
function isApiSuccess<T>(response: ApiResponse<T>): response is ApiSuccess<T> {
  return response.status === "success";
}

function handleResponse(response: ApiResponse<User>) {
  if (isApiSuccess(response)) {
    console.log(response.data.name); // ✅ narrowed
  } else {
    console.error(response.error.message); // ✅ narrowed
  }
}

// ─────────────────────────────────────────────
// 4. PRACTICAL: BUILDER PATTERN WITH TYPES
// ─────────────────────────────────────────────

type BuilderState = {
  host?: string;
  port?: number;
  secure?: boolean;
  path?: string;
};

type RequiredKeys<T, K extends keyof T> = T & Required<Pick<T, K>>;

class UrlBuilder {
  private state: BuilderState = {};

  host(host: string): this {
    this.state.host = host;
    return this;
  }

  port(port: number): this {
    this.state.port = port;
    return this;
  }

  secure(secure = true): this {
    this.state.secure = secure;
    return this;
  }

  path(path: string): this {
    this.state.path = path;
    return this;
  }

  build(): string {
    const { host = "localhost", port = 80, secure = false, path = "/" } = this.state;
    const protocol = secure ? "https" : "http";
    return `${protocol}://${host}:${port}${path}`;
  }
}

const url = new UrlBuilder().host("api.example.com").port(443).secure().path("/users").build();
console.log(url); // "https://api.example.com:443/users"

export type {
  UpdateUserDTO,
  PartialBy,
  RequiredBy,
  DeepPartial,
  DeepReadonly,
  Nullable,
  Mutable,
  KeysOfType,
  ApiResponse,
};
export { isApiSuccess, UrlBuilder };
