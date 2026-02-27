/**
 * ============================================================
 *  17A — Time & Space Complexity Analysis (Deep Dive)
 * ============================================================
 *
 * Every senior frontend interview at top MNCs will ask you to
 * analyse complexity. This file covers practical examples
 * from REAL interviews, not textbook theory.
 */

// ═══════════════════════════════════════════════════════════
// 1. O(1) — CONSTANT TIME
// ═══════════════════════════════════════════════════════════

/**
 * O(1) means the operation takes the same time regardless
 * of input size. No loops, no recursion over input.
 */

// Array access by index → O(1) time, O(1) space
function getFirst<T>(arr: T[]): T | undefined {
  return arr[0]; // Direct memory access
}

// Object/Map lookup → O(1) average time
function hasPermission(
  permissions: Map<string, boolean>,
  action: string
): boolean {
  return permissions.get(action) ?? false; // Hash table lookup
}

// Stack push/pop → O(1)
class BrowserHistory {
  private backStack: string[] = [];
  private forwardStack: string[] = [];
  private current: string;

  constructor(homepage: string) {
    this.current = homepage;
  }

  // O(1) time, O(1) space
  visit(url: string): void {
    this.backStack.push(this.current);
    this.current = url;
    this.forwardStack = []; // Clear forward history
  }

  // O(1) time
  back(): string {
    if (this.backStack.length === 0) return this.current;
    this.forwardStack.push(this.current);
    this.current = this.backStack.pop()!;
    return this.current;
  }

  // O(1) time
  forward(): string {
    if (this.forwardStack.length === 0) return this.current;
    this.backStack.push(this.current);
    this.current = this.forwardStack.pop()!;
    return this.current;
  }
}

// ═══════════════════════════════════════════════════════════
// 2. O(n) — LINEAR TIME
// ═══════════════════════════════════════════════════════════

/**
 * O(n) = you visit each element at most a constant number of times.
 * This is the baseline for problems where you must read all input.
 */

// Array.filter, Array.map → O(n) time, O(n) space (new array)
function filterActiveUsers(users: Array<{ active: boolean; name: string }>) {
  return users.filter(u => u.active); // O(n) time, O(k) space where k = active count
}

// Finding max → O(n) time, O(1) space
function findMostExpensive(products: Array<{ price: number }>): number {
  let max = -Infinity;
  for (const p of products) {
    if (p.price > max) max = p.price;
  }
  return max;
}

/**
 * INTERVIEW CLASSIC: Two Sum
 * Given an array and a target, find two numbers that add up to target.
 *
 * Brute force: O(n²) — nested loops
 * Optimal:     O(n) time, O(n) space — hash map
 */
function twoSum(nums: number[], target: number): [number, number] | null {
  const seen = new Map<number, number>(); // O(n) space

  for (let i = 0; i < nums.length; i++) {   // O(n) time
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement)!, i];
    }
    seen.set(nums[i], i);
  }
  return null;
}

// ═══════════════════════════════════════════════════════════
// 3. O(n log n) — LINEARITHMIC
// ═══════════════════════════════════════════════════════════

/**
 * O(n log n) is typically from SORTING.
 * JavaScript's Array.sort uses TimSort → O(n log n) average & worst.
 */

// Sorting products by price → O(n log n) time, O(log n) space (sort internals)
function sortByPrice(products: Array<{ name: string; price: number }>) {
  return [...products].sort((a, b) => a.price - b.price);
}

/**
 * INTERVIEW CLASSIC: Find the K largest elements
 *
 * Approach 1: Sort → take last K → O(n log n) time
 * Approach 2: Min-heap of size K → O(n log k) time (optimal)
 * Approach 3: QuickSelect → O(n) average time
 */
function kLargest(arr: number[], k: number): number[] {
  // Simple approach: O(n log n)
  return arr.sort((a, b) => b - a).slice(0, k);
}

// ═══════════════════════════════════════════════════════════
// 4. O(n²) — QUADRATIC
// ═══════════════════════════════════════════════════════════

/**
 * Nested loops over the same data → O(n²).
 * ALWAYS ask: "Can I avoid the inner loop with a hash map?"
 */

