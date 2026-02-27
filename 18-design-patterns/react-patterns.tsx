/**
 * ============================================================
 *  18D — React-Specific Design Patterns
 * ============================================================
 *
 * Patterns that are unique to React ecosystem and commonly
 * asked in senior frontend interviews.
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
  useSyncExternalStore,
} from 'react';

// ═══════════════════════════════════════════════════════════
// 1. PROVIDER PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Use React Context to provide data/behavior down the tree
 * without prop drilling.
 *
 * Common interview question: "How would you implement a theme
 * system / auth system / notification system?"
 */

// === Type-safe Context Pattern (Best Practice) ===
interface ThemeContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  colors: {
    background: string;
    text: string;
    primary: string;
  };
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// Custom hook with null check — prevents forgetting the Provider
function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

const THEMES = {
  light: { background: '#ffffff', text: '#1a1a1a', primary: '#0066ff' },
  dark: { background: '#1a1a1a', text: '#ffffff', primary: '#66b3ff' },
} as const;

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // ⚡ Memoize the value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({ theme, toggleTheme, colors: THEMES[theme] }),
    [theme, toggleTheme]
  );

  return React.createElement(ThemeContext.Provider, { value }, children);
}

// ═══════════════════════════════════════════════════════════
// 2. CONTAINER / PRESENTATIONAL PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Separate data fetching logic from rendering logic.
 *
 * Modern version: Custom hooks replace container components,
 * but the principle still applies.
 *
 * Container → handles state, effects, data fetching
 * Presentational → receives props, renders UI, no side effects
 */

// === Presentational Component — Pure, testable, reusable ===
interface UserCardProps {
  name: string;
  email: string;
  avatar: string;
  isOnline: boolean;
  onMessage: () => void;
}

function UserCard({ name, email, avatar, isOnline, onMessage }: UserCardProps) {
  return React.createElement('div', { className: 'user-card' },
    React.createElement('img', { src: avatar, alt: name }),
    React.createElement('h3', null, name),
    React.createElement('p', null, email),
    React.createElement('span', {
      className: `status ${isOnline ? 'online' : 'offline'}`
    }, isOnline ? '● Online' : '○ Offline'),
    React.createElement('button', { onClick: onMessage }, 'Send Message')
  );
}

// === Custom Hook replaces Container Component ===
function useUser(userId: string) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      try {
        setLoading(true);
        const res = await fetch(`/api/users/${userId}`);
        const data = await res.json();
        if (!cancelled) setUser(data);
      } catch (err) {
        if (!cancelled) setError(err as Error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchUser();
    return () => { cancelled = true; };
  }, [userId]);

  return { user, loading, error };
}

// ═══════════════════════════════════════════════════════════
// 3. HOOKS COMPOSITION PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Build complex behavior by composing simple hooks.
 * This is the React equivalent of function composition.
 *
 * Interview question: "Build a useForm hook" or "Build a
 * useInfiniteScroll hook"
 */

// === useForm — Composable form hook ===
interface UseFormOptions<T extends Record<string, any>> {
  initialValues: T;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  onSubmit: (values: T) => void | Promise<void>;
}

function useForm<T extends Record<string, any>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback(
    (field: keyof T) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      setValues((prev) => ({ ...prev, [field]: value }));

      // Validate on change if field has been touched
      if (touched[field] && validate) {
        const validationErrors = validate({ ...values, [field]: value } as T);
        setErrors((prev) => ({ ...prev, [field]: validationErrors[field] }));
      }
    },
    [touched, validate, values]
  );

  const handleBlur = useCallback(
    (field: keyof T) => () => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      if (validate) {
        const validationErrors = validate(values);
        setErrors((prev) => ({ ...prev, [field]: validationErrors[field] }));
      }
    },
    [validate, values]
  );

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      // Mark all fields as touched
      const allTouched = Object.keys(values).reduce(
        (acc, key) => ({ ...acc, [key]: true }),
        {} as Record<keyof T, boolean>
      );
      setTouched(allTouched);

      // Validate
      if (validate) {
        const validationErrors = validate(values);
        setErrors(validationErrors);
        if (Object.values(validationErrors).some(Boolean)) return;
      }

      setIsSubmitting(true);
      try {
        await onSubmit(values);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validate, onSubmit]
  );

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setValues,
  };
}

