/**
 * ============================================
 * MEMOIZATION — Deep Dive
 * ============================================
 *
 * Memoization prevents unnecessary re-computation and re-rendering.
 *
 * GOLDEN RULE: Don't optimize prematurely.
 * Measure first, then optimize the bottlenecks.
 */

import React, { useState, useMemo, useCallback, memo } from "react";

// ─────────────────────────────────────────────
// 1. React.memo — Skip re-render if props unchanged
// ─────────────────────────────────────────────

/**
 * When Parent re-renders, ALL children re-render by default.
 * React.memo wraps a component to skip re-render when props
 * are shallowly equal.
 *
 * Parent re-renders
 *      │
 *      ▼
 * ┌──────────────┐
 * │ React.memo   │ ← Props changed?
 * │   check      │
 * └──────┬───────┘
 *     YES │  NO
 *      ▼     ▼
 * Re-render  Skip!
 */

// Without memo — re-renders every time parent renders
function ExpensiveList({ items }: { items: string[] }) {
  console.log("ExpensiveList rendered");
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

// With memo — only re-renders when `items` changes
const MemoizedList = memo(function MemoizedList({
  items,
}: {
  items: string[];
}) {
  console.log("MemoizedList rendered");
  return (
    <ul>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
});

// Custom comparison function
const MemoizedWithCompare = memo(
  function UserCard({ user }: { user: { id: number; name: string; age: number } }) {
    console.log("UserCard rendered");
    return (
      <div>
        {user.name} ({user.age})
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Return true to SKIP re-render
    return prevProps.user.id === nextProps.user.id &&
           prevProps.user.name === nextProps.user.name;
    // Ignores `age` changes
  }
);

// ─────────────────────────────────────────────
// 2. useMemo — Memoize expensive computations
// ─────────────────────────────────────────────

/**
 * useMemo returns memoized VALUE.
 * Recomputes only when dependencies change.
 *
 * USE WHEN:
 * - Expensive calculations (sorting, filtering large lists)
 * - Creating objects/arrays passed to memoized children
 * - Referential equality matters (e.g., useEffect deps)
 */

function FilteredList({
  items,
  query,
}: {
  items: { id: number; name: string; category: string }[];
  query: string;
}) {
  // ✅ Only recomputes when items or query changes
  const filteredItems = useMemo(() => {
    console.log("Filtering...");
    return items.filter((item) =>
      item.name.toLowerCase().includes(query.toLowerCase())
    );
  }, [items, query]);

  // ✅ Expensive stats only recomputed when items change
  const stats = useMemo(
    () => ({
      total: items.length,
      filtered: filteredItems.length,
      categories: [...new Set(items.map((i) => i.category))],
    }),
    [items, filteredItems]
  );

  return (
    <div>
      <p>
        Showing {stats.filtered} of {stats.total}
      </p>
      {filteredItems.map((item) => (
        <div key={item.id}>{item.name}</div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// 3. useCallback — Memoize function references
// ─────────────────────────────────────────────

/**
 * useCallback returns memoized FUNCTION.
 * Same function reference unless dependencies change.
 *
 * USE WHEN:
 * - Passing callbacks to memoized children (React.memo)
 * - Using function in useEffect dependencies
 * - Expensive event handler setup
 */

// Child component wrapped with memo
const TodoItem = memo(function TodoItem({
  todo,
  onToggle,
  onDelete,
}: {
  todo: { id: number; text: string; done: boolean };
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  console.log(`TodoItem ${todo.id} rendered`);
  return (
    <div>
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo.id)}
      />
      <span>{todo.text}</span>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </div>
  );
});

function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Learn React", done: false },
    { id: 2, text: "Build App", done: false },
  ]);
  const [input, setInput] = useState("");

  // ✅ Stable function reference — TodoItem won't re-render unnecessarily
  const handleToggle = useCallback((id: number) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }, []);

  const handleDelete = useCallback((id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <div>
      <input value={input} onChange={(e) => setInput(e.target.value)} />
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// 4. WHEN NOT TO MEMOIZE
// ─────────────────────────────────────────────

/**
 * ❌ DON'T memoize when:
 *
 * 1. The component is simple and renders fast
 *    const Title = memo(({ text }) => <h1>{text}</h1>);
 *    // Overhead of memo > cost of re-render!
 *
 * 2. Props change on every render anyway
 *    <Child style={{ color: 'red' }} />  // new object every render
 *    <Child onClick={() => doSomething()} />  // new function every render
 *    // memo is useless here unless you also memoize the prop
 *
 * 3. The component always re-renders (props always change)
 *
 * ✅ DO memoize when:
 * 1. Component is expensive to render
 * 2. Component renders frequently with same props
 * 3. You have measurable performance issues
 */

// ─────────────────────────────────────────────
// 5. STATE COLOCATION (Best optimization!)
// ─────────────────────────────────────────────

/**
 * The best optimization: put state where it's used.
 * No memoization needed!
 */

// ❌ BAD: Input state in parent causes entire list to re-render
function BadSearchPage() {
  const [query, setQuery] = useState("");
  const [items] = useState(["Apple", "Banana", "Cherry"]);

  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {/* This entire list re-renders on every keystroke! */}
      <ExpensiveList items={items} />
    </div>
  );
}

// ✅ GOOD: Colocate input state to its own component
function SearchInput({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState("");

  return (
    <input
      value={query}
      onChange={(e) => {
        setQuery(e.target.value);
        onSearch(e.target.value);
      }}
    />
  );
}

function GoodSearchPage() {
  const [items] = useState(["Apple", "Banana", "Cherry"]);

  return (
    <div>
      <SearchInput onSearch={(q) => console.log("Search:", q)} />
      {/* This doesn't re-render on every keystroke! */}
      <ExpensiveList items={items} />
    </div>
  );
}

export {
  ExpensiveList,
  MemoizedList,
  MemoizedWithCompare,
  FilteredList,
  TodoItem,
  TodoApp,
  GoodSearchPage,
};
