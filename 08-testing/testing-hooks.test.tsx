/**
 * ============================================
 * TESTING HOOKS — React Testing Library
 * ============================================
 *
 * Patterns for testing custom hooks, hooks with
 * context, and async hooks. All patterns asked
 * in senior React interviews at UK MNCs.
 */

import React, { useState, useEffect, useReducer, useCallback, useContext, createContext } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor, renderHook } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────
// 1. TESTING CUSTOM HOOKS with renderHook
// ─────────────────────────────────────────────

/**
 * renderHook lets you test hooks in isolation
 * without creating a wrapper component.
 */

// Hook: useCounter
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => setCount((c) => c + 1), []);
  const decrement = useCallback(() => setCount((c) => c - 1), []);
  const reset = useCallback(() => setCount(initialValue), [initialValue]);

  return { count, increment, decrement, reset };
}

describe("useCounter", () => {
  it("starts with initial value", () => {
    const { result } = renderHook(() => useCounter(10));
    expect(result.current.count).toBe(10);
  });

  it("defaults to 0", () => {
    const { result } = renderHook(() => useCounter());
    expect(result.current.count).toBe(0);
  });

  it("increments the count", () => {
    const { result } = renderHook(() => useCounter());

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  it("decrements the count", () => {
    const { result } = renderHook(() => useCounter(5));

    act(() => {
      result.current.decrement();
    });

    expect(result.current.count).toBe(4);
  });

  it("resets to initial value", () => {
    const { result } = renderHook(() => useCounter(10));

    act(() => {
      result.current.increment();
      result.current.increment();
    });

    expect(result.current.count).toBe(12);

    act(() => {
      result.current.reset();
    });

    expect(result.current.count).toBe(10);
  });
});

// ─────────────────────────────────────────────
// 2. TESTING ASYNC HOOKS
// ─────────────────────────────────────────────

interface UseFetchResult<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
}

function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        setData(json);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();

    return () => controller.abort();
  }, [url]);

  return { data, error, isLoading };
}

describe("useFetch", () => {
  const mockData = { id: 1, name: "Test User" };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns data on successful fetch", async () => {
    // Mock the global fetch
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    } as Response);

    const { result } = renderHook(() => useFetch<typeof mockData>("/api/user"));

    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();

    // Wait for data
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it("returns error on failed fetch", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    const { result } = renderHook(() => useFetch("/api/not-found"));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.error?.message).toBe("HTTP 404");
    expect(result.current.data).toBeNull();
  });

  it("refetches when URL changes", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 1 }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 2 }),
      } as Response);

    const { result, rerender } = renderHook(
      ({ url }) => useFetch(url),
      { initialProps: { url: "/api/user/1" } }
    );

    await waitFor(() => {
      expect(result.current.data).toEqual({ id: 1 });
    });

    // Change URL → triggers refetch
    rerender({ url: "/api/user/2" });

    await waitFor(() => {
      expect(result.current.data).toEqual({ id: 2 });
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});

// ─────────────────────────────────────────────
// 3. TESTING HOOKS WITH CONTEXT
// ─────────────────────────────────────────────

interface ThemeContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

// Create a wrapper for the hook test
function createThemeWrapper(initial: "light" | "dark" = "light") {
  return function ThemeWrapper({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<"light" | "dark">(initial);
    return (
      <ThemeContext.Provider
        value={{
          theme,
          toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")),
        }}
      >
        {children}
      </ThemeContext.Provider>
    );
  };
}

describe("useTheme", () => {
  it("returns the current theme", () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: createThemeWrapper("dark"),
    });

    expect(result.current.theme).toBe("dark");
  });

  it("toggles theme", () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: createThemeWrapper("light"),
    });

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("dark");

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("light");
  });

  it("throws error without provider", () => {
    // Suppress console.error for expected error
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      renderHook(() => useTheme());
    }).toThrow("useTheme must be used within ThemeProvider");

    spy.mockRestore();
  });
});

// ─────────────────────────────────────────────
// 4. TESTING useReducer HOOKS
// ─────────────────────────────────────────────

interface TodoState {
  todos: Array<{ id: number; text: string; completed: boolean }>;
  filter: "all" | "active" | "completed";
}

type TodoAction =
  | { type: "ADD_TODO"; text: string }
  | { type: "TOGGLE_TODO"; id: number }
  | { type: "DELETE_TODO"; id: number }
  | { type: "SET_FILTER"; filter: TodoState["filter"] };

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case "ADD_TODO":
      return {
        ...state,
        todos: [
          ...state.todos,
          { id: Date.now(), text: action.text, completed: false },
        ],
      };
    case "TOGGLE_TODO":
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.id ? { ...t, completed: !t.completed } : t
        ),
      };
    case "DELETE_TODO":
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.id),
      };
    case "SET_FILTER":
      return { ...state, filter: action.filter };
    default:
      return state;
  }
}

