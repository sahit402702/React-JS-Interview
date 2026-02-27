/**
 * ============================================
 * MOCKING PATTERNS — Vitest + React Testing Library
 * ============================================
 *
 * Complete guide to mocking in React tests.
 * Covers: API mocking, module mocking, timer mocking,
 * MSW (Mock Service Worker), and spy patterns.
 */

import React, { useState, useEffect } from "react";
import { describe, it, expect, vi, beforeEach, afterEach, afterAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────
// 1. MOCKING API CALLS (fetch)
// ─────────────────────────────────────────────

interface User {
  id: number;
  name: string;
  email: string;
}

function UserProfile({ userId }: { userId: number }) {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        setLoading(true);
        const res = await fetch(`/api/users/${userId}`);
        if (!res.ok) throw new Error("User not found");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [userId]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">Error: {error}</p>;
  if (!user) return null;

  return (
    <div>
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
}

describe("UserProfile — Mocking fetch", () => {
  const mockUser: User = { id: 1, name: "John Doe", email: "john@example.com" };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders user data after fetch", async () => {
    // Method 1: vi.spyOn(globalThis, 'fetch')
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    } as Response);

    render(<UserProfile userId={1} />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("John Doe")).toBeInTheDocument();
    });

    expect(screen.getByText("john@example.com")).toBeInTheDocument();
  });

  it("renders error on failed fetch", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    render(<UserProfile userId={999} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Error: User not found");
    });
  });

  it("renders error on network failure", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
      new Error("Network error")
    );

    render(<UserProfile userId={1} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Error: Network error");
    });
  });
});

// ─────────────────────────────────────────────
// 2. MOCKING MODULES (vi.mock)
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you mock modules in tests?"
 *
 * Use vi.mock() to replace an entire module with a mock.
 * This is hoisted to the top of the file (like jest.mock).
 *
 * Example: Mocking an API module
 *
 * // api/users.ts
 * export async function getUser(id: number): Promise<User> {
 *   const res = await fetch(`/api/users/${id}`);
 *   return res.json();
 * }
 *
 * // In test file:
 * vi.mock('./api/users', () => ({
 *   getUser: vi.fn(),
 * }));
 *
 * import { getUser } from './api/users';
 *
 * describe('UserProfile', () => {
 *   it('renders user', async () => {
 *     vi.mocked(getUser).mockResolvedValueOnce(mockUser);
 *     render(<UserProfile userId={1} />);
 *     // ...assertions
 *   });
 * });
 */

// ─────────────────────────────────────────────
// 3. MOCKING CHILD COMPONENTS
// ─────────────────────────────────────────────

/**
 * Sometimes you want to mock complex child components
 * to isolate the component under test.
 */

function ExpensiveChart({ data }: { data: number[] }) {
  // Imagine this renders a complex D3/Chart.js visualization
  return <canvas data-testid="chart" />;
}

function Dashboard() {
  const [data] = useState([1, 2, 3, 4, 5]);
  return (
    <div>
      <h1>Dashboard</h1>
      <ExpensiveChart data={data} />
      <p>Total: {data.reduce((a, b) => a + b, 0)}</p>
    </div>
  );
}

/**
 * To mock ExpensiveChart in another file:
 *
 * vi.mock('./ExpensiveChart', () => ({
 *   default: ({ data }: { data: number[] }) =>
 *     <div data-testid="mock-chart">Chart with {data.length} points</div>
 * }));
 *
 * This replaces the real component with a simple mock,
 * avoiding expensive rendering while still testing the parent.
 */

// ─────────────────────────────────────────────
// 4. SPY PATTERNS — vi.fn() and vi.spyOn()
// ─────────────────────────────────────────────

