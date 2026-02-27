/**
 * ============================================================
 *  ARRAY METHODS — Complete Deep Dive
 * ============================================================
 *
 * Every array method you'll be asked about at Google, Meta,
 * Amazon, Bloomberg, Revolut, Monzo, Wise, Deliveroo.
 *
 * Organised by category with:
 *   - Syntax & behavior
 *   - Mutation vs non-mutation
 *   - Return value
 *   - Time complexity
 *   - Common interview gotchas
 */

// ═══════════════════════════════════════════════════════════
// 1. ITERATING — forEach, for...of, for...in
// ═══════════════════════════════════════════════════════════

const fruits = ['apple', 'banana', 'cherry'];

// forEach — no return value, can't break early, skips empty slots
fruits.forEach((fruit, index, arr) => {
  console.log(`${index}: ${fruit}`);
});

// ⚠️ GOTCHA: forEach returns undefined — can't chain
// ⚠️ GOTCHA: forEach can't be stopped with break/return
// ⚠️ GOTCHA: forEach skips empty slots in sparse arrays
const sparse = [1, , 3]; // sparse[1] is empty
sparse.forEach((v) => console.log(v)); // 1, 3 — skips empty

// for...of — can break, works with any iterable
for (const fruit of fruits) {
  if (fruit === 'banana') break; // ← can break!
  console.log(fruit);
}

// for...in — iterates keys (indices for arrays). DON'T use on arrays!
// ❌ for...in iterates inherited properties too

// ═══════════════════════════════════════════════════════════
// 2. TRANSFORMING — map, flatMap, flat
// ═══════════════════════════════════════════════════════════

const numbers = [1, 2, 3, 4, 5];

// map — transform each element, returns NEW array
// Time: O(n), Does NOT mutate
const doubled = numbers.map((n) => n * 2);
// [2, 4, 6, 8, 10]

// ⚠️ GOTCHA: map always returns same-length array
// ⚠️ GOTCHA: Don't use map for side effects — use forEach

// flatMap — map + flat(1) in one pass
// Time: O(n), Does NOT mutate
const sentences = ['hello world', 'foo bar'];
const words = sentences.flatMap((s) => s.split(' '));
// ['hello', 'world', 'foo', 'bar']

// Practical: filter + transform in one pass
const users = [
  { name: 'Alice', orders: [1, 2] },
  { name: 'Bob', orders: [] },
  { name: 'Charlie', orders: [3] },
];
const allOrders = users.flatMap((u) => u.orders);
// [1, 2, 3]

// flat — flatten nested arrays
// Time: O(n), Does NOT mutate
const nested = [1, [2, [3, [4]]]];
console.log(nested.flat());         // [1, 2, [3, [4]]]   depth=1
console.log(nested.flat(2));        // [1, 2, 3, [4]]     depth=2
console.log(nested.flat(Infinity)); // [1, 2, 3, 4]       depth=∞

// ═══════════════════════════════════════════════════════════
// 3. FILTERING — filter, find, findIndex, includes, indexOf
// ═══════════════════════════════════════════════════════════

// filter — returns NEW array with matching elements
// Time: O(n), Does NOT mutate
const evens = numbers.filter((n) => n % 2 === 0);
// [2, 4]

// find — returns FIRST matching element (or undefined)
// Time: O(n) worst case, stops at first match
const firstEven = numbers.find((n) => n % 2 === 0);
// 2

// findIndex — returns INDEX of first match (or -1)
// Time: O(n) worst case
const firstEvenIndex = numbers.findIndex((n) => n % 2 === 0);
// 1

// findLast / findLastIndex (ES2023) — search from end
const lastEven = numbers.findLast((n) => n % 2 === 0);
// 4
const lastEvenIndex = numbers.findLastIndex((n) => n % 2 === 0);
// 3

// includes — boolean check (uses SameValueZero)
// Time: O(n)
console.log([1, 2, 3].includes(2));       // true
console.log([1, 2, NaN].includes(NaN));   // true ← unlike indexOf!