function useTodos() {
  const [state, dispatch] = useReducer(todoReducer, {
    todos: [],
    filter: "all",
  });

  const filteredTodos = state.todos.filter((todo) => {
    if (state.filter === "active") return !todo.completed;
    if (state.filter === "completed") return todo.completed;
    return true;
  });

  return {
    todos: filteredTodos,
    allTodos: state.todos,
    filter: state.filter,
    addTodo: (text: string) => dispatch({ type: "ADD_TODO", text }),
    toggleTodo: (id: number) => dispatch({ type: "TOGGLE_TODO", id }),
    deleteTodo: (id: number) => dispatch({ type: "DELETE_TODO", id }),
    setFilter: (filter: TodoState["filter"]) =>
      dispatch({ type: "SET_FILTER", filter }),
  };
}

describe("useTodos", () => {
  it("starts with empty todos", () => {
    const { result } = renderHook(() => useTodos());
    expect(result.current.todos).toEqual([]);
    expect(result.current.filter).toBe("all");
  });

  it("adds a todo", () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo("Learn testing");
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe("Learn testing");
    expect(result.current.todos[0].completed).toBe(false);
  });

  it("toggles a todo", () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo("Learn testing");
    });

    const todoId = result.current.todos[0].id;

    act(() => {
      result.current.toggleTodo(todoId);
    });

    expect(result.current.todos[0].completed).toBe(true);
  });

  it("deletes a todo", () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo("First");
      result.current.addTodo("Second");
    });

    const firstId = result.current.allTodos[0].id;

    act(() => {
      result.current.deleteTodo(firstId);
    });

    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe("Second");
  });

  it("filters todos correctly", () => {
    const { result } = renderHook(() => useTodos());

    act(() => {
      result.current.addTodo("Active task");
      result.current.addTodo("Done task");
    });

    const doneId = result.current.allTodos[1].id;

    act(() => {
      result.current.toggleTodo(doneId);
    });

    // Filter active
    act(() => {
      result.current.setFilter("active");
    });
    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe("Active task");

    // Filter completed
    act(() => {
      result.current.setFilter("completed");
    });
    expect(result.current.todos).toHaveLength(1);
    expect(result.current.todos[0].text).toBe("Done task");

    // Show all
    act(() => {
      result.current.setFilter("all");
    });
    expect(result.current.todos).toHaveLength(2);
  });
});

// ─────────────────────────────────────────────
// 5. TESTING DEBOUNCED HOOKS
// ─────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

describe("useDebounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("hello", 500));
    expect(result.current).toBe("hello");
  });

  it("does not update value before delay", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "hello", delay: 500 } }
    );

    rerender({ value: "world", delay: 500 });

    // Advance time but not enough
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(result.current).toBe("hello"); // Still old value
  });

  it("updates value after delay", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "hello", delay: 500 } }
    );

    rerender({ value: "world", delay: 500 });

    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe("world");
  });

  it("resets timer on rapid changes", () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "a", delay: 500 } }
    );

    // Rapid changes
    rerender({ value: "ab", delay: 500 });
    act(() => {
      vi.advanceTimersByTime(200);
    });

    rerender({ value: "abc", delay: 500 });
    act(() => {
      vi.advanceTimersByTime(200);
    });

    rerender({ value: "abcd", delay: 500 });

    // Not enough total time from last change
    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(result.current).toBe("a"); // Still initial

    // Now enough time from last change
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("abcd"); // Final value only
  });
});

// ─────────────────────────────────────────────
// 6. TESTING HOOKS WITH localStorage
// ─────────────────────────────────────────────

function useLocalStorage<T>(key: string, initialValue: T) {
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
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    },
    [key, storedValue]
  );

  return [storedValue, setValue] as const;
}

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns initial value when nothing stored", () => {
    const { result } = renderHook(() => useLocalStorage("theme", "light"));
    expect(result.current[0]).toBe("light");
  });

  it("reads existing value from localStorage", () => {
    window.localStorage.setItem("theme", JSON.stringify("dark"));

    const { result } = renderHook(() => useLocalStorage("theme", "light"));
    expect(result.current[0]).toBe("dark");
  });

  it("updates localStorage on setValue", () => {
    const { result } = renderHook(() => useLocalStorage("theme", "light"));

    act(() => {
      result.current[1]("dark");
    });

    expect(result.current[0]).toBe("dark");
    expect(window.localStorage.getItem("theme")).toBe('"dark"');
  });

  it("supports functional updates", () => {
    const { result } = renderHook(() => useLocalStorage("count", 0));

    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(1);
  });
});

export {
  useCounter,
  useFetch,
  useTheme,
  useTodos,
  useDebounce,
  useLocalStorage,
};
