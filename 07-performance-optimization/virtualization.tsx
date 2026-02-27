/**
 * ============================================================
 *  07C — Virtualization (Windowing)
 * ============================================================
 *
 * CONCEPT: Only render items that are visible in the viewport.
 * For 10,000 items, render only ~20 visible ones at a time.
 *
 * Libraries: react-window, react-virtuoso, @tanstack/virtual
 *
 * This file shows the CONCEPT with a simplified implementation.
 */

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. THE PROBLEM — Rendering Many Items
// ═══════════════════════════════════════════════════════════

/**
 * ❌ NAIVE: Renders ALL 10,000 items → slow, janky
 */
function NaiveList({ items }: { items: string[] }) {
  return (
    <div style={{ height: 400, overflow: 'auto' }}>
      {items.map((item, i) => (
        <div key={i} style={{ height: 40, borderBottom: '1px solid #eee' }}>
          {item}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. VIRTUAL LIST — Simplified Implementation
// ═══════════════════════════════════════════════════════════

/**
 * ✅ VIRTUAL: Only renders visible items.
 * 
 * How it works:
 * ┌─────────────────────────────┐
 * │                             │ ← Total height (itemCount * itemHeight)
 * │   ┌─────────────────────┐   │
 * │   │  Rendered Item 1    │   │ ← Visible window
 * │   │  Rendered Item 2    │   │
 * │   │  Rendered Item 3    │   │
 * │   │  ...                │   │
 * │   │  Rendered Item 10   │   │
 * │   └─────────────────────┘   │
 * │                             │
 * └─────────────────────────────┘
 * 
 * - Container has overflow:auto
 * - Inner div has total height (creates scrollbar)
 * - Items are positioned absolutely based on scroll position
 * - On scroll, calculate which items are visible
 */

interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  overscan?: number;  // Extra items to render above/below viewport
  renderItem: (item: T, index: number) => React.ReactNode;
}

export function VirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  overscan = 3,
  renderItem,
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Total height of all items
  const totalHeight = items.length * itemHeight;

  // Calculate visible range
  const visibleCount = Math.ceil(containerHeight / itemHeight);
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const endIndex = Math.min(
    items.length - 1,
    Math.floor(scrollTop / itemHeight) + visibleCount + overscan
  );

  // Only the visible items
  const visibleItems = useMemo(() => {
    const result = [];
    for (let i = startIndex; i <= endIndex; i++) {
      result.push({
        item: items[i],
        index: i,
        style: {
          position: 'absolute' as const,
          top: i * itemHeight,
          height: itemHeight,
          width: '100%',
        },
      });
    }
    return result;
  }, [items, startIndex, endIndex, itemHeight]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        height: containerHeight,
        overflow: 'auto',
        position: 'relative',
      }}
    >
      {/* Inner container with total height */}
      <div style={{ height: totalHeight, position: 'relative' }}>
        {visibleItems.map(({ item, index, style }) => (
          <div key={index} style={style}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. USAGE EXAMPLE
// ═══════════════════════════════════════════════════════════

export function VirtualListDemo() {
  // Generate 10,000 items
  const items = useMemo(
    () => Array.from({ length: 10_000 }, (_, i) => `Item ${i + 1}`),
    []
  );

  return (
    <div>
      <h2>Virtual List (10,000 items)</h2>
      <p>Only ~15 items are in the DOM at any time!</p>

      <VirtualList
        items={items}
        itemHeight={40}
        containerHeight={400}
        overscan={5}
        renderItem={(item, index) => (
          <div
            style={{
              padding: '8px 16px',
              borderBottom: '1px solid #f0f0f0',
              backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span style={{ fontWeight: 'bold', marginRight: 8 }}>#{index + 1}</span>
            {item}
          </div>
        )}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 4. VARIABLE HEIGHT VIRTUALIZATION
// ═══════════════════════════════════════════════════════════

/**
 * When items have different heights, you need to:
 * 1. Measure each item's height
 * 2. Maintain a cumulative offset map
 * 3. Use binary search to find visible range
 *
 * This is complex — use libraries like @tanstack/virtual or react-virtuoso.
 */

// Simplified concept:
interface VariableHeightItem {
  id: string;
  content: string;
  estimatedHeight: number;
}

/**
 * Binary search to find the item at a given scroll offset
 */
function findStartIndex(
  offsets: number[],
  scrollTop: number
): number {
  let low = 0;
  let high = offsets.length - 1;
  
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (offsets[mid] <= scrollTop) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  
  return Math.max(0, low - 1);
}

// ═══════════════════════════════════════════════════════════
// 5. WHEN TO USE VIRTUALIZATION
// ═══════════════════════════════════════════════════════════

/**
 * ✅ USE when:
 * - Rendering 100+ items in a scrollable list
 * - Each item has DOM-heavy content
 * - Performance profiling shows render bottleneck
 * 
 * ❌ DON'T USE when:
 * - Small lists (< 100 items)
 * - Items are very simple (a few text nodes)
 * - SEO matters (virtual items aren't in initial HTML)
 * - Accessibility concerns (screen readers may miss items)
 * 
 * ALTERNATIVES to consider first:
 * - Pagination (show 20 items per page)
 * - "Load more" button (incremental loading)
 * - Search/filter to reduce visible items
 * 
 * PRODUCTION LIBRARIES:
 * - @tanstack/react-virtual (lightweight, flexible)
 * - react-virtuoso (auto-measures, easy API)
 * - react-window (mature, by React team member)
 */