// === useIntersectionObserver — Infinite scroll, lazy loading ===
function useIntersectionObserver(
  options: IntersectionObserverInit = {}
): [React.RefObject<HTMLElement | null>, boolean] {
  const ref = useRef<HTMLElement | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(element);
    return () => observer.disconnect();
  }, [options]);

  return [ref, isIntersecting];
}

// === useDebounce — Debounced value hook ===
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// === useLocalStorage — Persistent state ===
function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}

// ═══════════════════════════════════════════════════════════
// 4. EXTERNAL STORE PATTERN (useSyncExternalStore)
// ═══════════════════════════════════════════════════════════

/**
 * React 18 pattern for subscribing to external state.
 * This is how Zustand, Redux, and other stores integrate
 * with React's concurrent features.
 *
 * Interview question: "How would you integrate a non-React
 * state library with React?"
 */

function createExternalStore<T>(initialState: T) {
  let state = initialState;
  const listeners = new Set<() => void>();

  const store = {
    getState: () => state,

    setState: (partial: Partial<T> | ((prev: T) => Partial<T>)) => {
      const updates = typeof partial === 'function' ? partial(state) : partial;
      state = { ...state, ...updates };
      listeners.forEach((listener) => listener());
    },

    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };

  // React hook that subscribes to the store
  function useStore(): T;
  function useStore<S>(selector: (state: T) => S): S;
  function useStore<S>(selector?: (state: T) => S): T | S {
    if (selector) {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useSyncExternalStore(store.subscribe, store.getState);
  }

  return { ...store, useStore };
}

// Usage:
// const counterStore = createExternalStore({ count: 0 });
// function Counter() {
//   const count = counterStore.useStore((s) => s.count);
//   return <button onClick={() => counterStore.setState({ count: count + 1 })}>
//     {count}
//   </button>;
// }

// ═══════════════════════════════════════════════════════════
// 5. SLOT PATTERN (Children as API)
// ═══════════════════════════════════════════════════════════

/**
 * Use named children/slots to create flexible layouts.
 * Similar to Vue's slots or Angular's content projection.
 */

interface LayoutProps {
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function Layout({ header, sidebar, children, footer }: LayoutProps) {
  return React.createElement('div', { className: 'layout' },
    header && React.createElement('header', { className: 'layout-header' }, header),
    React.createElement('div', { className: 'layout-body' },
      sidebar && React.createElement('aside', { className: 'layout-sidebar' }, sidebar),
      React.createElement('main', { className: 'layout-content' }, children)
    ),
    footer && React.createElement('footer', { className: 'layout-footer' }, footer)
  );
}

// ═══════════════════════════════════════════════════════════
// 6. CONTROLLED vs UNCONTROLLED PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Controlled: Parent manages state, passes value + onChange.
 * Uncontrolled: Component manages own state, exposes via ref/callback.
 *
 * Interview question: "When would you use controlled vs
 * uncontrolled components?"
 *
 * Answer:
 * - Controlled: When parent needs real-time access to value
 *   (validation, dependent fields, submit)
 * - Uncontrolled: When you don't need real-time access
 *   (file inputs, simple forms, performance-critical)
 */

// Supports both controlled AND uncontrolled usage
interface InputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

function FlexibleInput({ value, defaultValue, onChange, placeholder }: InputProps) {
  // Internal state for uncontrolled mode
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');

  // Determine if controlled
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      if (!isControlled) setInternalValue(newValue);
      onChange?.(newValue);
    },
    [isControlled, onChange]
  );

  return React.createElement('input', {
    value: currentValue,
    onChange: handleChange,
    placeholder,
  });
}

// ═══════════════════════════════════════════════════════════
// 7. ERROR BOUNDARY PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Catch JavaScript errors in child component tree.
 * Must be a class component (no hook equivalent yet).
 *
 * Interview question: "How do you handle errors in React?"
 */

interface ErrorBoundaryProps {
  fallback: React.ReactNode | ((error: Error, reset: () => void) => React.ReactNode);
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    this.props.onError?.(error, errorInfo);
    // Log to error reporting service (Sentry, DataDog, etc.)
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (typeof this.props.fallback === 'function') {
        return (this.props.fallback as Function)(this.state.error, this.reset);
      }
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export {
  ThemeProvider,
  useTheme,
  UserCard,
  useUser,
  useForm,
  useIntersectionObserver,
  useDebounce,
  useLocalStorage,
  createExternalStore,
  Layout,
  FlexibleInput,
  ErrorBoundary,
};
