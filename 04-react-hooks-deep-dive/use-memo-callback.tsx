/**
 * ============================================================
 *  04D — useMemo & useCallback Deep Dive
 * ============================================================
 *
 * Both are optimization hooks — they MEMOIZE values.
 * 
 *   useMemo    → memoizes a COMPUTED VALUE
 *   useCallback → memoizes a FUNCTION REFERENCE
 * 
 * Rule of thumb: Don't use them until you have a measured
 * performance problem. Premature optimization is the root
 * of all evil.
 */

import React, { useMemo, useCallback, useState, memo } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. useMemo — EXPENSIVE COMPUTATIONS
// ═══════════════════════════════════════════════════════════

/**
 * ✅ Good use: expensive filtering/sorting
 */
interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

export function ProductList({ products, searchTerm, sortBy }: {
  products: Product[];
  searchTerm: string;
  sortBy: 'price' | 'name';
}) {
  // Without useMemo: runs every render even if products/searchTerm haven't changed
  // With useMemo: only recalculates when dependencies change
  const filteredAndSorted = useMemo(() => {
    console.log('Filtering and sorting...');
    
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return filtered.sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      return a.name.localeCompare(b.name);
    });
  }, [products, searchTerm, sortBy]);

  return (
    <ul>
      {filteredAndSorted.map(p => (
        <li key={p.id}>{p.name} — ${p.price}</li>
      ))}
    </ul>
  );
}

/**
 * ❌ Bad use: simple/cheap computations
 */
function BadExample({ firstName, lastName }: { firstName: string; lastName: string }) {
  // ❌ This is so cheap that memoization overhead is MORE than just computing it
  const fullName = useMemo(() => `${firstName} ${lastName}`, [firstName, lastName]);
  
  // ✅ Just compute it directly
  const fullNameDirect = `${firstName} ${lastName}`;
  
  return <div>{fullNameDirect}</div>;
}

// ═══════════════════════════════════════════════════════════
// 2. useCallback — STABLE FUNCTION REFERENCES
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Why function identity matters
 * ────────────────────────────────────────
 * In JavaScript, functions are objects.
 * Each render creates NEW function objects.
 * 
 *   const fn = () => {};  // New object every render
 *   
 * This matters when:
 * 1. Passing callbacks to React.memo'd children
 * 2. Using in useEffect dependencies
 * 3. Passing to third-party libraries that check reference equality
 */

// Child is memoized — only re-renders if props change
const ExpensiveList = memo(function ExpensiveList({ 
  items, 
  onItemClick 
}: { 
  items: string[];
  onItemClick: (item: string) => void;
}) {
  console.log('ExpensiveList rendered');
  return (
    <ul>
      {items.map(item => (
        <li key={item} onClick={() => onItemClick(item)}>
          {item}
        </li>
      ))}
    </ul>
  );
});

export function ParentWithCallback() {
  const [count, setCount] = useState(0);
  const [items] = useState(['Apple', 'Banana', 'Cherry']);

  // ❌ Without useCallback: new function every render → ExpensiveList always re-renders
  // const handleClick = (item: string) => console.log(item);

  // ✅ With useCallback: same function reference → ExpensiveList skips re-render
  const handleClick = useCallback((item: string) => {
    console.log('Clicked:', item);
  }, []); // No dependencies → always the same function

  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>
        Count: {count} (clicking doesn't re-render list)
      </button>
      <ExpensiveList items={items} onItemClick={handleClick} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. WHEN TO USE vs WHEN NOT TO USE
// ═══════════════════════════════════════════════════════════

/**
 * ✅ USE useMemo when:
 * ────────────────────
 * 1. Expensive computation (sorting, filtering large arrays)
 * 2. Referential equality for objects/arrays passed as props
 *    to React.memo'd children
 * 3. Value used as dependency in other hooks
 * 
 * ❌ DON'T USE useMemo when:
 * ────────────────────────────
 * 1. The computation is cheap (string concat, simple math)
 * 2. The value isn't passed to memoized children
 * 3. You're not sure — just compute it (premature optimization)
 * 
 * ✅ USE useCallback when:
 * ────────────────────────
 * 1. Passing callbacks to React.memo'd children
 * 2. Function is a dependency in useEffect
 * 3. Function is passed to a hook that compares references
 * 
 * ❌ DON'T USE useCallback when:
 * ─────────────────────────────
 * 1. The child isn't memoized (waste of time)
 * 2. The function isn't used in a dependency array
 * 3. The component itself is cheap to render
 */

// ═══════════════════════════════════════════════════════════
// 4. REFERENTIAL EQUALITY
// ═══════════════════════════════════════════════════════════

/**
 * Problem: Object/array literals create new references every render
 */
export function FilteredList({ items }: { items: string[] }) {
  const [filter, setFilter] = useState('');
  const [count, setCount] = useState(0);

  // ✅ Memoize to preserve referential equality
  const filteredItems = useMemo(
    () => items.filter(item => item.includes(filter)),
    [items, filter]
  );

  // ✅ Memoize object props
  const style = useMemo(() => ({
    color: filteredItems.length > 0 ? 'green' : 'red',
    fontWeight: 'bold' as const,
  }), [filteredItems.length]);

  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} />
      <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>
      <MemoizedResults items={filteredItems} style={style} />
    </div>
  );
}

const MemoizedResults = memo(function Results({ 
  items, 
  style 
}: { 
  items: string[];
  style: React.CSSProperties;
}) {
  console.log('Results rendered');
  return (
    <ul style={style}>
      {items.map((item, i) => <li key={i}>{item}</li>)}
    </ul>
  );
});

// ═══════════════════════════════════════════════════════════
// 5. useCallback with DEPENDENCIES
// ═══════════════════════════════════════════════════════════

/**
 * When callbacks need access to state, they need dependencies.
 * This means the callback identity changes when dependencies change.
 */
export function SearchWithCallback() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);

  // Changes when `query` changes — that's expected and correct
  const handleSearch = useCallback(async () => {
    const response = await fetch(`/api/search?q=${query}`);
    const data = await response.json();
    setResults(data);
  }, [query]);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <SearchButton onClick={handleSearch} />
      <ul>
        {results.map((r, i) => <li key={i}>{r}</li>)}
      </ul>
    </div>
  );
}

const SearchButton = memo(function SearchButton({ onClick }: { onClick: () => void }) {
  console.log('SearchButton rendered');
  return <button onClick={onClick}>Search</button>;
});

// ═══════════════════════════════════════════════════════════
// KEY TAKEAWAY
// ═══════════════════════════════════════════════════════════

/**
 * Interview Answer:
 * 
 * "useMemo and useCallback are optimization hooks.
 *  useMemo caches a computed value, useCallback caches
 *  a function reference. They prevent unnecessary work
 *  when combined with React.memo on child components.
 *  
 *  However, they have their own cost (memory + comparison),
 *  so I only use them when there's a measurable performance
 *  issue — not on every value and function."
 */