// indexOf — returns index or -1 (uses ===)
// Time: O(n)
console.log([1, 2, 3].indexOf(2));        // 1
console.log([1, 2, NaN].indexOf(NaN));    // -1 ← GOTCHA! NaN !== NaN

// ═══════════════════════════════════════════════════════════
// 4. TESTING — some, every
// ═══════════════════════════════════════════════════════════

// some — returns true if ANY element passes test
// Time: O(n) worst case, short-circuits on first true
const hasEven = numbers.some((n) => n % 2 === 0);
// true

// every — returns true if ALL elements pass test
// Time: O(n) worst case, short-circuits on first false
const allPositive = numbers.every((n) => n > 0);
// true

// ⚠️ GOTCHA: On empty arrays
console.log([].some(() => true));   // false (no elements to test)
console.log([].every(() => false)); // true  (vacuous truth!)

// ═══════════════════════════════════════════════════════════
// 5. REDUCING — reduce, reduceRight
// ═══════════════════════════════════════════════════════════

// reduce — accumulate array into single value
// Time: O(n), Does NOT mutate
const sum = numbers.reduce((acc, n) => acc + n, 0);
// 15

// ⚠️ GOTCHA: Without initialValue, first element is used as initial acc
// ⚠️ GOTCHA: reduce on empty array without initialValue throws TypeError

// Practical: Group by
interface Product {
  name: string;
  category: string;
  price: number;
}

const products: Product[] = [
  { name: 'Shirt', category: 'clothing', price: 25 },
  { name: 'Pants', category: 'clothing', price: 40 },
  { name: 'Phone', category: 'electronics', price: 800 },
  { name: 'Laptop', category: 'electronics', price: 1200 },
];

const grouped = products.reduce<Record<string, Product[]>>((acc, product) => {
  const key = product.category;
  if (!acc[key]) acc[key] = [];
  acc[key].push(product);
  return acc;
}, {});
// { clothing: [...], electronics: [...] }

// ES2024: Object.groupBy (modern alternative)
// const grouped2 = Object.groupBy(products, (p) => p.category);

// Practical: Frequency counter
const chars = 'abracadabra'.split('');
const freq = chars.reduce<Record<string, number>>((acc, char) => {
  acc[char] = (acc[char] || 0) + 1;
  return acc;
}, {});
// { a: 5, b: 2, r: 2, c: 1, d: 1 }

// Practical: Pipe functions with reduce
const pipe = <T>(...fns: Array<(arg: T) => T>) =>
  (input: T): T => fns.reduce((acc, fn) => fn(acc), input);

const process = pipe(
  (s: string) => s.trim(),
  (s: string) => s.toLowerCase(),
  (s: string) => s.replace(/\s+/g, '-')
);
console.log(process('  Hello World  ')); // 'hello-world'

// ═══════════════════════════════════════════════════════════
// 6. SORTING — sort, toSorted
// ═══════════════════════════════════════════════════════════

// sort — MUTATES the original array! Returns reference to same array.
// Time: O(n log n)
const nums = [3, 1, 4, 1, 5, 9];

// ⚠️ BIGGEST GOTCHA: Default sort converts to strings!
console.log([10, 9, 2, 21].sort());         // [10, 2, 21, 9] ← WRONG!
console.log([10, 9, 2, 21].sort((a, b) => a - b)); // [2, 9, 10, 21] ← correct

// Sort objects
const sortedProducts = [...products].sort((a, b) => a.price - b.price);

// Sort strings (locale-aware)
const names = ['Zürich', 'Aachen', 'London'];
names.sort((a, b) => a.localeCompare(b));

// toSorted (ES2023) — returns NEW sorted array, does NOT mutate
const sorted = nums.toSorted((a, b) => a - b);
// nums is unchanged! sorted is new array

// ═══════════════════════════════════════════════════════════
// 7. ADDING & REMOVING — push, pop, shift, unshift, splice, toSpliced
// ═══════════════════════════════════════════════════════════

const arr: number[] = [1, 2, 3, 4, 5];

// push — add to END, returns new length. Time: O(1) amortized
arr.push(6);        // [1, 2, 3, 4, 5, 6], returns 6

// pop — remove from END, returns removed. Time: O(1)
arr.pop();          // [1, 2, 3, 4, 5], returns 6

