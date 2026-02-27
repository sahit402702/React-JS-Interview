/**
 * ============================================================
 *  17C — Frontend DSA Problems from Real Interviews
 * ============================================================
 *
 * These problems come from actual interviews at:
 * Google, Meta, Amazon, Bloomberg, Revolut, Monzo,
 * Deliveroo, Wise, Citadel, Sky, Barclays.
 *
 * Each problem annotated with:
 *   - Company / role
 *   - Time & Space complexity
 *   - Key insight to solve it
 */

// ═══════════════════════════════════════════════════════════
// 1. TWO POINTERS
// ═══════════════════════════════════════════════════════════

/**
 * PROBLEM: Two Sum (sorted array) — Amazon, Revolut
 * Key insight: Use two pointers from both ends.
 * Time: O(n), Space: O(1)
 */
function twoSumSorted(nums: number[], target: number): [number, number] {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const sum = nums[left] + nums[right];
    if (sum === target) return [left, right];
    if (sum < target) left++;
    else right--;
  }

  return [-1, -1];
}

/**
 * PROBLEM: Container With Most Water — Google, Meta
 * Key insight: Move the shorter pointer inward.
 * Time: O(n), Space: O(1)
 */
function maxArea(height: number[]): number {
  let left = 0;
  let right = height.length - 1;
  let maxWater = 0;

  while (left < right) {
    const water = Math.min(height[left], height[right]) * (right - left);
    maxWater = Math.max(maxWater, water);

    if (height[left] < height[right]) left++;
    else right--;
  }

  return maxWater;
}

// ═══════════════════════════════════════════════════════════
// 2. SLIDING WINDOW
// ═══════════════════════════════════════════════════════════

/**
 * PROBLEM: Longest Substring Without Repeating Characters
 * Company: Bloomberg, Amazon, Meta
 * Key insight: Expand right, shrink left when duplicate found.
 * Time: O(n), Space: O(min(n, 26))
 */
function lengthOfLongestSubstring(s: string): number {
  const charIndex = new Map<string, number>();
  let maxLen = 0;
  let left = 0;

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (charIndex.has(char) && charIndex.get(char)! >= left) {
      left = charIndex.get(char)! + 1;
    }
    charIndex.set(char, right);
    maxLen = Math.max(maxLen, right - left + 1);
  }

  return maxLen;
}

/**
 * PROBLEM: Maximum Sum Subarray of Size K
 * Company: Deliveroo, Wise
 * Key insight: Maintain running sum, subtract outgoing, add incoming.
 * Time: O(n), Space: O(1)
 */
function maxSumSubarray(nums: number[], k: number): number {
  let windowSum = 0;
  let maxSum = -Infinity;

  for (let i = 0; i < nums.length; i++) {
    windowSum += nums[i];

    if (i >= k - 1) {
      maxSum = Math.max(maxSum, windowSum);
      windowSum -= nums[i - (k - 1)];
    }
  }

  return maxSum;
}

// ═══════════════════════════════════════════════════════════
// 3. DYNAMIC PROGRAMMING
// ═══════════════════════════════════════════════════════════

/**
 * PROBLEM: Coin Change — Goldman Sachs, Citadel
 * Key insight: Build solutions bottom-up, each coin reduces subproblem.
 * Time: O(n * amount), Space: O(amount)
 */
function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (coin <= i && dp[i - coin] + 1 < dp[i]) {
        dp[i] = dp[i - coin] + 1;
      }
    }
  }

  return dp[amount] === Infinity ? -1 : dp[amount];
}

/**
 * PROBLEM: Longest Common Subsequence — Amazon, Google
 * Key insight: 2D DP table, compare chars.
 * Time: O(m * n), Space: O(m * n) — optimizable to O(min(m, n))
 */
function longestCommonSubsequence(text1: string, text2: string): number {
  const m = text1.length;
  const n = text2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * PROBLEM: Climb Stairs (Fibonacci variant) — Every company
 * Key insight: dp[i] = dp[i-1] + dp[i-2]
 * Time: O(n), Space: O(1)
 */
function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev2 = 1;
  let prev1 = 2;

  for (let i = 3; i <= n; i++) {
    const current = prev1 + prev2;
    prev2 = prev1;
    prev1 = current;
  }

  return prev1;
}

// ═══════════════════════════════════════════════════════════
// 4. FRONTEND-SPECIFIC PROBLEMS
// ═══════════════════════════════════════════════════════════

/**
 * PROBLEM: Deep Flatten an Object — Revolut, Wise, Monzo
 * Key insight: Recursive DFS with path building.
 * Time: O(n) where n = total key-value pairs
 * Space: O(d) recursion depth where d = max nesting depth
 */
function flattenObject(
  obj: Record<string, any>,
  prefix = '',
  result: Record<string, any> = {}
): Record<string, any> {
  for (const key in obj) {
    const newKey = prefix ? `${prefix}.${key}` : key;

    if (
      typeof obj[key] === 'object' &&
      obj[key] !== null &&
      !Array.isArray(obj[key])
    ) {
      flattenObject(obj[key], newKey, result);
    } else {
      result[newKey] = obj[key];
    }
  }

  return result;
}

/**
 * PROBLEM: Debounce implementation — Every frontend interview
 * Time: O(1) per call, Space: O(1)
 */
function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;

  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * PROBLEM: Throttle implementation — Every frontend interview
 * Time: O(1) per call, Space: O(1)
 */