// ❌ Naive duplicate check → O(n²)
function hasDuplicatesNaive(arr: number[]): boolean {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] === arr[j]) return true;
    }
  }
  return false;
}

// ✅ Optimal duplicate check → O(n) time, O(n) space
function hasDuplicatesOptimal(arr: number[]): boolean {
  const seen = new Set<number>();
  for (const num of arr) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}

/**
 * REACT RELEVANCE: Virtual DOM diffing
 *
 * Naive tree diff:    O(n³)  — compare every node with every other
 * React's heuristic:  O(n)   — same-level comparison + keys
 *
 * This is WHY React needs keys on lists!
 */

// ═══════════════════════════════════════════════════════════
// 5. AMORTIZED COMPLEXITY
// ═══════════════════════════════════════════════════════════

/**
 * "Amortized O(1)" = most operations are O(1), but occasionally
 * one is O(n). The AVERAGE over many operations is O(1).
 *
 * Examples:
 * - Array.push  → usually O(1), occasionally O(n) when resizing
 * - HashMap.set → usually O(1), occasionally O(n) when rehashing
 * - React batch state updates → amortized O(1) per setState
 */

// Dynamic array (like JavaScript Array under the hood)
class DynamicArray<T> {
  private data: (T | undefined)[] = new Array(2);
  private length = 0;
  private capacity = 2;

  // Amortized O(1) — doubles capacity when full
  push(item: T): void {
    if (this.length === this.capacity) {
      this.resize(this.capacity * 2); // O(n) — but happens rarely
    }
    this.data[this.length] = item;
    this.length++;
  }

  private resize(newCapacity: number): void {
    const newData = new Array(newCapacity);
    for (let i = 0; i < this.length; i++) {
      newData[i] = this.data[i]; // O(n) copy
    }
    this.data = newData;
    this.capacity = newCapacity;
  }

  get size(): number {
    return this.length;
  }
}

// ═══════════════════════════════════════════════════════════
// 6. SLIDING WINDOW — O(n)
// ═══════════════════════════════════════════════════════════

/**
 * PATTERN: Process a "window" of elements that slides across the array.
 * Converts O(n×k) brute force → O(n).
 *
 * Real-world: Rate limiting, rolling averages, analytics dashboards.
 */

// Maximum sum of K consecutive elements
// Brute force: O(n*k) — recalculate sum for each window
// Sliding window: O(n) — add new element, remove old
function maxSumSubarray(arr: number[], k: number): number {
  if (arr.length < k) return -1;

  // Calculate first window
  let windowSum = 0;
  for (let i = 0; i < k; i++) {
    windowSum += arr[i];
  }

  let maxSum = windowSum;

  // Slide the window
  for (let i = k; i < arr.length; i++) {
    windowSum += arr[i] - arr[i - k]; // Add new, remove old → O(1)
    maxSum = Math.max(maxSum, windowSum);
  }

  return maxSum;
}

/**
 * INTERVIEW CLASSIC: Longest substring without repeating characters
 * Used at Google, Meta, Amazon, Bloomberg
 *
 * Time: O(n), Space: O(min(n, alphabet_size))
 */
function lengthOfLongestSubstring(s: string): number {
  const charIndex = new Map<string, number>();
  let maxLength = 0;
  let left = 0;

  for (let right = 0; right < s.length; right++) {
    const char = s[right];
    if (charIndex.has(char) && charIndex.get(char)! >= left) {
      left = charIndex.get(char)! + 1; // Shrink window
    }
    charIndex.set(char, right);
    maxLength = Math.max(maxLength, right - left + 1);
  }

  return maxLength;
}

// ═══════════════════════════════════════════════════════════
// 7. TWO POINTERS — O(n)
// ═══════════════════════════════════════════════════════════

/**
 * PATTERN: Two pointers moving towards each other or in same direction.
 * Typically on sorted arrays.
 */

// Is palindrome → O(n) time, O(1) space
function isPalindrome(s: string): boolean {
  let left = 0;
  let right = s.length - 1;

  while (left < right) {
    if (s[left] !== s[right]) return false;
    left++;
    right--;
  }
  return true;
}