describe("Spy Patterns", () => {
  it("vi.fn() — creates a mock function", () => {
    const mockFn = vi.fn();

    mockFn("hello", 42);
    mockFn("world");

    expect(mockFn).toHaveBeenCalledTimes(2);
    expect(mockFn).toHaveBeenCalledWith("hello", 42);
    expect(mockFn).toHaveBeenLastCalledWith("world");

    // Get all calls
    expect(mockFn.mock.calls).toEqual([["hello", 42], ["world"]]);
  });

  it("vi.fn() — mock return values", () => {
    const mockFn = vi.fn()
      .mockReturnValueOnce("first")
      .mockReturnValueOnce("second")
      .mockReturnValue("default");

    expect(mockFn()).toBe("first");
    expect(mockFn()).toBe("second");
    expect(mockFn()).toBe("default");
    expect(mockFn()).toBe("default");
  });

  it("vi.fn() — mock implementation", () => {
    const mockAdd = vi.fn((a: number, b: number) => a + b);

    expect(mockAdd(2, 3)).toBe(5);
    expect(mockAdd).toHaveBeenCalledWith(2, 3);
  });

  it("vi.spyOn() — spy on object methods", () => {
    const calculator = {
      add: (a: number, b: number) => a + b,
      multiply: (a: number, b: number) => a * b,
    };

    // Spy preserves original implementation
    const addSpy = vi.spyOn(calculator, "add");

    expect(calculator.add(2, 3)).toBe(5); // Real result
    expect(addSpy).toHaveBeenCalledWith(2, 3);

    // Override implementation
    addSpy.mockReturnValueOnce(999);
    expect(calculator.add(2, 3)).toBe(999); // Mocked

    // Restore original
    addSpy.mockRestore();
    expect(calculator.add(2, 3)).toBe(5); // Real again
  });

  it("vi.spyOn(console, 'error') — suppress expected errors", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    console.error("expected error");

    expect(consoleSpy).toHaveBeenCalledWith("expected error");
    consoleSpy.mockRestore();
  });
});

// ─────────────────────────────────────────────
// 5. TIMER MOCKING
// ─────────────────────────────────────────────

function Notification({ message, duration = 3000 }: { message: string; duration?: number }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  return (
    <div role="alert" aria-live="polite">
      {message}
    </div>
  );
}

