/**
 * ============================================================
 *  18C — Behavioral Design Patterns
 * ============================================================
 *
 * Patterns that deal with communication between objects.
 * These are the most commonly asked patterns at senior level.
 */

// ═══════════════════════════════════════════════════════════
// 1. OBSERVER / PUB-SUB
// ═══════════════════════════════════════════════════════════

/**
 * Define a one-to-many dependency so that when one object
 * changes state, all dependents are notified.
 *
 * This is THE foundational pattern for frontend:
 *  - DOM events
 *  - React state updates → re-renders
 *  - Redux / Zustand subscribers
 *  - RxJS Observables
 *  - WebSocket message handlers
 */

// === Type-safe Observer ===
type EventMap = Record<string, any>;

class TypedEventEmitter<Events extends EventMap> {
  private listeners = new Map<keyof Events, Set<(data: any) => void>>();

  on<K extends keyof Events>(event: K, callback: (data: Events[K]) => void): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function (cleanup pattern)
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  emit<K extends keyof Events>(event: K, data: Events[K]): void {
    this.listeners.get(event)?.forEach((cb) => cb(data));
  }

  removeAllListeners(event?: keyof Events): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }
}

// Usage with type safety:
interface AppEvents {
  'user:login': { userId: string; email: string };
  'user:logout': void;
  'cart:update': { items: Array<{ id: string; qty: number }> };
  'theme:change': 'light' | 'dark';
}

// const bus = new TypedEventEmitter<AppEvents>();
// bus.on('user:login', (data) => {
//   data.userId  // ← TypeScript knows this is string
// });

