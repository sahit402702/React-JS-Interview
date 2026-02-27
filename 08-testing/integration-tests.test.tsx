/**
 * ============================================
 * INTEGRATION TESTS — Component Interaction
 * ============================================
 *
 * Tests that verify multiple components working
 * together. This is where you get the MOST
 * confidence per test written.
 */

import React, { useState, useReducer, createContext, useContext } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// ─────────────────────────────────────────────
// 1. INTEGRATION TEST: Todo App
// ─────────────────────────────────────────────

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

function TodoInput({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAdd(text.trim());
      setText("");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a todo"
        aria-label="New todo"
      />
      <button type="submit">Add</button>
    </form>
  );
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          aria-label={`Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`}
        />
        <span style={{ textDecoration: todo.completed ? "line-through" : "none" }}>
          {todo.text}
        </span>
      </label>
      <button onClick={() => onDelete(todo.id)} aria-label={`Delete "${todo.text}"`}>
        Delete
      </button>
    </li>
  );
}

function TodoFilters({
  filter,
  onFilterChange,
  counts,
}: {
  filter: string;
  onFilterChange: (f: string) => void;
  counts: { all: number; active: number; completed: number };
}) {
  return (
    <div role="group" aria-label="Filter todos">
      <button
        onClick={() => onFilterChange("all")}
        aria-pressed={filter === "all"}
      >
        All ({counts.all})
      </button>
      <button
        onClick={() => onFilterChange("active")}
        aria-pressed={filter === "active"}
      >
        Active ({counts.active})
      </button>
      <button
        onClick={() => onFilterChange("completed")}
        aria-pressed={filter === "completed"}
      >
        Completed ({counts.completed})
      </button>
    </div>
  );
}

function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState("all");
  let nextId = 1;

  const addTodo = (text: string) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, completed: false }]);
  };

  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const counts = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  return (
    <div>
      <h1>Todo App</h1>
      <TodoInput onAdd={addTodo} />
      <TodoFilters filter={filter} onFilterChange={setFilter} counts={counts} />
      {filteredTodos.length === 0 ? (
        <p>No todos yet. Add one above!</p>
      ) : (
        <ul>
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

describe("TodoApp — Integration Tests", () => {
  it("renders empty state", () => {
    render(<TodoApp />);
    expect(screen.getByText("No todos yet. Add one above!")).toBeInTheDocument();
    expect(screen.getByText("All (0)")).toBeInTheDocument();
  });

  it("adds a todo", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.type(screen.getByLabelText("New todo"), "Learn React Testing");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Learn React Testing")).toBeInTheDocument();
    expect(screen.getByText("All (1)")).toBeInTheDocument();
    expect(screen.getByText("Active (1)")).toBeInTheDocument();

    // Input should be cleared
    expect(screen.getByLabelText("New todo")).toHaveValue("");
  });

  it("adds multiple todos", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.type(screen.getByLabelText("New todo"), "First");
    await user.click(screen.getByRole("button", { name: "Add" }));

    await user.type(screen.getByLabelText("New todo"), "Second");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    expect(screen.getByText("All (2)")).toBeInTheDocument();
  });

  it("does not add empty todo", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("No todos yet. Add one above!")).toBeInTheDocument();
  });

  it("toggles a todo", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.type(screen.getByLabelText("New todo"), "Test todo");
    await user.click(screen.getByRole("button", { name: "Add" }));

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
    expect(screen.getByText("Active (0)")).toBeInTheDocument();
    expect(screen.getByText("Completed (1)")).toBeInTheDocument();
  });

  it("deletes a todo", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.type(screen.getByLabelText("New todo"), "To delete");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("To delete")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Delete/ }));

    expect(screen.queryByText("To delete")).not.toBeInTheDocument();
    expect(screen.getByText("No todos yet. Add one above!")).toBeInTheDocument();
  });

  it("filters todos correctly", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    // Add 2 todos
    await user.type(screen.getByLabelText("New todo"), "Active task");
    await user.click(screen.getByRole("button", { name: "Add" }));

    await user.type(screen.getByLabelText("New todo"), "Done task");
    await user.click(screen.getByRole("button", { name: "Add" }));

    // Complete the second todo
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[1]);

    // Filter: Active
    await user.click(screen.getByText(/^Active/));
    expect(screen.getByText("Active task")).toBeInTheDocument();
    expect(screen.queryByText("Done task")).not.toBeInTheDocument();

    // Filter: Completed
    await user.click(screen.getByText(/^Completed/));
    expect(screen.queryByText("Active task")).not.toBeInTheDocument();
    expect(screen.getByText("Done task")).toBeInTheDocument();

    // Filter: All
    await user.click(screen.getByText(/^All/));
    expect(screen.getByText("Active task")).toBeInTheDocument();
    expect(screen.getByText("Done task")).toBeInTheDocument();
  });

  it("adds todo with Enter key", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await user.type(screen.getByLabelText("New todo"), "Enter todo{enter}");

    expect(screen.getByText("Enter todo")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// 2. INTEGRATION TEST: Shopping Cart
// ─────────────────────────────────────────────

interface Product {
  id: number;
  name: string;
  price: number;
}

interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  total: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | null>(null);

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}

function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addItem = (product: Product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  };

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, total, itemCount }}
    >
      {children}
    </CartContext.Provider>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  return (
    <div data-testid={`product-${product.id}`}>
      <h3>{product.name}</h3>
      <p>£{product.price.toFixed(2)}</p>
      <button onClick={() => addItem(product)}>Add to Cart</button>
    </div>
  );
}