// Container with most water (classic) → O(n) time, O(1) space
function maxArea(heights: number[]): number {
  let left = 0;
  let right = heights.length - 1;
  let maxWater = 0;

  while (left < right) {
    const width = right - left;
    const height = Math.min(heights[left], heights[right]);
    maxWater = Math.max(maxWater, width * height);

    if (heights[left] < heights[right]) {
      left++;
    } else {
      right--;
    }
  }

  return maxWater;
}

// ═══════════════════════════════════════════════════════════
// 8. RECURSION & DYNAMIC PROGRAMMING
// ═══════════════════════════════════════════════════════════

/**
 * Fibonacci — classic complexity analysis
 */

// ❌ Naive recursion: O(2ⁿ) time, O(n) space (call stack)
function fibNaive(n: number): number {
  if (n <= 1) return n;
  return fibNaive(n - 1) + fibNaive(n - 2);
}

// ✅ Memoization (top-down DP): O(n) time, O(n) space
function fibMemo(n: number, memo: Map<number, number> = new Map()): number {
  if (n <= 1) return n;
  if (memo.has(n)) return memo.get(n)!;
  const result = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
  memo.set(n, result);
  return result;
}

// ✅ Tabulation (bottom-up DP): O(n) time, O(1) space
function fibOptimal(n: number): number {
  if (n <= 1) return n;
  let prev = 0, curr = 1;
  for (let i = 2; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}

/**
 * INTERVIEW CLASSIC: Climbing Stairs
 * How many distinct ways to reach step n if you can take 1 or 2 steps?
 *
 * This is literally Fibonacci! O(n) time, O(1) space.
 */
function climbStairs(n: number): number {
  if (n <= 2) return n;
  let prev = 1, curr = 2;
  for (let i = 3; i <= n; i++) {
    [prev, curr] = [curr, prev + curr];
  }
  return curr;
}

// ═══════════════════════════════════════════════════════════
// 9. COMMON INTERVIEW PROBLEMS WITH ANALYSIS
// ═══════════════════════════════════════════════════════════

/**
 * GROUP ANAGRAMS (asked at Google, Amazon, Bloomberg)
 * 
 * Time:  O(n * k log k) where n = words, k = max word length
 * Space: O(n * k)
 */
function groupAnagrams(strs: string[]): string[][] {
  const map = new Map<string, string[]>();

  for (const str of strs) {                    // O(n)
    const sorted = str.split('').sort().join(''); // O(k log k)
    if (!map.has(sorted)) map.set(sorted, []);
    map.get(sorted)!.push(str);
  }

  return Array.from(map.values());
}

/**
 * VALID PARENTHESES (asked everywhere)
 *
 * Time:  O(n) — single pass
 * Space: O(n) — stack in worst case
 */
function isValid(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', '}': '{', ']': '[' };

  for (const char of s) {
    if ('({['.includes(char)) {
      stack.push(char);
    } else {
      if (stack.pop() !== pairs[char]) return false;
    }
  }

  return stack.length === 0;
}

/**
 * MERGE INTERVALS (asked at Google, Meta, Revolut)
 *
 * Time:  O(n log n) — dominated by sort
 * Space: O(n) — result array
 */
function mergeIntervals(intervals: number[][]): number[][] {
  if (intervals.length <= 1) return intervals;

  intervals.sort((a, b) => a[0] - b[0]); // O(n log n)
  const merged: number[][] = [intervals[0]];

  for (let i = 1; i < intervals.length; i++) { // O(n)
    const last = merged[merged.length - 1];
    if (intervals[i][0] <= last[1]) {
      last[1] = Math.max(last[1], intervals[i][1]);
    } else {
      merged.push(intervals[i]);
    }
  }

  return merged;
}

/**
 * FLATTEN DEEPLY NESTED OBJECT (frontend-specific, asked at Stripe, Airbnb)
 *
 * Time:  O(n) where n = total number of key-value pairs
 * Space: O(n) for the result + O(d) call stack where d = max depth
 */
function flattenObject(
  obj: Record<string, any>,
  prefix = '',
  result: Record<string, any> = {}
): Record<string, any> {
  for (const key in obj) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      flattenObject(obj[key], fullKey, result); // Recurse
    } else {
      result[fullKey] = obj[key];
    }
  }
  return result;
}
// flattenObject({ a: { b: { c: 1 } }, d: 2 })
// → { 'a.b.c': 1, 'd': 2 }

