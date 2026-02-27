/**
 * ============================================
 * CONTEXT API — Deep Dive
 * ============================================
 *
 * Context provides a way to share values between components
 * without passing props through every level (prop drilling).
 *
 * ⚠️ Caveat: ALL consumers re-render when context value changes,
 * even if they only use a part of the value.
 */

import React, { createContext, useContext, useReducer, useMemo } from "react";

// ─────────────────────────────────────────────
// 1. BASIC CONTEXT PATTERN
// ─────────────────────────────────────────────

// Step 1: Create context with default value
interface ThemeContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

// Step 2: Custom hook for consuming (with safety check)
function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Step 3: Provider component
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");

  // ✅ Memoize the value to prevent unnecessary re-renders
  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")),
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Step 4: Usage
function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button onClick={toggleTheme}>
      Current theme: {theme}
    </button>
  );
}

// ─────────────────────────────────────────────
// 2. COMPLEX STATE WITH useReducer + Context
// ─────────────────────────────────────────────

/**
 * Architecture:
 *
 * ┌─────────────────────────────────────────┐
 * │          AuthProvider                    │
 * │  ┌──────────────────────────────────┐   │
 * │  │ AuthStateContext (values)        │   │
 * │  │  { user, isAuthenticated, ... }  │   │
 * │  └──────────────────────────────────┘   │
 * │  ┌──────────────────────────────────┐   │
 * │  │ AuthDispatchContext (actions)     │   │ ← Split contexts!
 * │  │  { login, logout, ... }          │   │    Prevents unnecessary
 * │  └──────────────────────────────────┘   │    re-renders
 * └─────────────────────────────────────────┘
 */

// Types
interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

type AuthAction =
  | { type: "LOGIN_START" }
  | { type: "LOGIN_SUCCESS"; payload: User }
  | { type: "LOGIN_ERROR"; payload: string }
  | { type: "LOGOUT" };

// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "LOGIN_START":
      return { ...state, isLoading: true, error: null };
    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case "LOGIN_ERROR":
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case "LOGOUT":
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    default:
      return state;
  }
}

// Split contexts (key optimization!)
const AuthStateContext = createContext<AuthState | null>(null);
const AuthDispatchContext = createContext<React.Dispatch<AuthAction> | null>(null);

function useAuthState() {
  const context = useContext(AuthStateContext);
  if (!context) throw new Error("useAuthState must be within AuthProvider");
  return context;
}

function useAuthDispatch() {
  const context = useContext(AuthDispatchContext);
  if (!context) throw new Error("useAuthDispatch must be within AuthProvider");
  return context;
}

// Provider
function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  });

  return (
    <AuthStateContext.Provider value={state}>
      <AuthDispatchContext.Provider value={dispatch}>
        {children}
      </AuthDispatchContext.Provider>
    </AuthStateContext.Provider>
  );
}

// Action creators (encapsulate async logic)
function useAuth() {
  const state = useAuthState();
  const dispatch = useAuthDispatch();

  const login = async (email: string, password: string) => {
    dispatch({ type: "LOGIN_START" });
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const user = await response.json();
      dispatch({ type: "LOGIN_SUCCESS", payload: user });
    } catch (err) {
      dispatch({
        type: "LOGIN_ERROR",
        payload: err instanceof Error ? err.message : "Login failed",
      });
    }
  };

  const logout = () => {
    dispatch({ type: "LOGOUT" });
  };

  return { ...state, login, logout };
}

// ─────────────────────────────────────────────
// 3. COMPOSING MULTIPLE PROVIDERS
// ─────────────────────────────────────────────

/**
 * Avoid "Provider Hell":
 * ```tsx
 * <ThemeProvider>
 *   <AuthProvider>
 *     <I18nProvider>
 *       <NotificationProvider>
 *         <App />
 *       </NotificationProvider>
 *     </I18nProvider>
 *   </AuthProvider>
 * </ThemeProvider>
 * ```
 */

// Compose providers utility
function composeProviders(
  ...providers: React.FC<{ children: React.ReactNode }>[]
) {
  return function ComposedProviders({ children }: { children: React.ReactNode }) {
    return providers.reduceRight(
      (acc, Provider) => <Provider>{acc}</Provider>,
      children
    ) as React.ReactElement;
  };
}

// Usage:
// const AppProviders = composeProviders(ThemeProvider, AuthProvider);
// <AppProviders><App /></AppProviders>

export {
  ThemeProvider,
  useTheme,
  ThemeToggle,
  AuthProvider,
  useAuth,
  useAuthState,
  useAuthDispatch,
  composeProviders,
};
