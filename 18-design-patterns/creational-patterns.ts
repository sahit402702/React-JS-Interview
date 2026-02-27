/**
 * ============================================================
 *  18A — Creational Design Patterns
 * ============================================================
 *
 * Patterns that deal with object creation mechanisms.
 * Senior interviews at Bloomberg, Goldman Sachs, Amazon, Revolut.
 */

// ═══════════════════════════════════════════════════════════
// 1. SINGLETON
// ═══════════════════════════════════════════════════════════

/**
 * Ensure a class has only one instance and provide a
 * global point of access.
 *
 * Frontend uses:
 *  - Config manager
 *  - Logger
 *  - Analytics service
 *  - WebSocket connection manager
 *  - Zustand / Redux stores (singletons by design)
 */

// === Classic Singleton ===
class Logger {
  private static instance: Logger;
  private logs: Array<{ level: string; message: string; timestamp: Date }> = [];

  private constructor() {} // Private constructor prevents direct instantiation

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  log(level: 'info' | 'warn' | 'error', message: string): void {
    this.logs.push({ level, message, timestamp: new Date() });
    console.log(`[${level.toUpperCase()}] ${message}`);
  }

  getLogs() {
    return [...this.logs];
  }
}

// Usage:
// const logger = Logger.getInstance();
// logger.log('info', 'App started');

// === Module Singleton (preferred in modern JS/TS) ===
// In ES modules, each module is evaluated once — it IS a singleton.
const createAnalyticsService = () => {
  let events: Array<{ name: string; data: unknown; ts: number }> = [];
  let userId: string | null = null;

  return {
    identify(id: string) {
      userId = id;
    },
    track(name: string, data?: unknown) {
      events.push({ name, data, ts: Date.now() });
    },
    flush() {
      const batch = events;
      events = [];
      // Send to analytics endpoint
      return batch;
    },
    getEvents() {
      return [...events];
    },
  };
};

// This is automatically a singleton when imported:
// export const analytics = createAnalyticsService();

// === WebSocket Connection Manager (Real Interview) ===
class WebSocketManager {
  private static instance: WebSocketManager;
  private ws: WebSocket | null = null;
  private listeners = new Map<string, Set<(data: any) => void>>();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  private constructor(private url: string) {}

  static getInstance(url: string): WebSocketManager {
    if (!WebSocketManager.instance) {
      WebSocketManager.instance = new WebSocketManager(url);
    }
    return WebSocketManager.instance;
  }

  connect(): void {
    this.ws = new WebSocket(this.url);

    this.ws.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      this.listeners.get(type)?.forEach((fn) => fn(data));
    };

    this.ws.onclose = () => {
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        setTimeout(() => this.connect(), 1000 * Math.pow(2, this.reconnectAttempts));
      }
    };
  }

  subscribe(event: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(callback);
    return () => this.listeners.get(event)?.delete(callback);
  }

  send(type: string, data: unknown): void {
    this.ws?.send(JSON.stringify({ type, data }));
  }
}

// ═══════════════════════════════════════════════════════════
// 2. FACTORY
// ═══════════════════════════════════════════════════════════

/**
 * Create objects without specifying the exact class.
 * Decouple creation from usage.
 *
 * Frontend uses:
 *  - Component factories (dynamic form fields)
 *  - API client creation
 *  - Notification factories
 *  - Theme-specific component creation
 */

// === Simple Factory ===
interface Notification {
  type: string;
  title: string;
  message: string;
  render(): string;
}

class SuccessNotification implements Notification {
  type = 'success';
  constructor(public title: string, public message: string) {}
  render() {
    return `✅ ${this.title}: ${this.message}`;
  }
}

class ErrorNotification implements Notification {
  type = 'error';
  constructor(public title: string, public message: string) {}
  render() {
    return `❌ ${this.title}: ${this.message}`;
  }
}

class WarningNotification implements Notification {
  type = 'warning';
  constructor(public title: string, public message: string) {}
  render() {
    return `⚠️ ${this.title}: ${this.message}`;
  }
}

// Factory function
function createNotification(
  type: 'success' | 'error' | 'warning',
  title: string,
  message: string
): Notification {
  switch (type) {
    case 'success':
      return new SuccessNotification(title, message);
    case 'error':
      return new ErrorNotification(title, message);
    case 'warning':
      return new WarningNotification(title, message);
  }
}

// === Abstract Factory — API Client Factory ===
interface ApiClient {
  get<T>(url: string): Promise<T>;
  post<T>(url: string, data: unknown): Promise<T>;
}

interface ApiClientFactory {
  createClient(baseUrl: string): ApiClient;
}

// REST implementation
class RestClient implements ApiClient {
  constructor(private baseUrl: string, private headers: Record<string, string> = {}) {}

  async get<T>(url: string): Promise<T> {
    const res = await fetch(`${this.baseUrl}${url}`, { headers: this.headers });
    return res.json();
  }

