/**
 * ============================================================
 *  18B — Structural Design Patterns
 * ============================================================
 *
 * Patterns that deal with object composition and relationships.
 * These patterns simplify complex structures and relationships.
 */

// ═══════════════════════════════════════════════════════════
// 1. ADAPTER
// ═══════════════════════════════════════════════════════════

/**
 * Convert the interface of one class to another interface
 * that clients expect.
 *
 * Frontend uses:
 *  - Normalize different API responses to a common format
 *  - Wrap third-party libraries to match your interface
 *  - Legacy code integration
 */

// --- Different APIs return user data differently ---
interface LegacyUser {
  first_name: string;
  last_name: string;
  email_address: string;
  phone_number: string;
}

interface ModernUser {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

// Adapter: normalize legacy to modern format
function adaptLegacyUser(user: LegacyUser): ModernUser {
  return {
    firstName: user.first_name,
    lastName: user.last_name,
    email: user.email_address,
    phone: user.phone_number,
  };
}

// Class-based adapter for third-party analytics
interface AnalyticsProvider {
  track(event: string, properties: Record<string, any>): void;
  identify(userId: string, traits: Record<string, any>): void;
}

class GoogleAnalyticsAdapter implements AnalyticsProvider {
  track(event: string, properties: Record<string, any>): void {
    // GA uses different method signature
    // (window as any).gtag('event', event, properties);
    console.log(`GA: ${event}`, properties);
  }

  identify(userId: string, traits: Record<string, any>): void {
    // GA uses 'set' instead of 'identify'
    // (window as any).gtag('set', 'user_properties', { user_id: userId, ...traits });
    console.log(`GA identify: ${userId}`, traits);
  }
}

class MixpanelAdapter implements AnalyticsProvider {
  track(event: string, properties: Record<string, any>): void {
    // mixpanel.track(event, properties);
    console.log(`Mixpanel: ${event}`, properties);
  }

  identify(userId: string, traits: Record<string, any>): void {
    // mixpanel.identify(userId); mixpanel.people.set(traits);
    console.log(`Mixpanel identify: ${userId}`, traits);
  }
}

// Now the app can use any analytics provider interchangeably
class AnalyticsService {
  constructor(private provider: AnalyticsProvider) {}

  trackPageView(page: string) {
    this.provider.track('page_view', { page });
  }

  trackClick(element: string) {
    this.provider.track('click', { element });
  }

  identifyUser(userId: string, traits: Record<string, any>) {
    this.provider.identify(userId, traits);
  }
}

// ═══════════════════════════════════════════════════════════
// 2. DECORATOR
// ═══════════════════════════════════════════════════════════

/**
 * Add behavior to objects dynamically without modifying them.
 *
 * Frontend uses:
 *  - Higher-Order Components (HOCs in React)
 *  - Middleware in Express/Redux
 *  - Logging, caching, authorization wrappers
 *  - TypeScript decorators (@decorator syntax)
 */

// === Function Decorator — Adding logging ===
function withLogging<T extends (...args: any[]) => any>(fn: T, name: string): T {
  return function (this: any, ...args: any[]) {
    console.log(`[${name}] called with:`, args);
    const result = fn.apply(this, args);
    console.log(`[${name}] returned:`, result);
    return result;
  } as T;
}

// === Function Decorator — Adding retry ===
function withRetry<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  maxRetries = 3,
  delay = 1000
): T {
  return async function (this: any, ...args: any[]) {
    let lastError: Error;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await fn.apply(this, args);
      } catch (error) {
        lastError = error as Error;
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, delay * Math.pow(2, attempt)));
        }
      }
    }

    throw lastError!;
  } as T;
}

// === Function Decorator — Adding caching ===
function withCache<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  ttlMs = 60_000
): T {
  const cache = new Map<string, { data: any; expiry: number }>();

  return async function (this: any, ...args: any[]) {
    const key = JSON.stringify(args);
    const cached = cache.get(key);

    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }

    const result = await fn.apply(this, args);
    cache.set(key, { data: result, expiry: Date.now() + ttlMs });
    return result;
  } as T;
}

// Composing decorators:
// const fetchUser = withCache(withRetry(withLogging(api.getUser, 'getUser')));

// === TypeScript Decorators (Stage 3) ===
// Note: Requires experimentalDecorators in tsconfig
function LogMethod(
  _target: any,
  propertyKey: string,
  descriptor: PropertyDescriptor
) {
  const original = descriptor.value;
  descriptor.value = function (...args: any[]) {
    console.log(`Calling ${propertyKey} with`, args);
    const result = original.apply(this, args);
    console.log(`${propertyKey} returned`, result);
    return result;
  };
  return descriptor;
}

// ═══════════════════════════════════════════════════════════
// 3. FACADE
// ═══════════════════════════════════════════════════════════

/**
 * Provide a simplified interface to a complex subsystem.
 *
 * Frontend uses:
 *  - Simplified API client
 *  - Complex library wrappers
 *  - Multi-step process orchestration
 */

// Complex subsystems
class AuthService {
  async login(email: string, password: string) {
    return { token: 'jwt_token', userId: '123' };
  }
  async refreshToken(token: string) {
    return { token: 'new_jwt_token' };
  }
}

class UserService {
  async getProfile(userId: string) {
    return { id: userId, name: 'John', email: 'john@example.com' };
  }
  async updatePreferences(userId: string, prefs: Record<string, any>) {
    return { ...prefs, updatedAt: new Date() };
  }
}

