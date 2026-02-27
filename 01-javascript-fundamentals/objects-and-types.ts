/**
 * ============================================================
 *  OBJECTS, TYPES, COERCION & STRINGS — Deep Dive
 * ============================================================
 *
 * Covers the "tricky" JavaScript topics that interviewers love
 * to ask about. These come up in 80%+ of phone screens.
 */

// ═══════════════════════════════════════════════════════════
// 1. TYPES & typeof
// ═══════════════════════════════════════════════════════════

/**
 * JavaScript has 8 data types:
 *
 * PRIMITIVES (7):
 *   string, number, boolean, undefined, null,
 *   symbol (ES6), bigint (ES2020)
 *
 * NON-PRIMITIVE (1):
 *   object (includes arrays, functions, dates, etc.)
 */

// typeof results — MEMORIZE THESE
console.log(typeof 'hello');      // 'string'
console.log(typeof 42);           // 'number'
console.log(typeof true);         // 'boolean'
console.log(typeof undefined);    // 'undefined'
console.log(typeof Symbol());     // 'symbol'
console.log(typeof 42n);          // 'bigint'
console.log(typeof {});           // 'object'
console.log(typeof []);           // 'object'     ← GOTCHA!
console.log(typeof null);         // 'object'     ← HISTORIC BUG!
console.log(typeof function(){}); // 'function'   ← special case
console.log(typeof NaN);          // 'number'     ← GOTCHA!

// Reliable type checking
function getType(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (value instanceof Date) return 'date';
  if (value instanceof RegExp) return 'regexp';
  if (value instanceof Map) return 'map';
  if (value instanceof Set) return 'set';
  return typeof value;
}

// ═══════════════════════════════════════════════════════════
// 2. EQUALITY & COERCION
// ═══════════════════════════════════════════════════════════

/**
 * == (loose equality) — performs type coercion
 * === (strict equality) — no coercion, types must match
 *
 * RULE: Always use === unless you have a specific reason for ==
 */

// == coercion gotchas (interview favorites)
console.log(0 == false);        // true  (false → 0)
console.log('' == false);       // true  ('' → 0, false → 0)
console.log(null == undefined); // true  (special rule!)
console.log(null == 0);         // false (null only == undefined)
console.log('' == 0);           // true  ('' → 0)
console.log('0' == false);      // true  ('0' → 0, false → 0)
console.log([] == false);       // true  ([] → '' → 0, false → 0)
console.log([] == ![]);         // true  (both coerce to 0) ← INSANE!

// === no coercion
console.log(0 === false);       // false
console.log('' === false);      // false
console.log(null === undefined);// false

// NaN — not equal to itself!
console.log(NaN === NaN);       // false ← GOTCHA!
console.log(Number.isNaN(NaN)); // true  ← correct way to check

// Object.is — like === but handles NaN and -0
console.log(Object.is(NaN, NaN));   // true
console.log(Object.is(0, -0));      // false
console.log(0 === -0);              // true

// ═══════════════════════════════════════════════════════════
// 3. TRUTHY & FALSY
// ═══════════════════════════════════════════════════════════

/**
 * FALSY values (only 8):
 *   false, 0, -0, 0n (BigInt zero), '', null, undefined, NaN
 *
 * EVERYTHING else is truthy, including:
 *   '0', 'false', [], {}, function(){}, new Date()
 */

// Common interview patterns
console.log(Boolean(''));         // false
console.log(Boolean('0'));        // true  ← not empty string!
console.log(Boolean([]));         // true  ← empty array is truthy!
console.log(Boolean({}));         // true  ← empty object is truthy!

// Double NOT (!!) for boolean conversion
const hasValue = !!'hello';       // true
const isEmpty = !!'';             // false

// Nullish coalescing (??) vs OR (||)
const count = 0;
console.log(count || 10);   // 10  ← treats 0 as falsy
console.log(count ?? 10);   // 0   ← only null/undefined

const text = '';
console.log(text || 'default');  // 'default' ← treats '' as falsy
console.log(text ?? 'default');  // ''         ← only null/undefined

// ═══════════════════════════════════════════════════════════
// 4. SCOPE & HOISTING
// ═══════════════════════════════════════════════════════════

/**
 * var   → function-scoped, hoisted (initialised as undefined)
 * let   → block-scoped, hoisted BUT in TDZ (Temporal Dead Zone)
 * const → block-scoped, hoisted BUT in TDZ, can't reassign
 *
 * TDZ = from start of block until the declaration is reached.
 * Accessing a let/const variable in TDZ throws ReferenceError.
 */

// Hoisting demonstration
function hoistingDemo() {
  console.log(a); // undefined (var is hoisted, initialised as undefined)
  // console.log(b); // ❌ ReferenceError: Cannot access 'b' before initialization
  // console.log(c); // ❌ ReferenceError: Cannot access 'c' before initialization

  var a = 1;
  let b = 2;
  const c = 3;
}

// Function hoisting — declarations are fully hoisted
console.log(greet('Alice')); // Works! 'Hello, Alice'
function greet(name: string) { return `Hello, ${name}`; }

