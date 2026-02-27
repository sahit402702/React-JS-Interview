/**
 * ============================================================
 *  17B — Data Structures for Frontend Interviews
 * ============================================================
 *
 * These are the data structures asked most frequently at
 * top UK companies: Google, Meta, Amazon, Bloomberg,
 * Revolut, Monzo, Deliveroo, Wise, Citadel, Sky.
 */

// ═══════════════════════════════════════════════════════════
// 1. HASH MAP / HASH SET
// ═══════════════════════════════════════════════════════════

/**
 * The #1 most useful data structure in interviews.
 * "Can I use a hash map to avoid the inner loop?" → O(n²) → O(n)
 */

// FREQUENCY COUNTER pattern — used in 30%+ of interview problems
function topKFrequent(words: string[], k: number): string[] {
  // Step 1: Count frequencies → O(n)
  const freq = new Map<string, number>();
  for (const word of words) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  // Step 2: Sort by frequency → O(m log m) where m = unique words
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, k)
    .map(([word]) => word);
}

// REAL INTERVIEW: Find first non-repeating character
// Time: O(n), Space: O(1) — at most 26 chars in alphabet
function firstUniqChar(s: string): number {
  const count = new Map<string, number>();
  for (const c of s) count.set(c, (count.get(c) || 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (count.get(s[i]) === 1) return i;
  }
  return -1;
}

// ═══════════════════════════════════════════════════════════
// 2. STACK
// ═══════════════════════════════════════════════════════════

/**
 * LIFO — Last In, First Out
 * JavaScript array IS a stack (push/pop are O(1) amortized).
 *
 * Frontend uses: undo/redo, bracket matching, call stack,
 * expression evaluation, React reconciliation.
 */

// REAL INTERVIEW (Bloomberg): Simplify file path
// Time: O(n), Space: O(n)
function simplifyPath(path: string): string {
  const parts = path.split('/');
  const stack: string[] = [];

  for (const part of parts) {
    if (part === '' || part === '.') continue;
    if (part === '..') {
      stack.pop();
    } else {
      stack.push(part);
    }
  }

  return '/' + stack.join('/');
}

// REAL INTERVIEW (Amazon): Min Stack — O(1) getMin
class MinStack {
  private stack: number[] = [];
  private minStack: number[] = [];

  push(val: number): void {
    this.stack.push(val);
    const currentMin = this.minStack.length === 0
      ? val
      : Math.min(val, this.minStack[this.minStack.length - 1]);
    this.minStack.push(currentMin);
  }

  pop(): void {
    this.stack.pop();
    this.minStack.pop();
  }

  top(): number {
    return this.stack[this.stack.length - 1];
  }

  getMin(): number {     // O(1) — this is the key insight
    return this.minStack[this.minStack.length - 1];
  }
}

// ═══════════════════════════════════════════════════════════
// 3. QUEUE
// ═══════════════════════════════════════════════════════════

/**
 * FIFO — First In, First Out
 * ⚠️ Array.shift() is O(n)! For performance-critical queues,
 * use a linked list or circular buffer.
 *
 * Frontend uses: event queues, task scheduling, BFS,
 * message queues, rate limiting.
 */

// Efficient queue with O(1) amortized enqueue/dequeue
class Queue<T> {
  private items: Record<number, T> = {};
  private head = 0;
  private tail = 0;

  enqueue(item: T): void {
    this.items[this.tail] = item;
    this.tail++;
  }

  dequeue(): T | undefined {
    if (this.isEmpty()) return undefined;
    const item = this.items[this.head];
    delete this.items[this.head];
    this.head++;
    return item;
  }

  peek(): T | undefined {
    return this.items[this.head];
  }

  isEmpty(): boolean {
    return this.head === this.tail;
  }

  get size(): number {
    return this.tail - this.head;
  }
}

// REAL INTERVIEW: Recent counter (rate limiter)
// Time: O(1) amortized per call
class RecentCounter {
  private queue: number[] = [];

  ping(t: number): number {
    this.queue.push(t);
    while (this.queue[0] < t - 3000) {
      this.queue.shift(); // Each element shifted at most once → amortized O(1)
    }
    return this.queue.length;
  }
}

// ═══════════════════════════════════════════════════════════
// 4. LINKED LIST
// ═══════════════════════════════════════════════════════════

/**
 * Linked lists appear in interviews more than in frontend code.
 * But understanding them helps with:
 * - React Fiber (linked list of fibers)
 * - Undo/redo chains
 * - LRU cache implementation
 */

class ListNode<T> {
  val: T;
  next: ListNode<T> | null = null;

  constructor(val: T) {
    this.val = val;
  }
}

// REAL INTERVIEW (Meta): Reverse a linked list
// Time: O(n), Space: O(1)
function reverseList<T>(head: ListNode<T> | null): ListNode<T> | null {
  let prev: ListNode<T> | null = null;
  let current = head;

  while (current !== null) {
    const next = current.next;
    current.next = prev;
    prev = current;
    current = next;
  }

  return prev;
}

// REAL INTERVIEW: Detect cycle in linked list (Floyd's algorithm)
// Time: O(n), Space: O(1)
function hasCycle<T>(head: ListNode<T> | null): boolean {
  let slow = head;
  let fast = head;

  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }

  return false;
}

// ═══════════════════════════════════════════════════════════
// 5. TREE / TRIE
// ═══════════════════════════════════════════════════════════

/**
 * Trees are THE data structure for:
 * - DOM (Document Object Model)
 * - React component tree / Fiber tree
 * - File systems
 * - Autocomplete (Trie)
 */

