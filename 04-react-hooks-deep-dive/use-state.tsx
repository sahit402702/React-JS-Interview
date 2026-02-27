/**
 * ============================================
 * useState — Deep Dive
 * ============================================
 */

import React, { useState, useCallback } from "react";

// ─────────────────────────────────────────────
// 1. BASIC USAGE
// ─────────────────────────────────────────────

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

// ─────────────────────────────────────────────
// 2. FUNCTIONAL UPDATES (Important!)
// ─────────────────────────────────────────────

/**
 * When new state depends on previous state,
 * ALWAYS use the functional updater form.
 */

function BatchedUpdates() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    // ❌ BUG: All three use the same stale `count`
    // setCount(count + 1);
    // setCount(count + 1);
    // setCount(count + 1);
    // Result: count increases by 1, not 3

    // ✅ CORRECT: Functional updates chain properly
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    // Result: count increases by 3
  };

  return <button onClick={handleClick}>Add 3 (count: {count})</button>;
}

// ─────────────────────────────────────────────
// 3. LAZY INITIALIZATION
// ─────────────────────────────────────────────

/**
 * Pass a function to useState when the initial value
 * is expensive to compute. It only runs on first render.
 */

function ExpensiveInitialState() {
  // ❌ BAD: computeExpensiveValue runs on EVERY render
  // const [data, setData] = useState(computeExpensiveValue());

  // ✅ GOOD: Only runs once (lazy initializer)
  const [data, setData] = useState(() => {
    console.log("Computing initial value...");
    return Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      value: Math.random(),
    }));
  });

  return <div>Items: {data.length}</div>;
}

// ─────────────────────────────────────────────
// 4. OBJECT & ARRAY STATE
// ─────────────────────────────────────────────

interface FormState {
  name: string;
  email: string;
  age: number;
}

function FormWithObjectState() {
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    age: 0,
  });

  // ✅ Always spread previous state when updating objects
  const updateField = (field: keyof FormState, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Generic change handler
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  return (
    <form>
      <input name="name" value={form.name} onChange={handleChange} />
      <input name="email" value={form.email} onChange={handleChange} />
      <input name="age" type="number" value={form.age} onChange={handleChange} />
    </form>
  );
}

// Array state patterns
function TodoApp() {
  const [todos, setTodos] = useState<{ id: number; text: string; done: boolean }[]>([]);

  // Add
  const addTodo = (text: string) => {
    setTodos((prev) => [...prev, { id: Date.now(), text, done: false }]);
  };

  // Remove
  const removeTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle
  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  // Update
  const updateTodo = (id: number, text: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text } : t))
    );
  };

  return (
    <div>
      <button onClick={() => addTodo("New Task")}>Add</button>
      {todos.map((todo) => (
        <div key={todo.id}>
          <input
            type="checkbox"
            checked={todo.done}
            onChange={() => toggleTodo(todo.id)}
          />
          <span style={{ textDecoration: todo.done ? "line-through" : "none" }}>
            {todo.text}
          </span>
          <button onClick={() => removeTodo(todo.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// 5. DERIVED STATE (Don't useState for computed values!)
// ─────────────────────────────────────────────

interface Item {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

function ShoppingCart() {
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState("");

  // ❌ BAD: Storing derived data in state
  // const [totalPrice, setTotalPrice] = useState(0);
  // const [filteredItems, setFilteredItems] = useState<Item[]>([]);

  // ✅ GOOD: Compute derived values during render
  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(filter.toLowerCase())
  );

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <input
        placeholder="Filter..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <p>
        Total: ${totalPrice.toFixed(2)} ({itemCount} items)
      </p>
      {filteredItems.map((item) => (
        <div key={item.id}>
          {item.name} - ${item.price} x {item.quantity}
        </div>
      ))}
    </div>
  );
}

export { Counter, BatchedUpdates, ExpensiveInitialState, FormWithObjectState, TodoApp, ShoppingCart };
