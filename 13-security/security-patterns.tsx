/**
 * ============================================================
 *  13A — Security Patterns in React Applications
 * ============================================================
 *
 * Practical implementations for common security concerns.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. XSS PREVENTION
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: URL Sanitization
 * ──────────────────────────
 * User-provided URLs can be "javascript:" protocol attacks.
 * Always validate URL protocols before using them.
 */
export function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    // Only allow http(s) and mailto protocols
    if (!['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      return '#';
    }
    return parsed.href;
  } catch {
    // Not a valid URL
    return '#';
  }
}

// Safe Link component
export function SafeLink({ 
  href, 
  children, 
  ...props 
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const safeHref = href ? sanitizeUrl(href) : '#';
  
  return (
    <a 
      href={safeHref}
      rel="noopener noreferrer"  // Prevent tab-napping
      {...props}
    >
      {children}
    </a>
  );
}

/**
 * CONCEPT: HTML Sanitization
 * ──────────────────────────
 * When you MUST render user-provided HTML (e.g., rich text editor output).
 */
export function createSanitizer() {
  // In production, use DOMPurify:
  // import DOMPurify from 'dompurify';
  
  const ALLOWED_TAGS = new Set([
    'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
    'h1', 'h2', 'h3', 'blockquote', 'code', 'pre',
  ]);
  
  const ALLOWED_ATTRIBUTES = new Set(['href', 'target', 'class']);

  return {
    sanitize(html: string): string {
      // This is a simplified example. 
      // In production, ALWAYS use DOMPurify.sanitize(html)
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      function cleanNode(node: Node): void {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as Element;
          if (!ALLOWED_TAGS.has(el.tagName.toLowerCase())) {
            el.replaceWith(document.createTextNode(el.textContent || ''));
            return;
          }
          // Remove disallowed attributes
          for (const attr of Array.from(el.attributes)) {
            if (!ALLOWED_ATTRIBUTES.has(attr.name)) {
              el.removeAttribute(attr.name);
            }
          }
        }
        for (const child of Array.from(node.childNodes)) {
          cleanNode(child);
        }
      }
      
      cleanNode(doc.body);
      return doc.body.innerHTML;
    },
  };
}

// ═══════════════════════════════════════════════════════════
// 2. AUTHENTICATION — JWT MANAGEMENT
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Secure Token Management
 * ──────────────────────────────────
 * - Access token: stored in memory (not localStorage)
 * - Refresh token: httpOnly cookie (set by server)
 * - Auto-refresh: intercept 401s, refresh, retry
 */

// Token storage (in-memory — not accessible to XSS)
let accessToken: string | null = null;

function getAccessToken(): string | null {
  return accessToken;
}

function setAccessToken(token: string | null): void {
  accessToken = token;
}