// unshift — add to START, returns new length. Time: O(n)!
arr.unshift(0);     // [0, 1, 2, 3, 4, 5], returns 6

// shift — remove from START, returns removed. Time: O(n)!
arr.shift();        // [1, 2, 3, 4, 5], returns 0

// splice — add/remove at ANY position. MUTATES. Time: O(n)
const removed = arr.splice(2, 1, 99);
// arr = [1, 2, 99, 4, 5], removed = [3]

// toSpliced (ES2023) — like splice but returns NEW array
const newArr = arr.toSpliced(2, 1, 3);
// arr unchanged, newArr = [1, 2, 3, 4, 5]

// ═══════════════════════════════════════════════════════════
// 8. SLICING & CONCATENATING — slice, concat, with
// ═══════════════════════════════════════════════════════════

const source = [1, 2, 3, 4, 5];

// slice — extract portion, returns NEW array. Does NOT mutate.
// Time: O(k) where k = number of elements copied
const sliced = source.slice(1, 3);   // [2, 3]
const last2 = source.slice(-2);      // [4, 5]
const copy = source.slice();         // shallow copy

// concat — merge arrays, returns NEW array
const merged = [1, 2].concat([3, 4], [5]);  // [1, 2, 3, 4, 5]
// Modern: spread is preferred
const merged2 = [...[1, 2], ...[3, 4], 5];

// with (ES2023) — returns NEW array with one element replaced
const replaced = source.with(2, 99); // [1, 2, 99, 4, 5]
// source unchanged!

// ═══════════════════════════════════════════════════════════
// 9. CREATING — Array.from, Array.of, Array.isArray, fill
// ═══════════════════════════════════════════════════════════

// Array.from — create array from iterable or array-like
const fromString = Array.from('hello');    // ['h', 'e', 'l', 'l', 'o']
const fromSet = Array.from(new Set([1, 2, 2, 3])); // [1, 2, 3]
const range = Array.from({ length: 5 }, (_, i) => i + 1); // [1, 2, 3, 4, 5]

// Array.of — create array from arguments (unlike Array constructor)
const arr2 = Array.of(3);        // [3]     ← not [undefined, undefined, undefined]!
const arr3 = new Array(3);       // [empty × 3]

// Array.isArray — reliable type check
console.log(Array.isArray([]));          // true
console.log(Array.isArray('string'));    // false
console.log(typeof []);                 // 'object' ← not helpful!

// fill — fill array with value. MUTATES.
const filled = new Array(5).fill(0);           // [0, 0, 0, 0, 0]
const partFill = [1, 2, 3, 4, 5].fill(0, 1, 3); // [1, 0, 0, 4, 5]

// ⚠️ GOTCHA: fill with objects shares reference!
const grid = new Array(3).fill([]);  // ❌ Same array reference!
grid[0].push(1);
console.log(grid); // [[1], [1], [1]] ← all modified!

// ✅ Correct way:
const grid2 = Array.from({ length: 3 }, () => []); // different arrays

// ═══════════════════════════════════════════════════════════
// 10. ACCESSING — at, keys, values, entries
// ═══════════════════════════════════════════════════════════

const items = ['a', 'b', 'c', 'd'];

// at — access by index, supports negative indices
console.log(items.at(0));    // 'a'
console.log(items.at(-1));   // 'd' ← last element!
console.log(items.at(-2));   // 'c'

// keys, values, entries — return iterators
for (const [index, value] of items.entries()) {
  console.log(`${index}: ${value}`);
}

// ═══════════════════════════════════════════════════════════
// 11. STRING ↔ ARRAY — join, split, toString
// ═══════════════════════════════════════════════════════════

// join — array to string
console.log(['a', 'b', 'c'].join('-'));  // 'a-b-c'
console.log(['a', 'b', 'c'].join(''));   // 'abc'

// split — string to array (on String prototype)
console.log('a-b-c'.split('-'));         // ['a', 'b', 'c']

// ═══════════════════════════════════════════════════════════
// 12. IMMUTABLE PATTERNS FOR REACT STATE
// ═══════════════════════════════════════════════════════════

