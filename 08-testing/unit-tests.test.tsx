/**
 * ============================================
 * UNIT TESTS — React Testing Library + Vitest
 * ============================================
 *
 * Testing components using the "user-centric" approach.
 * Test what the user sees and interacts with.
 */

import React, { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────
// Component Under Test
// ─────────────────────────────────────────────

function Counter({ initialCount = 0 }: { initialCount?: number }) {
  const [count, setCount] = useState(initialCount);

  return (
    <div>
      <p data-testid="count">Count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
      <button onClick={() => setCount((c) => c - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

// ─────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────

describe("Counter", () => {
  it("renders with initial count of 0", () => {
    render(<Counter />);
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 0");
  });

  it("renders with custom initial count", () => {
    render(<Counter initialCount={10} />);
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 10");
  });

  it("increments count when Increment is clicked", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByText("Increment"));
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 1");

    await user.click(screen.getByText("Increment"));
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 2");
  });

  it("decrements count when Decrement is clicked", async () => {
    const user = userEvent.setup();
    render(<Counter initialCount={5} />);

    await user.click(screen.getByText("Decrement"));
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 4");
  });

  it("resets count to 0", async () => {
    const user = userEvent.setup();
    render(<Counter initialCount={10} />);

    await user.click(screen.getByText("Reset"));
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 0");
  });
});

// ─────────────────────────────────────────────
// Form Component Test
// ─────────────────────────────────────────────

interface LoginFormProps {
  onSubmit: (data: { email: string; password: string }) => void;
}

function LoginForm({ onSubmit }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Email is required");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
    onSubmit({ email, password });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter email"
      />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter password"
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit">Log In</button>
    </form>
  );
}

describe("LoginForm", () => {
  const mockOnSubmit = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  it("renders all form fields", () => {
    render(<LoginForm onSubmit={mockOnSubmit} />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByText("Log In")).toBeInTheDocument();
  });

  it("shows error when email is empty", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    await user.click(screen.getByText("Log In"));

    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("shows error when password is too short", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "12345");
    await user.click(screen.getByText("Log In"));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Password must be at least 6 characters"
    );
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with correct data", async () => {
    const user = userEvent.setup();
    render(<LoginForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "password123");
    await user.click(screen.getByText("Log In"));

    expect(mockOnSubmit).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "password123",
    });
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });
});

// ─────────────────────────────────────────────
// Query Priority (Testing Library)
// ─────────────────────────────────────────────

/**
 * Use queries in this priority order:
 *
 * 1. getByRole        — accessible role (button, heading, etc.)
 * 2. getByLabelText   — form inputs
 * 3. getByPlaceholderText — if no label
 * 4. getByText        — visible text content
 * 5. getByDisplayValue — input current value
 * 6. getByAltText     — images
 * 7. getByTitle       — title attribute
 * 8. getByTestId      — LAST RESORT (data-testid)
 *
 * Variants:
 * - getBy    — throws if not found (synchronous)
 * - queryBy  — returns null if not found
 * - findBy   — async, waits for element to appear
 * - getAllBy  — returns array, throws if empty
 */

export { Counter, LoginForm };