class TreeNode<T> {
  val: T;
  left: TreeNode<T> | null = null;
  right: TreeNode<T> | null = null;

  constructor(val: T) {
    this.val = val;
  }
}

// BFS (level order) — uses Queue → O(n) time, O(w) space (w = max width)
function levelOrder<T>(root: TreeNode<T> | null): T[][] {
  if (!root) return [];
  const result: T[][] = [];
  const queue: TreeNode<T>[] = [root];

  while (queue.length > 0) {
    const levelSize = queue.length;
    const level: T[] = [];

    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift()!;
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }

    result.push(level);
  }

  return result;
}

// DFS — Inorder traversal → O(n) time, O(h) space (h = height)
function inorderTraversal<T>(root: TreeNode<T> | null): T[] {
  const result: T[] = [];

  function dfs(node: TreeNode<T> | null): void {
    if (!node) return;
    dfs(node.left);
    result.push(node.val);
    dfs(node.right);
  }

  dfs(root);
  return result;
}

/**
 * TRIE — Prefix Tree (used for autocomplete!)
 * 
 * Operations:
 *   insert:  O(m) where m = word length
 *   search:  O(m)
 *   prefix:  O(m)
 * Space: O(n * m) where n = number of words
 */
class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEndOfWord = false;
}

class Trie {
  private root = new TrieNode();

  insert(word: string): void {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char)!;
    }
    node.isEndOfWord = true;
  }

  search(word: string): boolean {
    const node = this.findNode(word);
    return node !== null && node.isEndOfWord;
  }

  startsWith(prefix: string): boolean {
    return this.findNode(prefix) !== null;
  }

  // Get all words with a given prefix (for autocomplete!)
  autocomplete(prefix: string): string[] {
    const node = this.findNode(prefix);
    if (!node) return [];

    const results: string[] = [];
    this.collectWords(node, prefix, results);
    return results;
  }

  private findNode(prefix: string): TrieNode | null {
    let node = this.root;
    for (const char of prefix) {
      if (!node.children.has(char)) return null;
      node = node.children.get(char)!;
    }
    return node;
  }

  private collectWords(node: TrieNode, prefix: string, results: string[]): void {
    if (node.isEndOfWord) results.push(prefix);
    for (const [char, child] of node.children) {
      this.collectWords(child, prefix + char, results);
    }
  }
}

// ═══════════════════════════════════════════════════════════
// 6. GRAPH (BFS/DFS)
// ═══════════════════════════════════════════════════════════

/**
 * Frontend graphs: dependency graphs, route graphs,
 * component trees, social networks, recommendation systems.
 */

// BFS shortest path in unweighted graph → O(V + E)
function shortestPath(
  graph: Map<string, string[]>,
  start: string,
  end: string
): string[] | null {
  const queue: Array<{ node: string; path: string[] }> = [
    { node: start, path: [start] },
  ];
  const visited = new Set<string>([start]);

  while (queue.length > 0) {
    const { node, path } = queue.shift()!;

    if (node === end) return path;

    for (const neighbor of graph.get(node) || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push({ node: neighbor, path: [...path, neighbor] });
      }
    }
  }

  return null;
}

// REAL INTERVIEW: Detect circular dependencies (package managers, imports)
// Time: O(V + E)
function hasCircularDependency(
  dependencies: Map<string, string[]>
): boolean {
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(node: string): boolean {
    if (inStack.has(node)) return true;  // Cycle!
    if (visited.has(node)) return false;

    visited.add(node);
    inStack.add(node);

    for (const dep of dependencies.get(node) || []) {
      if (dfs(dep)) return true;
    }

    inStack.delete(node);
    return false;
  }

  for (const node of dependencies.keys()) {
    if (dfs(node)) return true;
  }

  return false;
}

// ═══════════════════════════════════════════════════════════
// 7. HEAP / PRIORITY QUEUE
// ═══════════════════════════════════════════════════════════

/**
 * Min-heap: always gives you the smallest element in O(1).
 * Insert: O(log n), Extract min: O(log n).
 *
 * Use for: Top-K problems, scheduling, merge K sorted lists.
 */

class MinHeap {
  private heap: number[] = [];

  get size(): number {
    return this.heap.length;
  }

  peek(): number | undefined {
    return this.heap[0];
  }

  insert(val: number): void {
    this.heap.push(val);
    this.bubbleUp(this.heap.length - 1);
  }

  extractMin(): number | undefined {
    if (this.heap.length === 0) return undefined;
    const min = this.heap[0];
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return min;
  }

  private bubbleUp(idx: number): void {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[parent] <= this.heap[idx]) break;
      [this.heap[parent], this.heap[idx]] = [this.heap[idx], this.heap[parent]];
      idx = parent;
    }
  }

  private sinkDown(idx: number): void {
    const length = this.heap.length;
    while (true) {
      let smallest = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < length && this.heap[left] < this.heap[smallest]) smallest = left;
      if (right < length && this.heap[right] < this.heap[smallest]) smallest = right;

      if (smallest === idx) break;
      [this.heap[smallest], this.heap[idx]] = [this.heap[idx], this.heap[smallest]];
      idx = smallest;
    }
  }
}

export {
  topKFrequent,
  firstUniqChar,
  simplifyPath,
  MinStack,
  Queue,
  RecentCounter,
  ListNode,
  reverseList,
  hasCycle,
  TreeNode,
  levelOrder,
  inorderTraversal,
  Trie,
  shortestPath,
  hasCircularDependency,
  MinHeap,
};