// ═══════════════════════════════════════════════════════════
// 10. COMPLEXITY OF COMMON JS OPERATIONS
// ═══════════════════════════════════════════════════════════

/**
 * ┌─────────────────────────┬──────────┬──────────┐
 * │ Operation               │ Time     │ Space    │
 * ├─────────────────────────┼──────────┼──────────┤
 * │ Array.push / .pop       │ O(1)*    │ O(1)     │
 * │ Array.shift / .unshift  │ O(n)     │ O(1)     │
 * │ Array.splice            │ O(n)     │ O(n)     │
 * │ Array.indexOf           │ O(n)     │ O(1)     │
 * │ Array.includes          │ O(n)     │ O(1)     │
 * │ Array.sort              │ O(n lg n)│ O(lg n)  │
 * │ Array.map / .filter     │ O(n)     │ O(n)     │
 * │ Array.reduce            │ O(n)     │ O(1)**   │
 * │ Array.find              │ O(n)     │ O(1)     │
 * │ Array.flat(depth)       │ O(n)     │ O(n)     │
 * ├─────────────────────────┼──────────┼──────────┤
 * │ Set.add / .has / .delete│ O(1)     │ O(1)     │
 * │ Map.set / .get / .delete│ O(1)     │ O(1)     │
 * │ Object.keys             │ O(n)     │ O(n)     │
 * │ Object.values           │ O(n)     │ O(n)     │
 * │ 'key' in object         │ O(1)     │ O(1)     │
 * ├─────────────────────────┼──────────┼──────────┤
 * │ String.includes         │ O(n*m)   │ O(1)     │
 * │ String.split            │ O(n)     │ O(n)     │
 * │ String.replace (regex)  │ O(n)     │ O(n)     │
 * │ String concatenation +  │ O(n)     │ O(n)     │
 * ├─────────────────────────┼──────────┼──────────┤
 * │ JSON.parse              │ O(n)     │ O(n)     │
 * │ JSON.stringify           │ O(n)     │ O(n)     │
 * │ structuredClone         │ O(n)     │ O(n)     │
 * └─────────────────────────┴──────────┴──────────┘
 *
 * * = amortized   ** = depends on callback
 *
 * INTERVIEW TIP: When chaining array methods, each one is O(n).
 *   arr.filter().map().sort() = O(n) + O(n) + O(n log n) = O(n log n)
 *   But you're iterating 3 times. A single reduce can do it in 1 pass.
 */

// ═══════════════════════════════════════════════════════════
// 11. REACT-SPECIFIC COMPLEXITY
// ═══════════════════════════════════════════════════════════

/**
 * ┌──────────────────────────────┬──────────┬───────────────────────┐
 * │ React Operation              │ Time     │ Why                   │
 * ├──────────────────────────────┼──────────┼───────────────────────┤
 * │ Render (no changes)          │ O(n)     │ Runs component fn     │
 * │ Reconciliation (diffing)     │ O(n)     │ Heuristic tree diff   │
 * │ List diff without keys       │ O(n²)    │ Can't match items     │
 * │ List diff WITH keys          │ O(n)     │ Key-based matching    │
 * │ Context value change         │ O(c)     │ c = consumers count   │
 * │ useState batch update        │ O(1)*    │ Batched in React 18   │
 * │ useEffect cleanup + setup    │ O(1)*    │ Per component         │
 * │ Memo comparison (shallow)    │ O(p)     │ p = number of props   │
 * └──────────────────────────────┴──────────┴───────────────────────┘
 *
 * KEY INSIGHT for interviews:
 * "React's reconciliation is O(n) instead of O(n³) because of two
 *  heuristics: (1) different element types produce different trees,
 *  (2) keys identify which children are stable across renders."
 */

export {
  twoSum,
  maxSumSubarray,
  lengthOfLongestSubstring,
  isPalindrome,
  maxArea,
  fibOptimal,
  climbStairs,
  groupAnagrams,
  isValid,
  mergeIntervals,
  flattenObject,
  hasDuplicatesOptimal,
  BrowserHistory,
  DynamicArray,
};