// API client with token refresh
class SecureApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private refreshPromise: Promise<boolean> | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async refreshToken(): Promise<boolean> {
    // Deduplicate: if already refreshing, wait for the same promise
    if (this.isRefreshing && this.refreshPromise) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = (async () => {
      try {
        const response = await fetch(`${this.baseUrl}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',  // Send httpOnly cookie
        });

        if (!response.ok) return false;

        const { accessToken: newToken } = await response.json();
        setAccessToken(newToken);
        return true;
      } catch {
        return false;
      } finally {
        this.isRefreshing = false;
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const makeRequest = async (): Promise<Response> => {
      const token = getAccessToken();
      return fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...options.headers,
        },
        credentials: 'include',
      });
    };

    let response = await makeRequest();

    // If 401, try refreshing the token
    if (response.status === 401) {
      const refreshed = await this.refreshToken();
      if (refreshed) {
        response = await makeRequest();
      } else {
        // Refresh failed — user needs to re-login
        setAccessToken(null);
        window.dispatchEvent(new CustomEvent('auth:logout'));
        throw new Error('Session expired');
      }
    }

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  }
}

export const secureApi = new SecureApiClient(
  typeof import.meta !== 'undefined' 
    ? (import.meta as any).env?.VITE_API_URL || '/api'
    : '/api'
);

// ═══════════════════════════════════════════════════════════
// 3. AUTH CONTEXT WITH SECURE STATE
// ═══════════════════════════════════════════════════════════

interface User {
  id: string;
  email: string;
  name: string;
  roles: string[];
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Try to restore session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        // Attempt silent refresh (uses httpOnly cookie)
        const response = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });

        if (response.ok) {
          const { accessToken: token, user } = await response.json();
          setAccessToken(token);
          setState({ user, isAuthenticated: true, isLoading: false });
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();
  }, []);

  // Listen for forced logout (token refresh failure)
  useEffect(() => {
    const handleLogout = () => {
      setAccessToken(null);
      setState({ user: null, isAuthenticated: false, isLoading: false });
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Login failed');
    }

    const { accessToken: token, user } = await response.json();
    setAccessToken(token);
    setState({ user, isAuthenticated: true, isLoading: false });
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      setAccessToken(null);
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  const hasRole = useCallback((role: string) => {
    return state.user?.roles.includes(role) ?? false;
  }, [state.user]);

  const hasPermission = useCallback((permission: string) => {
    // In production, map roles to permissions
    const rolePermissions: Record<string, string[]> = {
      admin: ['read', 'write', 'delete', 'manage-users'],
      editor: ['read', 'write'],
      viewer: ['read'],
    };
    
    return state.user?.roles.some(role => 
      rolePermissions[role]?.includes(permission)
    ) ?? false;
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

// ═══════════════════════════════════════════════════════════
// 4. ROUTE PROTECTION
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Protected Routes with Role-Based Access
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string;
  requiredPermission?: string;
  fallback?: React.ReactNode;
}

export function ProtectedRoute({ 
  children, 
  requiredRole,
  requiredPermission,
  fallback = <div>Access Denied</div>,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasRole, hasPermission } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  
  if (!isAuthenticated) {
    // In real app: redirect to login
    return <div>Please log in</div>;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    return <>{fallback}</>;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// ═══════════════════════════════════════════════════════════
// 5. INPUT VALIDATION & SANITIZATION
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Input Validation
 * ──────────────────────────
 * Never trust client-side validation alone.
 * Always validate on the server too.
 * Client validation is for UX, server validation is for security.
 */

interface ValidationRule {
  test: (value: string) => boolean;
  message: string;
}

const validators = {
  required: (msg = 'This field is required'): ValidationRule => ({
    test: (v) => v.trim().length > 0,
    message: msg,
  }),
  
  email: (msg = 'Invalid email address'): ValidationRule => ({
    test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    message: msg,
  }),
  
  minLength: (min: number, msg?: string): ValidationRule => ({
    test: (v) => v.length >= min,
    message: msg || `Must be at least ${min} characters`,
  }),
  
  maxLength: (max: number, msg?: string): ValidationRule => ({
    test: (v) => v.length <= max,
    message: msg || `Must be at most ${max} characters`,
  }),

  pattern: (regex: RegExp, msg: string): ValidationRule => ({
    test: (v) => regex.test(v),
    message: msg,
  }),

  // Prevent SQL injection patterns (defense in depth)
  noSqlInjection: (): ValidationRule => ({
    test: (v) => !/(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION)\b)/i.test(v),
    message: 'Invalid characters detected',
  }),

  // Prevent HTML injection
  noHtml: (): ValidationRule => ({
    test: (v) => !/<[^>]*>/g.test(v),
    message: 'HTML is not allowed',
  }),
};

function validate(value: string, rules: ValidationRule[]): string | null {
  for (const rule of rules) {
    if (!rule.test(value)) {
      return rule.message;
    }
  }
  return null;
}

// Usage
function SecureForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validate(email, [
      validators.required(),
      validators.email(),
      validators.maxLength(255),
    ]);

    if (validationError) {
      setError(validationError);
      return;
    }

    // Proceed with submission
    console.log('Valid email:', email);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={e => {
          setEmail(e.target.value);
          setError(null);
        }}
        aria-invalid={!!error}
        aria-describedby={error ? 'email-error' : undefined}
      />
      {error && <span id="email-error" role="alert">{error}</span>}
      <button type="submit">Submit</button>
    </form>
  );
}

// ═══════════════════════════════════════════════════════════
// 6. CSRF PROTECTION
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: CSRF Token Pattern
 * ─────────────────────────────
 * Include a CSRF token with every state-changing request.
 * The server validates the token matches the session.
 */

async function getCsrfToken(): Promise<string> {
  // Server sets CSRF token in a non-httpOnly cookie
  const match = document.cookie.match(/csrf-token=([^;]+)/);
  if (match) return match[1];
  
  // Or fetch from an endpoint
  const response = await fetch('/api/csrf-token');
  const { token } = await response.json();
  return token;
}

async function secureFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const csrfToken = await getCsrfToken();
  
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'X-CSRF-Token': csrfToken,
    },
    credentials: 'include',
  });
}

// ═══════════════════════════════════════════════════════════
// 7. ENVIRONMENT VARIABLE SECURITY
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Env Var Safety
 * ────────────────────────
 * In Vite: Only VITE_ prefixed vars are exposed to client code.
 * Never put API keys, database credentials, or secrets in
 * client-accessible env vars.
 */

// ✅ Safe — public API URL
const API_URL = (import.meta as any).env?.VITE_API_URL || '/api';

// ✅ Runtime check for required env vars
function requireEnv(key: string): string {
  const value = (import.meta as any).env?.[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

// ═══════════════════════════════════════════════════════════
// 8. SECURE HEADERS CHECKLIST
// ═══════════════════════════════════════════════════════════

/**
 * Headers your server should set (for reference):
 * 
 * Content-Security-Policy: default-src 'self'; script-src 'self'
 * X-Content-Type-Options: nosniff
 * X-Frame-Options: DENY
 * X-XSS-Protection: 0  (modern browsers use CSP instead)
 * Strict-Transport-Security: max-age=31536000; includeSubDomains
 * Referrer-Policy: strict-origin-when-cross-origin
 * Permissions-Policy: camera=(), microphone=(), geolocation=()
 */

export { validators, validate, secureFetch, getCsrfToken, requireEnv };