// === Store with Observer (how Zustand works internally) ===
function createStore<T>(initialState: T) {
  let state = initialState;
  const listeners = new Set<(state: T) => void>();

  return {
    getState: () => state,

    setState: (partial: Partial<T> | ((prev: T) => Partial<T>)) => {
      const nextPartial = typeof partial === 'function' ? partial(state) : partial;
      state = { ...state, ...nextPartial };
      listeners.forEach((listener) => listener(state));
    },

    subscribe: (listener: (state: T) => void): (() => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

// ═══════════════════════════════════════════════════════════
// 2. STRATEGY
// ═══════════════════════════════════════════════════════════

/**
 * Define a family of algorithms, encapsulate each one,
 * and make them interchangeable.
 *
 * Frontend uses:
 *  - Form validation strategies
 *  - Sorting strategies
 *  - Authentication strategies
 *  - Pricing calculation
 *  - Payment processing
 */

// === Validation Strategy (Real Interview — Revolut) ===
interface ValidationStrategy {
  validate(value: string): { valid: boolean; error?: string };
}

class RequiredValidation implements ValidationStrategy {
  validate(value: string) {
    return value.trim().length > 0
      ? { valid: true }
      : { valid: false, error: 'This field is required' };
  }
}

class EmailValidation implements ValidationStrategy {
  validate(value: string) {
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    return isValid
      ? { valid: true }
      : { valid: false, error: 'Please enter a valid email address' };
  }
}

class PasswordValidation implements ValidationStrategy {
  validate(value: string) {
    const checks = [
      { test: value.length >= 8, error: 'At least 8 characters' },
      { test: /[A-Z]/.test(value), error: 'At least one uppercase letter' },
      { test: /[a-z]/.test(value), error: 'At least one lowercase letter' },
      { test: /\d/.test(value), error: 'At least one number' },
      { test: /[!@#$%^&*]/.test(value), error: 'At least one special character' },
    ];

    const failed = checks.filter((c) => !c.test);
    return failed.length === 0
      ? { valid: true }
      : { valid: false, error: failed.map((f) => f.error).join(', ') };
  }
}

class UKPostcodeValidation implements ValidationStrategy {
  validate(value: string) {
    const isValid = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(value);
    return isValid
      ? { valid: true }
      : { valid: false, error: 'Please enter a valid UK postcode' };
  }
}

// Validator uses strategies
class FormValidator {
  private strategies = new Map<string, ValidationStrategy[]>();

  addRule(field: string, strategy: ValidationStrategy): this {
    if (!this.strategies.has(field)) this.strategies.set(field, []);
    this.strategies.get(field)!.push(strategy);
    return this;
  }

  validate(data: Record<string, string>): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    for (const [field, strategies] of this.strategies) {
      const value = data[field] || '';
      const fieldErrors: string[] = [];

      for (const strategy of strategies) {
        const result = strategy.validate(value);
        if (!result.valid && result.error) {
          fieldErrors.push(result.error);
        }
      }

      if (fieldErrors.length > 0) {
        errors[field] = fieldErrors;
      }
    }

    return errors;
  }
}

// Usage:
// const validator = new FormValidator()
//   .addRule('email', new RequiredValidation())
//   .addRule('email', new EmailValidation())
//   .addRule('password', new RequiredValidation())
//   .addRule('password', new PasswordValidation())
//   .addRule('postcode', new UKPostcodeValidation());
//
// const errors = validator.validate({
//   email: 'test@example.com',
//   password: 'weak',
//   postcode: 'SW1A 1AA',
// });

// === Auth Strategy (Real Interview — Monzo) ===
interface AuthStrategy {
  authenticate(): Promise<{ token: string; user: { id: string; name: string } }>;
  getProviderName(): string;
}

class GoogleAuthStrategy implements AuthStrategy {
  getProviderName() { return 'Google'; }
  async authenticate() {
    // In real code: redirect to Google OAuth, handle callback
    return { token: 'google_token', user: { id: '1', name: 'Google User' } };
  }
}

class GitHubAuthStrategy implements AuthStrategy {
  getProviderName() { return 'GitHub'; }
  async authenticate() {
    return { token: 'github_token', user: { id: '2', name: 'GitHub User' } };
  }
}

class EmailAuthStrategy implements AuthStrategy {
  constructor(private email: string, private password: string) {}
  getProviderName() { return 'Email'; }
  async authenticate() {
    return { token: 'email_token', user: { id: '3', name: this.email } };
  }
}

// Auth service uses strategy pattern
class AuthManager {
  async login(strategy: AuthStrategy) {
    console.log(`Authenticating with ${strategy.getProviderName()}...`);
    const result = await strategy.authenticate();
    // Store token, update state, etc.
    return result;
  }
}

// ═══════════════════════════════════════════════════════════
// 3. COMMAND
// ═══════════════════════════════════════════════════════════

/**
 * Encapsulate a request as an object.
 * Key benefit: undo/redo, queuing, logging.
 *
 * Frontend uses:
 *  - Undo/redo in editors (Figma, Google Docs)
 *  - Action queues / offline sync
 *  - Macro recording
 *  - Transaction management
 */

interface Command {
  execute(): void;
  undo(): void;
  description: string;
}

// Text editor commands
class InsertTextCommand implements Command {
  description: string;

  constructor(
    private doc: { content: string },
    private position: number,
    private text: string
  ) {
    this.description = `Insert "${text}" at position ${position}`;
  }

  execute(): void {
    const before = this.doc.content.slice(0, this.position);
    const after = this.doc.content.slice(this.position);
    this.doc.content = before + this.text + after;
  }

  undo(): void {
    const before = this.doc.content.slice(0, this.position);
    const after = this.doc.content.slice(this.position + this.text.length);
    this.doc.content = before + after;
  }
}

class DeleteTextCommand implements Command {
  description: string;
  private deletedText = '';

  constructor(
    private doc: { content: string },
    private position: number,
    private length: number
  ) {
    this.description = `Delete ${length} chars at position ${position}`;
  }

  execute(): void {
    this.deletedText = this.doc.content.slice(
      this.position,
      this.position + this.length
    );
    const before = this.doc.content.slice(0, this.position);
    const after = this.doc.content.slice(this.position + this.length);
    this.doc.content = before + after;
  }

  undo(): void {
    const before = this.doc.content.slice(0, this.position);
    const after = this.doc.content.slice(this.position);
    this.doc.content = before + this.deletedText + after;
  }
}

// Command Manager with undo/redo history
class CommandManager {
  private history: Command[] = [];
  private undoneStack: Command[] = [];

  execute(command: Command): void {
    command.execute();
    this.history.push(command);
    this.undoneStack = []; // Clear redo stack on new action
  }

  undo(): void {
    const command = this.history.pop();
    if (command) {
      command.undo();
      this.undoneStack.push(command);
    }
  }

  redo(): void {
    const command = this.undoneStack.pop();
    if (command) {
      command.execute();
      this.history.push(command);
    }
  }

  canUndo(): boolean {
    return this.history.length > 0;
  }

  canRedo(): boolean {
    return this.undoneStack.length > 0;
  }

  getHistory(): string[] {
    return this.history.map((c) => c.description);
  }
}

// ═══════════════════════════════════════════════════════════
// 4. MEDIATOR
// ═══════════════════════════════════════════════════════════

/**
 * Define an object that encapsulates how a set of objects interact.
 * Reduces coupling between communicating objects.
 *
 * Frontend uses:
 *  - Chat room
 *  - Form field dependencies
 *  - Complex component coordination
 */

// === Form Mediator (Real Interview — Wise) ===
interface FormField {
  name: string;
  value: any;
  disabled: boolean;
  visible: boolean;
  onChange(value: any): void;
}

class FormMediator {
  private fields = new Map<string, FormField>();
  private rules: Array<(fields: Map<string, FormField>) => void> = [];

  register(field: FormField): void {
    this.fields.set(field.name, field);
  }

  addRule(rule: (fields: Map<string, FormField>) => void): void {
    this.rules.push(rule);
  }

  notify(fieldName: string, value: any): void {
    const field = this.fields.get(fieldName);
    if (field) {
      field.value = value;
      // Apply all rules after any field change
      this.rules.forEach((rule) => rule(this.fields));
    }
  }
}

// Usage example: Country/City form fields
// const mediator = new FormMediator();
// mediator.addRule((fields) => {
//   const country = fields.get('country');
//   const city = fields.get('city');
//   const postcode = fields.get('postcode');
//   if (country && city) {
//     city.disabled = !country.value; // Disable city until country selected
//   }
//   if (country && postcode) {
//     // Show postcode only for UK
//     postcode.visible = country.value === 'UK';
//   }
// });

// ═══════════════════════════════════════════════════════════
// 5. STATE PATTERN (Finite State Machine)
// ═══════════════════════════════════════════════════════════

/**
 * Allow an object to alter its behavior when its
 * internal state changes.
 *
 * Frontend uses:
 *  - Component lifecycle states
 *  - Async operation states (idle/loading/success/error)
 *  - Wizard / multi-step forms
 *  - Media player states
 *  - Authentication flow
 */

// === Generic State Machine ===
type StateConfig<S extends string, E extends string> = {
  [state in S]: {
    on?: Partial<Record<E, S>>;
    enter?: () => void;
    exit?: () => void;
  };
};

class StateMachine<S extends string, E extends string> {
  private currentState: S;
  private listeners = new Set<(state: S) => void>();

  constructor(
    private config: StateConfig<S, E>,
    initialState: S
  ) {
    this.currentState = initialState;
    this.config[initialState]?.enter?.();
  }

  getState(): S {
    return this.currentState;
  }

  send(event: E): S {
    const stateConfig = this.config[this.currentState];
    const nextState = stateConfig.on?.[event];

    if (nextState) {
      stateConfig.exit?.();
      this.currentState = nextState;
      this.config[nextState]?.enter?.();
      this.listeners.forEach((fn) => fn(nextState));
    }

    return this.currentState;
  }

  subscribe(listener: (state: S) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

// Example: Async data fetching state machine
type FetchState = 'idle' | 'loading' | 'success' | 'error';
type FetchEvent = 'FETCH' | 'RESOLVE' | 'REJECT' | 'RESET';

const fetchMachineConfig: StateConfig<FetchState, FetchEvent> = {
  idle: {
    on: { FETCH: 'loading' },
  },
  loading: {
    on: { RESOLVE: 'success', REJECT: 'error' },
    enter: () => console.log('Loading started...'),
  },
  success: {
    on: { RESET: 'idle', FETCH: 'loading' },
    enter: () => console.log('Data loaded!'),
  },
  error: {
    on: { RESET: 'idle', FETCH: 'loading' },
    enter: () => console.log('Error occurred'),
  },
};

// const fetchMachine = new StateMachine(fetchMachineConfig, 'idle');
// fetchMachine.send('FETCH');   // → 'loading'
// fetchMachine.send('RESOLVE'); // → 'success'
// fetchMachine.send('RESET');   // → 'idle'

// === Multi-step Form State Machine ===
type WizardState = 'personal' | 'address' | 'payment' | 'review' | 'submitted';
type WizardEvent = 'NEXT' | 'BACK' | 'SUBMIT' | 'RESET';

const wizardConfig: StateConfig<WizardState, WizardEvent> = {
  personal: { on: { NEXT: 'address' } },
  address: { on: { NEXT: 'payment', BACK: 'personal' } },
  payment: { on: { NEXT: 'review', BACK: 'address' } },
  review: { on: { SUBMIT: 'submitted', BACK: 'payment' } },
  submitted: { on: { RESET: 'personal' } },
};

// ═══════════════════════════════════════════════════════════
// 6. ITERATOR
// ═══════════════════════════════════════════════════════════

/**
 * Provide a way to access elements of a collection
 * sequentially without exposing its underlying representation.
 *
 * JavaScript has built-in iterator protocol:
 * Symbol.iterator, for...of, spread, destructuring.
 */

// Custom iterable for paginated API data
class PaginatedCollection<T> implements Iterable<T> {
  private pages: T[][] = [];

  addPage(items: T[]): void {
    this.pages.push(items);
  }

  *[Symbol.iterator](): Iterator<T> {
    for (const page of this.pages) {
      for (const item of page) {
        yield item;
      }
    }
  }

  // Lazy iteration with async generator
  static async *fetchAll<T>(
    fetchPage: (page: number) => Promise<{ data: T[]; hasMore: boolean }>
  ): AsyncGenerator<T> {
    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const result = await fetchPage(page);
      for (const item of result.data) {
        yield item;
      }
      hasMore = result.hasMore;
      page++;
    }
  }
}

// Usage:
// for await (const user of PaginatedCollection.fetchAll(fetchUsersPage)) {
//   console.log(user); // Processes one user at a time, loads pages as needed
// }

export {
  TypedEventEmitter,
  createStore,
  FormValidator,
  RequiredValidation,
  EmailValidation,
  PasswordValidation,
  UKPostcodeValidation,
  AuthManager,
  GoogleAuthStrategy,
  GitHubAuthStrategy,
  EmailAuthStrategy,
  InsertTextCommand,
  DeleteTextCommand,
  CommandManager,
  FormMediator,
  StateMachine,
  fetchMachineConfig,
  wizardConfig,
  PaginatedCollection,
};
export type { AppEvents, Command, AuthStrategy, ValidationStrategy };