  async post<T>(url: string, data: unknown): Promise<T> {
    const res = await fetch(`${this.baseUrl}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.headers },
      body: JSON.stringify(data),
    });
    return res.json();
  }
}

// GraphQL implementation
class GraphQLClient implements ApiClient {
  constructor(private baseUrl: string) {}

  async get<T>(query: string): Promise<T> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    const { data } = await res.json();
    return data;
  }

  async post<T>(mutation: string, variables: unknown): Promise<T> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: mutation, variables }),
    });
    const { data } = await res.json();
    return data;
  }
}

// Factory
class ApiClientFactoryImpl implements ApiClientFactory {
  constructor(private type: 'rest' | 'graphql') {}

  createClient(baseUrl: string): ApiClient {
    switch (this.type) {
      case 'rest':
        return new RestClient(baseUrl);
      case 'graphql':
        return new GraphQLClient(baseUrl);
    }
  }
}

// ═══════════════════════════════════════════════════════════
// 3. BUILDER
// ═══════════════════════════════════════════════════════════

/**
 * Construct complex objects step by step.
 *
 * Frontend uses:
 *  - Query builders (filtering/sorting)
 *  - Form configuration builders
 *  - Request builders
 *  - Theme builders
 */

// === Query Builder (Real Interview — Deliveroo) ===
interface QueryConfig {
  baseUrl: string;
  path: string;
  params: Record<string, string>;
  headers: Record<string, string>;
  method: string;
  body?: unknown;
}

class QueryBuilder {
  private config: QueryConfig = {
    baseUrl: '',
    path: '',
    params: {},
    headers: {},
    method: 'GET',
  };

  setBaseUrl(url: string): this {
    this.config.baseUrl = url;
    return this;
  }

  setPath(path: string): this {
    this.config.path = path;
    return this;
  }

  addParam(key: string, value: string): this {
    this.config.params[key] = value;
    return this;
  }

  addHeader(key: string, value: string): this {
    this.config.headers[key] = value;
    return this;
  }

  setMethod(method: string): this {
    this.config.method = method;
    return this;
  }

  setBody(body: unknown): this {
    this.config.body = body;
    return this;
  }

  build(): QueryConfig {
    return { ...this.config };
  }

  async execute<T>(): Promise<T> {
    const queryString = new URLSearchParams(this.config.params).toString();
    const url = `${this.config.baseUrl}${this.config.path}${queryString ? '?' + queryString : ''}`;

    const res = await fetch(url, {
      method: this.config.method,
      headers: this.config.headers,
      body: this.config.body ? JSON.stringify(this.config.body) : undefined,
    });

    return res.json();
  }
}

// Usage:
// const query = new QueryBuilder()
//   .setBaseUrl('https://api.example.com')
//   .setPath('/users')
//   .addParam('page', '1')
//   .addParam('limit', '20')
//   .addHeader('Authorization', 'Bearer token')
//   .build();

// === Form Builder (Real Interview — Wise) ===
interface FormField {
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'textarea';
  label: string;
  placeholder?: string;
  required?: boolean;
  validation?: (value: any) => string | null;
  options?: Array<{ label: string; value: string }>;
  defaultValue?: any;
}

interface FormConfig {
  fields: FormField[];
  onSubmit: (values: Record<string, any>) => void;
  title?: string;
}

class FormBuilder {
  private config: FormConfig = {
    fields: [],
    onSubmit: () => {},
  };

  setTitle(title: string): this {
    this.config.title = title;
    return this;
  }

  addTextField(name: string, label: string, opts?: Partial<FormField>): this {
    this.config.fields.push({ name, label, type: 'text', ...opts });
    return this;
  }

  addEmailField(name: string, label: string, opts?: Partial<FormField>): this {
    this.config.fields.push({ name, label, type: 'email', required: true, ...opts });
    return this;
  }

  addSelectField(
    name: string,
    label: string,
    options: Array<{ label: string; value: string }>,
    opts?: Partial<FormField>
  ): this {
    this.config.fields.push({ name, label, type: 'select', options, ...opts });
    return this;
  }

  onSubmit(handler: (values: Record<string, any>) => void): this {
    this.config.onSubmit = handler;
    return this;
  }

  build(): FormConfig {
    return { ...this.config, fields: [...this.config.fields] };
  }
}

// Usage:
// const form = new FormBuilder()
//   .setTitle('User Registration')
//   .addTextField('name', 'Full Name', { required: true })
//   .addEmailField('email', 'Email')
//   .addSelectField('role', 'Role', [
//     { label: 'Developer', value: 'dev' },
//     { label: 'Designer', value: 'design' },
//   ])
//   .onSubmit((values) => console.log(values))
//   .build();

export {
  Logger,
  createAnalyticsService,
  WebSocketManager,
  createNotification,
  ApiClientFactoryImpl,
  RestClient,
  GraphQLClient,
  QueryBuilder,
  FormBuilder,
};
export type { Notification, ApiClient, FormField, FormConfig, QueryConfig };