class NotificationService {
  async subscribe(userId: string, topics: string[]) {
    return { subscribed: topics };
  }
}

// Facade simplifies all of this
class AppFacade {
  private auth = new AuthService();
  private users = new UserService();
  private notifications = new NotificationService();

  async loginAndSetup(email: string, password: string) {
    // Step 1: Authenticate
    const { token, userId } = await this.auth.login(email, password);

    // Step 2: Load profile
    const profile = await this.users.getProfile(userId);

    // Step 3: Subscribe to notifications
    await this.notifications.subscribe(userId, ['orders', 'updates']);

    return { token, profile };
  }

  async updateUserSettings(userId: string, settings: Record<string, any>) {
    const updated = await this.users.updatePreferences(userId, settings);
    return updated;
  }
}

// ═══════════════════════════════════════════════════════════
// 4. PROXY
// ═══════════════════════════════════════════════════════════

/**
 * Control access to another object.
 *
 * Frontend uses:
 *  - Lazy loading of heavy resources
 *  - Access control
 *  - Logging/monitoring
 *  - Caching proxy
 *  - Virtual proxy for images/components
 */

// === Validation Proxy ===
interface FormData {
  name: string;
  email: string;
  age: number;
}

function createValidatedForm(initial: FormData): FormData {
  const validators: Record<string, (value: any) => boolean> = {
    name: (v: string) => v.length >= 2 && v.length <= 50,
    email: (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    age: (v: number) => v >= 18 && v <= 120,
  };

  return new Proxy(initial, {
    set(target, prop: string, value) {
      const validator = validators[prop];
      if (validator && !validator(value)) {
        throw new Error(`Invalid value for ${prop}: ${value}`);
      }
      (target as any)[prop] = value;
      return true;
    },

    get(target, prop: string) {
      console.log(`Accessing ${prop}`);
      return (target as any)[prop];
    },
  });
}

// === Lazy Loading Proxy ===
class HeavyImage {
  constructor(private url: string) {
    // Simulate expensive loading
    console.log(`Loading image from ${url}...`);
  }

  display(): string {
    return `Displaying image: ${this.url}`;
  }
}

class LazyImageProxy {
  private image: HeavyImage | null = null;

  constructor(private url: string) {}

  display(): string {
    if (!this.image) {
      this.image = new HeavyImage(this.url); // Only loads when needed
    }
    return this.image.display();
  }
}

// === API Caching Proxy (Real Interview — Revolut) ===
function createCachingProxy<T extends Record<string, (...args: any[]) => Promise<any>>>(
  api: T,
  cacheDurationMs = 30_000
): T {
  const cache = new Map<string, { data: any; timestamp: number }>();

  return new Proxy(api, {
    get(target, prop: string) {
      const original = target[prop];
      if (typeof original !== 'function') return original;

      return async (...args: any[]) => {
        const cacheKey = `${prop}:${JSON.stringify(args)}`;
        const cached = cache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < cacheDurationMs) {
          console.log(`Cache hit: ${cacheKey}`);
          return cached.data;
        }

        console.log(`Cache miss: ${cacheKey}`);
        const result = await original.apply(target, args);
        cache.set(cacheKey, { data: result, timestamp: Date.now() });
        return result;
      };
    },
  }) as T;
}

// ═══════════════════════════════════════════════════════════
// 5. COMPOSITE
// ═══════════════════════════════════════════════════════════

/**
 * Compose objects into tree structures.
 * Treat individual objects and compositions uniformly.
 *
 * Frontend uses:
 *  - Menu systems
 *  - File explorers
 *  - Component trees
 *  - Permission trees
 */

interface UIComponent {
  name: string;
  render(indent?: number): string;
}

class LeafComponent implements UIComponent {
  constructor(public name: string, private content: string) {}

  render(indent = 0): string {
    return ' '.repeat(indent) + `<${this.name}>${this.content}</${this.name}>`;
  }
}

class CompositeComponent implements UIComponent {
  private children: UIComponent[] = [];

  constructor(public name: string) {}

  add(child: UIComponent): this {
    this.children.push(child);
    return this;
  }

  remove(child: UIComponent): void {
    const idx = this.children.indexOf(child);
    if (idx !== -1) this.children.splice(idx, 1);
  }

  render(indent = 0): string {
    const padding = ' '.repeat(indent);
    const childOutput = this.children.map((c) => c.render(indent + 2)).join('\n');
    return `${padding}<${this.name}>\n${childOutput}\n${padding}</${this.name}>`;
  }
}

// Usage:
// const nav = new CompositeComponent('nav')
//   .add(new LeafComponent('a', 'Home'))
//   .add(new LeafComponent('a', 'About'))
//   .add(new CompositeComponent('div')
//     .add(new LeafComponent('a', 'Products'))
//     .add(new LeafComponent('a', 'Services'))
//   );
// console.log(nav.render());

export {
  adaptLegacyUser,
  GoogleAnalyticsAdapter,
  MixpanelAdapter,
  AnalyticsService,
  withLogging,
  withRetry,
  withCache,
  LogMethod,
  AppFacade,
  createValidatedForm,
  LazyImageProxy,
  createCachingProxy,
  LeafComponent,
  CompositeComponent,
};
export type { AnalyticsProvider, LegacyUser, ModernUser };