describe("Notification — Timer Mocking", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows notification initially", () => {
    render(<Notification message="Saved!" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Saved!");
  });

  it("hides after duration", () => {
    render(<Notification message="Saved!" duration={3000} />);

    // Still visible before timeout
    vi.advanceTimersByTime(2999);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Hidden after timeout
    vi.advanceTimersByTime(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("supports custom duration", () => {
    render(<Notification message="Quick!" duration={1000} />);

    vi.advanceTimersByTime(1000);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// 6. TESTING EVENT HANDLERS & CALLBACKS
// ─────────────────────────────────────────────

interface SearchInputProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

function SearchInput({ onSearch, placeholder = "Search..." }: SearchInputProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />
      <button type="submit">Search</button>
    </form>
  );
}

describe("SearchInput — Callback Testing", () => {
  it("calls onSearch with trimmed query on submit", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchInput onSearch={onSearch} />);

    await user.type(screen.getByRole("textbox"), "  react hooks  ");
    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(onSearch).toHaveBeenCalledWith("react hooks");
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("does NOT call onSearch with empty query", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchInput onSearch={onSearch} />);

    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it("calls onSearch on Enter key", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchInput onSearch={onSearch} />);

    await user.type(screen.getByRole("textbox"), "typescript{enter}");

    expect(onSearch).toHaveBeenCalledWith("typescript");
  });
});

// ─────────────────────────────────────────────
// 7. MSW (Mock Service Worker) PATTERN
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What is MSW and why use it?"
 *
 * MSW intercepts network requests at the service worker level.
 * This means your code makes REAL fetch calls, but MSW
 * intercepts them before they reach the network.
 *
 * Benefits over vi.spyOn(globalThis, 'fetch'):
 * 1. Tests the full request/response cycle
 * 2. Works with any HTTP client (fetch, axios, etc.)
 * 3. Same mocks work in browser and Node
 * 4. More realistic tests
 *
 * Setup:
 *
 * // mocks/handlers.ts
 * import { http, HttpResponse } from 'msw';
 *
 * export const handlers = [
 *   http.get('/api/users/:id', ({ params }) => {
 *     const { id } = params;
 *     return HttpResponse.json({
 *       id: Number(id),
 *       name: 'John Doe',
 *       email: 'john@example.com',
 *     });
 *   }),
 *
 *   http.post('/api/users', async ({ request }) => {
 *     const body = await request.json();
 *     return HttpResponse.json(
 *       { id: 1, ...body },
 *       { status: 201 }
 *     );
 *   }),
 *
 *   // Error case
 *   http.get('/api/users/999', () => {
 *     return HttpResponse.json(
 *       { message: 'User not found' },
 *       { status: 404 }
 *     );
 *   }),
 * ];
 *
 * // mocks/server.ts
 * import { setupServer } from 'msw/node';
 * import { handlers } from './handlers';
 *
 * export const server = setupServer(...handlers);
 *
 * // test-setup.ts
 * import { server } from './mocks/server';
 *
 * beforeAll(() => server.listen());
 * afterEach(() => server.resetHandlers());
 * afterAll(() => server.close());
 *
 * // In test:
 * it('handles server error', async () => {
 *   // Override handler for this specific test
 *   server.use(
 *     http.get('/api/users/:id', () => {
 *       return HttpResponse.json(
 *         { message: 'Internal Server Error' },
 *         { status: 500 }
 *       );
 *     })
 *   );
 *
 *   render(<UserProfile userId={1} />);
 *   await waitFor(() => {
 *     expect(screen.getByRole('alert')).toBeInTheDocument();
 *   });
 * });
 */

// ─────────────────────────────────────────────
// 8. TESTING INTERSECTION OBSERVER, etc.
// ─────────────────────────────────────────────

/**
 * Mocking Browser APIs not available in jsdom:
 *
 * // Mock IntersectionObserver
 * const mockIntersectionObserver = vi.fn();
 * mockIntersectionObserver.mockReturnValue({
 *   observe: vi.fn(),
 *   unobserve: vi.fn(),
 *   disconnect: vi.fn(),
 * });
 * window.IntersectionObserver = mockIntersectionObserver;
 *
 * // Mock matchMedia
 * Object.defineProperty(window, 'matchMedia', {
 *   writable: true,
 *   value: vi.fn().mockImplementation((query: string) => ({
 *     matches: false,
 *     media: query,
 *     onchange: null,
 *     addListener: vi.fn(),
 *     removeListener: vi.fn(),
 *     addEventListener: vi.fn(),
 *     removeEventListener: vi.fn(),
 *     dispatchEvent: vi.fn(),
 *   })),
 * });
 *
 * // Mock ResizeObserver
 * window.ResizeObserver = vi.fn().mockImplementation(() => ({
 *   observe: vi.fn(),
 *   unobserve: vi.fn(),
 *   disconnect: vi.fn(),
 * }));
 */

// ─────────────────────────────────────────────
// 9. TEST BEST PRACTICES SUMMARY
// ─────────────────────────────────────────────

/**
 * ✅ DO:
 * - Test behavior, not implementation
 * - Use getByRole/getByLabelText (accessible queries)
 * - Use userEvent over fireEvent (realistic interactions)
 * - Test error states and edge cases
 * - Clean up mocks in afterEach/beforeEach
 * - Use waitFor for async assertions
 * - Mock at the lowest level possible
 * - Write descriptive test names
 *
 * ❌ DON'T:
 * - Test internal state directly
 * - Test implementation details (state variable names, etc.)
 * - Use snapshot tests for complex components
 * - Mock everything — let real code run when possible
 * - Assert on className or style (fragile)
 * - Use getByTestId as first choice
 * - Forget to restore mocks between tests
 *
 * INTERVIEW QUESTION: "What's the testing trophy?"
 * ANSWER: Unlike the testing pyramid, Kent C. Dodds'
 * testing trophy emphasizes:
 * 1. Static Analysis (ESLint, TypeScript) — Catches typos
 * 2. Unit Tests (small, fast) — Pure functions, hooks
 * 3. Integration Tests (MOST important!) — Components working together
 * 4. E2E Tests (few, slow) — Critical user flows
 *
 * Integration tests give the most confidence per test dollar.
 * They test components together, with real hooks and state,
 * mocking only the network layer.
 */

export { UserProfile, Notification, SearchInput, Dashboard };