// Function expressions are NOT hoisted
// console.log(greet2('Bob')); // ❌ ReferenceError
// const greet2 = (name: string) => `Hi, ${name}`;

// Block scoping
function scopeDemo() {
  if (true) {
    var x = 1;   // function-scoped — visible outside if block
    let y = 2;   // block-scoped — only visible inside if block
    const z = 3; // block-scoped
  }
  console.log(x); // 1
  // console.log(y); // ❌ ReferenceError
  // console.log(z); // ❌ ReferenceError
}

// ═══════════════════════════════════════════════════════════
// 5. OBJECT METHODS — Complete Reference
// ═══════════════════════════════════════════════════════════

const person = {
  name: 'Alice',
  age: 30,
  role: 'Developer',
  city: 'London',
};

// Object.keys — returns own enumerable string keys
const keys = Object.keys(person);     // ['name', 'age', 'role', 'city']

// Object.values — returns own enumerable values
const values = Object.values(person); // ['Alice', 30, 'Developer', 'London']

// Object.entries — returns [key, value] pairs
const entries = Object.entries(person);
// [['name', 'Alice'], ['age', 30], ['role', 'Developer'], ['city', 'London']]

// Object.fromEntries — reverse of entries (great for transforms!)
const doubled2 = Object.fromEntries(
  Object.entries({ a: 1, b: 2, c: 3 }).map(([key, val]) => [key, val * 2])
);
// { a: 2, b: 4, c: 6 }

// Filter object properties
const filtered = Object.fromEntries(
  Object.entries(person).filter(([key]) => key !== 'age')
);
// { name: 'Alice', role: 'Developer', city: 'London' }

// Object.assign — shallow merge (mutates target!)
const target: Record<string, any> = { a: 1 };
const source1 = { b: 2, c: 3 };
const source2 = { c: 4, d: 5 };
Object.assign(target, source1, source2);
// target = { a: 1, b: 2, c: 4, d: 5 } — later sources overwrite

// ✅ Better: spread operator (doesn't mutate)
const merged = { ...source1, ...source2 };

// Object.freeze — make immutable (shallow!)
const config = Object.freeze({ api: 'https://api.example.com', timeout: 5000 });
// config.timeout = 10000; // ❌ Silently fails (or throws in strict mode)

// Object.seal — can modify values but can't add/delete properties
const settings = Object.seal({ theme: 'dark', lang: 'en' });
settings.theme = 'light'; // ✅ OK
// settings.newProp = 'x'; // ❌ Can't add new properties
// delete settings.theme;  // ❌ Can't delete properties

// Object.defineProperty — fine-grained property control
const obj: Record<string, any> = {};
Object.defineProperty(obj, 'id', {
  value: 42,
  writable: false,     // can't change
  enumerable: false,   // won't appear in for...in / Object.keys
  configurable: false, // can't delete or reconfigure
});

// Checking properties
console.log('name' in person);                  // true (checks prototype chain too)
console.log(person.hasOwnProperty('name'));      // true (own properties only)
console.log(Object.hasOwn(person, 'name'));      // true (ES2022, preferred)

// ═══════════════════════════════════════════════════════════
// 6. STRING METHODS — Complete Reference
// ═══════════════════════════════════════════════════════════

const str = '  Hello, World!  ';

// Trimming
console.log(str.trim());        // 'Hello, World!'
console.log(str.trimStart());   // 'Hello, World!  '
console.log(str.trimEnd());     // '  Hello, World!'

// Searching
console.log(str.includes('World'));    // true
console.log(str.startsWith('  H'));    // true
console.log(str.endsWith('!  '));      // true
console.log(str.indexOf('World'));     // 9
console.log(str.lastIndexOf('l'));     // 13

// Extracting
console.log('Hello'.slice(1, 3));      // 'el'
console.log('Hello'.slice(-2));        // 'lo'
console.log('Hello'.substring(1, 3));  // 'el'
console.log('Hello'.charAt(0));        // 'H'
console.log('Hello'.at(-1));           // 'o'  (ES2022)

// Transforming
console.log('hello'.toUpperCase());    // 'HELLO'
console.log('HELLO'.toLowerCase());    // 'hello'

// Splitting & Joining
console.log('a,b,c'.split(','));       // ['a', 'b', 'c']
console.log('a,b,c'.split(',', 2));    // ['a', 'b'] — limit

// Replacing
console.log('hello world'.replace('world', 'JS'));      // 'hello JS'
console.log('aaa'.replace('a', 'b'));                    // 'baa' ← first only!
console.log('aaa'.replaceAll('a', 'b'));                 // 'bbb' ← all

// Regex replace
console.log('hello123world'.replace(/\d+/g, '-'));       // 'hello-world'

// Repeating & Padding
console.log('ha'.repeat(3));           // 'hahaha'
console.log('5'.padStart(3, '0'));     // '005'
console.log('5'.padEnd(3, '0'));       // '500'

// Template literals (covered in es6-features.ts)

// ⚠️ GOTCHA: Strings are immutable!
// Every string method returns a NEW string.

