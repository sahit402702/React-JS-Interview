/**
 * ============================================
 * RECONCILIATION — How React Updates the DOM
 * ============================================
 *
 * The reconciliation algorithm (diffing) determines the minimum
 * number of DOM operations needed to update the UI.
 */

import React from "react";

// ─────────────────────────────────────────────
// 1. HOW DIFFING WORKS
// ─────────────────────────────────────────────

/**
 * React's Reconciliation Rules:
 *
 * RULE 1: Different element types → destroy old tree, build new
 *   <div> → <span>  =  Unmount div and all children, mount span
 *
 * RULE 2: Same element type → update attributes only
 *   <div className="old"> → <div className="new">  =  Update className
 *
 * RULE 3: Same component type → update props, re-render
 *   <Counter count={1}> → <Counter count={2}>  =  Re-render Counter
 *
 * RULE 4: Keys in lists → match elements across renders
 *
 *
 * Diffing Visualization:
 *
 *    Old Tree           New Tree          Operations
 *   ┌───────┐         ┌───────┐
 *   │  div  │    →    │  div  │         Update attrs
 *   ├───┬───┤         ├───┬───┤
 *   │   │   │         │   │   │
 *  ┌▼┐ ┌▼┐ ┌▼┐      ┌▼┐ ┌▼┐ ┌▼┐
 *  │A│ │B│ │C│  →   │A│ │B│ │D│       A: keep, B: keep, C→D: replace
 *  └─┘ └─┘ └─┘      └─┘ └─┘ └─┘
 */

// ─────────────────────────────────────────────
// 2. WHY KEYS MATTER
// ─────────────────────────────────────────────

/**
 * WITHOUT keys — React uses index-based matching:
 *
 *   Before: [Alice, Bob, Charlie]    (indices 0, 1, 2)
 *   After:  [Zara, Alice, Bob, Charlie] (indices 0, 1, 2, 3)
 *
 *   React thinks:
 *   - Index 0: Alice → Zara (UPDATE — wrong! creates new)
 *   - Index 1: Bob → Alice (UPDATE — wrong!)
 *   - Index 2: Charlie → Bob (UPDATE — wrong!)
 *   - Index 3: (none) → Charlie (INSERT)
 *   Result: 4 operations, all inputs lose state!
 *
 * WITH keys — React matches by identity:
 *
 *   Before: [Alice(a), Bob(b), Charlie(c)]
 *   After:  [Zara(z), Alice(a), Bob(b), Charlie(c)]
 *
 *   React matches by key:
 *   - key "a": Alice stays (MOVE)
 *   - key "b": Bob stays (MOVE)
 *   - key "c": Charlie stays (KEEP)
 *   - key "z": Zara (INSERT)
 *   Result: 1 insert + moves, all state preserved!
 */

// ❌ BAD: Index as key (breaks with reordering)
function BadList({ items }: { items: { id: string; text: string }[] }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>
          <input defaultValue={item.text} />
        </li>
      ))}
    </ul>
  );
}

// ✅ GOOD: Unique ID as key
function GoodList({ items }: { items: { id: string; text: string }[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <input defaultValue={item.text} />
        </li>
      ))}
    </ul>
  );
}

// ─────────────────────────────────────────────
// 3. FIBER ARCHITECTURE
// ─────────────────────────────────────────────

/**
 * React Fiber (since React 16) enables:
 *
 * 1. Incremental rendering — split work into chunks
 * 2. Pause, abort, reuse work
 * 3. Priority-based scheduling
 * 4. Concurrent features (React 18+)
 *
 * Fiber Node Structure:
 * ┌────────────────────────────────┐
 * │         Fiber Node             │
 * │                                │
 * │  type: 'div' | Component      │
 * │  key: string | null           │
 * │  child: Fiber | null          │ ← first child
 * │  sibling: Fiber | null        │ ← next sibling
 * │  return: Fiber | null         │ ← parent
 * │  stateNode: DOM | Instance    │
 * │  pendingProps: Props           │
 * │  memoizedState: State          │
 * │  effectTag: PLACEMENT | UPDATE │
 * │  alternate: Fiber             │ ← double buffering
 * └────────────────────────────────┘
 *
 * Traversal Order (depth-first):
 *
 *        App
 *       / | \
 *      /  |  \
 *   Header Main Footer
 *          |
 *        Content
 *
 *   Visit: App → Header → Main → Content → Footer
 *   (child → child → sibling → return → sibling)
 *
 *
 * Double Buffering:
 *   current tree  ←→  workInProgress tree
 *
 *   React builds the workInProgress tree, then swaps
 *   it to become the current tree (commit phase).
 */

// ─────────────────────────────────────────────
// 4. WHEN DOES REACT RE-RENDER?
// ─────────────────────────────────────────────

/**
 * A component re-renders when:
 * 1. setState is called (even with same value in some cases)
 * 2. Parent component re-renders (unless memoized)
 * 3. Context value changes (if consuming that context)
 * 4. Custom hook state changes
 *
 * A re-render does NOT mean a DOM update!
 * React diffs the new vDOM with the old, and only
 * commits actual changes to the DOM.
 *
 * Optimization strategies:
 * - React.memo() — skip re-render if props haven't changed
 * - useMemo() — memoize expensive computations
 * - useCallback() — memoize function references
 * - Key changes — force component to remount
 */

// Force remount with key change
/**
 * ```tsx
 * function App() {
 *   const [userId, setUserId] = useState(1);
 *
 *   // Changing key forces UserProfile to completely
 *   // unmount and remount with fresh state
 *   return <UserProfile key={userId} userId={userId} />;
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 5. REACT 18 CONCURRENT FEATURES
// ─────────────────────────────────────────────

/**
 * React 18 introduces Concurrent Rendering:
 *
 * ┌──────────────────────────────────────────────────────┐
 * │ Synchronous (React 17)                               │
 * │ ████████████████████████████████████████              │
 * │ [──── Render ────][── Commit ──]                     │
 * │ Blocks main thread until complete                    │
 * └──────────────────────────────────────────────────────┘
 *
 * ┌──────────────────────────────────────────────────────┐
 * │ Concurrent (React 18)                                │
 * │ ████░░████░░████████                                 │
 * │ [Render][Yield][Render][Commit]                      │
 * │ Yields to browser between chunks                     │
 * │ Can pause/abort if higher priority update arrives     │
 * └──────────────────────────────────────────────────────┘
 *
 * Key APIs:
 * - useTransition() — mark updates as non-urgent
 * - useDeferredValue() — defer re-rendering with stale value
 * - startTransition() — wrap state updates as transitions
 * - Suspense — show fallback while loading
 */

export { BadList, GoodList };