/**
 * React requires immutable state updates.
 * Here's the cheat sheet for every operation.
 */

interface TodoItem {
  id: number;
  text: string;
  done: boolean;
}

const todos: TodoItem[] = [
  { id: 1, text: 'Learn React', done: false },
  { id: 2, text: 'Build app', done: false },
  { id: 3, text: 'Deploy', done: true },
];

// ADD to end
const added = [...todos, { id: 4, text: 'Test', done: false }];

// ADD to start
const prepended = [{ id: 0, text: 'Plan', done: true }, ...todos];

// REMOVE by id
const removed2 = todos.filter((t) => t.id !== 2);

// UPDATE by id
const updated = todos.map((t) =>
  t.id === 2 ? { ...t, done: true } : t
);

// INSERT at index
const insertAt2 = (arr: TodoItem[], index: number, item: TodoItem) => [
  ...arr.slice(0, index),
  item,
  ...arr.slice(index),
];

// REORDER (move item from one index to another)
const reorder = (arr: TodoItem[], from: number, to: number) => {
  const result = [...arr];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
};

// REPLACE at index (ES2023)
// const replaced2 = todos.with(1, { id: 2, text: 'Updated', done: true });

// ═══════════════════════════════════════════════════════════
// 13. PERFORMANCE TIPS
// ═══════════════════════════════════════════════════════════

/**
 * | Method      | Time     | Mutates? | Returns      |
 * |-------------|----------|----------|--------------|
 * | push        | O(1)*    | ✅ Yes   | new length   |
 * | pop         | O(1)     | ✅ Yes   | removed item |
 * | unshift     | O(n)     | ✅ Yes   | new length   |
 * | shift       | O(n)     | ✅ Yes   | removed item |
 * | splice      | O(n)     | ✅ Yes   | removed items|
 * | sort        | O(n log n)| ✅ Yes  | same array   |
 * | reverse     | O(n)     | ✅ Yes   | same array   |
 * | fill        | O(n)     | ✅ Yes   | same array   |
 * |-------------|----------|----------|--------------|
 * | map         | O(n)     | ❌ No    | new array    |
 * | filter      | O(n)     | ❌ No    | new array    |
 * | reduce      | O(n)     | ❌ No    | single value |
 * | find        | O(n)     | ❌ No    | element      |
 * | findIndex   | O(n)     | ❌ No    | index        |
 * | some        | O(n)     | ❌ No    | boolean      |
 * | every       | O(n)     | ❌ No    | boolean      |
 * | includes    | O(n)     | ❌ No    | boolean      |
 * | indexOf     | O(n)     | ❌ No    | index        |
 * | slice       | O(k)     | ❌ No    | new array    |
 * | concat      | O(n+m)   | ❌ No    | new array    |
 * | flat        | O(n)     | ❌ No    | new array    |
 * | flatMap     | O(n)     | ❌ No    | new array    |
 * | toSorted    | O(n log n)| ❌ No   | new array    |
 * | toReversed  | O(n)     | ❌ No    | new array    |
 * | toSpliced   | O(n)     | ❌ No    | new array    |
 * | with        | O(n)     | ❌ No    | new array    |
 *
 * * amortized — occasional O(n) when internal array resizes
 *
 * ⚡ TIP: Avoid chaining .filter().map() on large arrays —
 *         use a single .reduce() or .flatMap() instead.
 */

// Chaining anti-pattern vs optimized:
const bigArray = Array.from({ length: 100000 }, (_, i) => i);

// ❌ Two passes: filter then map
const slow = bigArray
  .filter((n) => n % 2 === 0)
  .map((n) => n * 2);

// ✅ Single pass with reduce
const fast = bigArray.reduce<number[]>((acc, n) => {
  if (n % 2 === 0) acc.push(n * 2);
  return acc;
}, []);

// ✅ Single pass with flatMap
const fast2 = bigArray.flatMap((n) => (n % 2 === 0 ? [n * 2] : []));

export {
  grouped,
  freq,
  process,
  added,
  prepended,
  removed2,
  updated,
  insertAt2,
  reorder,
};