// Practical: Capitalise first letter
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Practical: Truncate with ellipsis
const truncate = (s: string, maxLen: number) =>
  s.length > maxLen ? s.slice(0, maxLen - 3) + '...' : s;

// Practical: Slug from title
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');

// ═══════════════════════════════════════════════════════════
// 7. ERROR HANDLING
// ═══════════════════════════════════════════════════════════

/**
 * try...catch...finally — structured error handling
 * throw — manually throw errors
 * Error types: Error, TypeError, RangeError, ReferenceError,
 *   SyntaxError, URIError, EvalError
 */

// Basic try/catch/finally
function safeParse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('Invalid JSON:', error.message);
    }
    return null;
  } finally {
    // Always runs — cleanup
    console.log('Parse attempt complete');
  }
}

// Custom Error class
class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public isOperational: boolean = true
  ) {
    super(message);
    this.name = 'AppError';
    // Fix prototype chain (needed for instanceof to work with Error subclasses)
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

class ValidationError extends AppError {
  constructor(
    message: string,
    public field: string
  ) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

// Usage:
function getUser(id: string) {
  if (!id) throw new ValidationError('ID is required', 'id');
  // if (!user) throw new NotFoundError('User', id);
}

// Error handling in async code
async function fetchData(url: string) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new AppError(
        `HTTP ${response.status}: ${response.statusText}`,
        'HTTP_ERROR',
        response.status
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof AppError && error.isOperational) {
      // Expected error — handle gracefully
      console.error(`[${error.code}] ${error.message}`);
    } else {
      // Unexpected error — log and rethrow
      console.error('Unexpected error:', error);
      throw error;
    }
  }
}

// ═══════════════════════════════════════════════════════════
// 8. JSON METHODS & structuredClone
// ═══════════════════════════════════════════════════════════

// JSON.stringify
const data = { name: 'Alice', age: 30, role: undefined };
console.log(JSON.stringify(data));
// '{"name":"Alice","age":30}' ← undefined is OMITTED!

// ⚠️ JSON.stringify gotchas:
// - undefined, functions, symbols → omitted in objects, null in arrays
// - NaN, Infinity → null
// - Date → string (toISOString)
// - Map, Set → {} (empty object!)
// - Circular references → throws TypeError

// JSON.stringify with replacer (filter/transform)
const filtered2 = JSON.stringify(data, ['name', 'age']);
// '{"name":"Alice","age":30}'

const transformed = JSON.stringify(data, (key, value) => {
  if (typeof value === 'string') return value.toUpperCase();
  return value;
});
// '{"name":"ALICE","age":30}'

// JSON.stringify with spacer (pretty print)
console.log(JSON.stringify(data, null, 2));

// JSON.parse with reviver
const jsonStr = '{"date":"2024-01-01T00:00:00.000Z","count":42}';
const parsed = JSON.parse(jsonStr, (key, value) => {
  if (key === 'date') return new Date(value);
  return value;
});
// parsed.date is a Date object, not a string

// structuredClone (modern deep clone — handles more types than JSON)
const original = {
  name: 'Alice',
  date: new Date(),
  set: new Set([1, 2, 3]),
  map: new Map([['a', 1]]),
  nested: { deep: { value: 42 } },
};

const cloned = structuredClone(original);
// ✅ Handles: Date, Map, Set, ArrayBuffer, nested objects
// ❌ Can't clone: Functions, DOM nodes, Error objects
// ❌ Can't handle: Symbols, non-enumerable properties

// ═══════════════════════════════════════════════════════════
// 9. SYMBOL & WELL-KNOWN SYMBOLS
// ═══════════════════════════════════════════════════════════

/**
 * Symbols are unique, immutable identifiers.
 * Primary use: property keys that won't collide.
 */

const id = Symbol('id');
const id2 = Symbol('id');
console.log(id === id2); // false — every Symbol is unique

// Hidden object properties
const user = {
  name: 'Alice',
  [id]: 42, // won't show in Object.keys or for...in
};
console.log(user[id]); // 42
console.log(Object.keys(user)); // ['name'] — symbol hidden

// Symbol.for — global symbol registry (shared symbols)
const globalSym = Symbol.for('app.id');
const sameSym = Symbol.for('app.id');
console.log(globalSym === sameSym); // true

// Well-known symbols — customize object behavior
class Range {
  constructor(public start: number, public end: number) {}

  // Make iterable with for...of
  [Symbol.iterator]() {
    let current = this.start;
    const end = this.end;
    return {
      next() {
        return current <= end
          ? { value: current++, done: false }
          : { value: undefined, done: true };
      },
    };
  }

  // Custom string representation
  [Symbol.toPrimitive](hint: string) {
    if (hint === 'string') return `Range(${this.start}..${this.end})`;
    if (hint === 'number') return this.end - this.start + 1;
    return true;
  }
}

const range = new Range(1, 5);
for (const n of range) {
  console.log(n); // 1, 2, 3, 4, 5
}
console.log(`${range}`); // 'Range(1..5)'
console.log(+range);     // 5

export {
  getType,
  hoistingDemo,
  safeParse,
  AppError,
  ValidationError,
  NotFoundError,
  capitalize,
  truncate,
  slugify,
  Range,
};