function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * PROBLEM: Deep Clone — Barclays, Sky, Amazon
 * Must handle: objects, arrays, Date, RegExp, Map, Set, circular refs
 * Time: O(n), Space: O(n) where n = total elements
 */
function deepClone<T>(obj: T, seen = new WeakMap()): T {
  if (obj === null || typeof obj !== 'object') return obj;

  // Handle circular references
  if (seen.has(obj as object)) return seen.get(obj as object);

  // Handle special types
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (obj instanceof RegExp) return new RegExp(obj.source, obj.flags) as unknown as T;
  if (obj instanceof Map) {
    const map = new Map();
    seen.set(obj, map);
    obj.forEach((val, key) => map.set(deepClone(key, seen), deepClone(val, seen)));
    return map as unknown as T;
  }
  if (obj instanceof Set) {
    const set = new Set();
    seen.set(obj, set);
    obj.forEach((val) => set.add(deepClone(val, seen)));
    return set as unknown as T;
  }

  const clone = (Array.isArray(obj) ? [] : {}) as T;
  seen.set(obj as object, clone);

  for (const key of Reflect.ownKeys(obj as object)) {
    (clone as any)[key] = deepClone((obj as any)[key], seen);
  }

  return clone;
}

/**
 * PROBLEM: Event Emitter — Bloomberg, Meta, Google
 * Time: on → O(1), emit → O(n listeners), off → O(n)
 */
class EventEmitter {
  private events = new Map<string, Array<(...args: any[]) => void>>();

  on(event: string, listener: (...args: any[]) => void): () => void {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event)!.push(listener);

    // Return unsubscribe function
    return () => this.off(event, listener);
  }

  emit(event: string, ...args: any[]): void {
    for (const listener of this.events.get(event) || []) {
      listener(...args);
    }
  }

  off(event: string, listener: (...args: any[]) => void): void {
    const listeners = this.events.get(event);
    if (!listeners) return;
    const idx = listeners.indexOf(listener);
    if (idx !== -1) listeners.splice(idx, 1);
  }

  once(event: string, listener: (...args: any[]) => void): void {
    const wrapper = (...args: any[]) => {
      listener(...args);
      this.off(event, wrapper);
    };
    this.on(event, wrapper);
  }
}

/**
 * PROBLEM: Implement Promise.all — Google, Meta, Amazon
 * Time: O(n) to set up, resolves when all complete
 */
function promiseAll<T>(promises: Array<Promise<T>>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    if (promises.length === 0) {
      resolve([]);
      return;
    }

    const results: T[] = new Array(promises.length);
    let resolved = 0;

    promises.forEach((promise, index) => {
      Promise.resolve(promise)
        .then((value) => {
          results[index] = value;
          resolved++;
          if (resolved === promises.length) {
            resolve(results);
          }
        })
        .catch(reject);
    });
  });
}

/**
 * PROBLEM: LRU Cache — Amazon, Bloomberg, Meta
 * Key insight: Map preserves insertion order in JS.
 * Time: O(1) get/put, Space: O(capacity)
 */
class LRUCache<K, V> {
  private cache = new Map<K, V>();
  private readonly capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: K): V | undefined {
    if (!this.cache.has(key)) return undefined;

    // Move to end (most recently used)
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key: K, value: V): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Delete least recently used (first key)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}

/**
 * PROBLEM: DOM Tree Traversal — Deliveroo, Monzo
 * Find all text nodes in a DOM subtree.
 * Time: O(n), Space: O(h)
 */
function getAllTextContent(node: Node): string[] {
  const texts: string[] = [];

  function walk(n: Node): void {
    if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
      texts.push(n.textContent.trim());
    }
    for (const child of Array.from(n.childNodes)) {
      walk(child);
    }
  }

  walk(node);
  return texts;
}

/**
 * PROBLEM: Curry function — Every company
 * Time: O(1) per call until all args collected
 */
function curry(fn: (...args: any[]) => any) {
  return function curried(this: any, ...args: any[]): any {
    if (args.length >= fn.length) {
      return fn.apply(this, args);
    }
    return (...nextArgs: any[]) => curried.apply(this, [...args, ...nextArgs]);
  };
}

/**
 * PROBLEM: Memoize function with TTL — Wise, Revolut
 * Time: O(1) cache hit, O(f(n)) cache miss
 * Space: O(n) where n = unique argument combinations
 */
function memoizeWithTTL<T extends (...args: any[]) => any>(
  fn: T,
  ttlMs: number
): T {
  const cache = new Map<string, { value: ReturnType<T>; expiry: number }>();

  return function (this: any, ...args: any[]) {
    const key = JSON.stringify(args);
    const now = Date.now();
    const cached = cache.get(key);

    if (cached && cached.expiry > now) {
      return cached.value;
    }

    const result = fn.apply(this, args);
    cache.set(key, { value: result, expiry: now + ttlMs });
    return result;
  } as T;
}

export {
  twoSumSorted,
  maxArea,
  lengthOfLongestSubstring,
  maxSumSubarray,
  coinChange,
  longestCommonSubsequence,
  climbStairs,
  flattenObject,
  debounce,
  throttle,
  deepClone,
  EventEmitter,
  promiseAll,
  LRUCache,
  getAllTextContent,
  curry,
  memoizeWithTTL,
};