function CartSummary() {
  const { items, removeItem, updateQuantity, total, itemCount } = useCart();

  if (items.length === 0) {
    return <p>Your cart is empty</p>;
  }

  return (
    <div>
      <h2>Cart ({itemCount} items)</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.name}</span>
            <span> × {item.quantity}</span>
            <span> = £{(item.price * item.quantity).toFixed(2)}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease ${item.name}`}
            >
              -
            </button>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase ${item.name}`}
            >
              +
            </button>
            <button
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p data-testid="cart-total">Total: £{total.toFixed(2)}</p>
    </div>
  );
}

const testProducts: Product[] = [
  { id: 1, name: "React Book", price: 29.99 },
  { id: 2, name: "TypeScript Guide", price: 24.99 },
  { id: 3, name: "Testing Handbook", price: 19.99 },
];

function ShopPage() {
  return (
    <CartProvider>
      <div>
        <h1>Shop</h1>
        <div>
          {testProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        <CartSummary />
      </div>
    </CartProvider>
  );
}

describe("ShopPage — Cart Integration Tests", () => {
  it("renders products and empty cart", () => {
    render(<ShopPage />);

    expect(screen.getByText("React Book")).toBeInTheDocument();
    expect(screen.getByText("TypeScript Guide")).toBeInTheDocument();
    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  });

  it("adds product to cart", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    const productCard = screen.getByTestId("product-1");
    await user.click(within(productCard).getByText("Add to Cart"));

    expect(screen.getByText("Cart (1 items)")).toBeInTheDocument();
    expect(screen.getByText("React Book")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("£29.99");
  });

  it("increments quantity when adding same product", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    const productCard = screen.getByTestId("product-1");
    await user.click(within(productCard).getByText("Add to Cart"));
    await user.click(within(productCard).getByText("Add to Cart"));

    expect(screen.getByText("Cart (2 items)")).toBeInTheDocument();
    expect(screen.getByText("× 2")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("£59.98");
  });

  it("adds multiple different products", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    await user.click(
      within(screen.getByTestId("product-1")).getByText("Add to Cart")
    );
    await user.click(
      within(screen.getByTestId("product-2")).getByText("Add to Cart")
    );

    expect(screen.getByText("Cart (2 items)")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("£54.98");
  });

  it("removes product from cart", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    await user.click(
      within(screen.getByTestId("product-1")).getByText("Add to Cart")
    );

    expect(screen.getByText("Cart (1 items)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove React Book" }));

    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  });

  it("adjusts quantity with +/- buttons", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    await user.click(
      within(screen.getByTestId("product-1")).getByText("Add to Cart")
    );

    // Increase
    await user.click(screen.getByRole("button", { name: "Increase React Book" }));
    expect(screen.getByText("× 2")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("£59.98");

    // Decrease
    await user.click(screen.getByRole("button", { name: "Decrease React Book" }));
    expect(screen.getByText("× 1")).toBeInTheDocument();
    expect(screen.getByTestId("cart-total")).toHaveTextContent("£29.99");
  });

  it("removes item when quantity reaches 0", async () => {
    const user = userEvent.setup();
    render(<ShopPage />);

    await user.click(
      within(screen.getByTestId("product-1")).getByText("Add to Cart")
    );

    await user.click(screen.getByRole("button", { name: "Decrease React Book" }));

    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────
// 3. TESTING PATTERNS SUMMARY
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you approach testing a React application?"
 *
 * 1. Start with Integration Tests
 *    - Render the feature (multiple components together)
 *    - Test user flows end-to-end within the feature
 *    - Mock only the network layer (MSW or vi.spyOn(fetch))
 *
 * 2. Add Unit Tests for Complex Logic
 *    - Pure functions (reducers, utilities, formatters)
 *    - Custom hooks with renderHook
 *    - Complex conditional rendering
 *
 * 3. Add E2E Tests for Critical Paths
 *    - Login → Dashboard → Key action → Logout
 *    - Checkout flow
 *    - Use Playwright or Cypress
 *
 * Testing Pyramid for React:
 *
 *        ┌────────────┐
 *        │    E2E     │  ← Few (Playwright/Cypress)
 *        ├────────────┤
 *        │Integration │  ← Most (RTL + Vitest)
 *        ├────────────┤
 *        │   Unit     │  ← Many (hooks, utils, reducers)
 *        ├────────────┤
 *        │  Static    │  ← Always (TypeScript + ESLint)
 *        └────────────┘
 *
 * Coverage Targets:
 * - Aim for 80%+ for critical business logic
 * - Don't chase 100% — diminishing returns
 * - Focus on user-facing behavior, not implementation details
 */

export { TodoApp, ShopPage };
