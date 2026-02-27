# 💻 Coding Challenges

> Common React & JavaScript coding challenges asked in interviews.

## Challenge Categories

```
1. JavaScript Fundamentals
   - Implement Array methods
   - Implement Promise utilities
   - Implement debounce/throttle
   - Deep clone, flatten, etc.

2. React Components
   - Build a Todo app
   - Build an autocomplete
   - Build a modal system
   - Build a data table

3. Custom Hooks
   - useDebounce
   - useLocalStorage
   - usePrevious
   - useIntersectionObserver

4. System Design (Coding)
   - State machine
   - Event emitter
   - Pub/sub system
   - LRU Cache
```

---

## JavaScript Challenges

### 1. Implement `Array.prototype.map`
```typescript
function myMap<T, U>(arr: T[], callback: (item: T, index: number, array: T[]) => U): U[] {
  const result: U[] = [];
  for (let i = 0; i < arr.length; i++) {
    if (i in arr) {  // Handle sparse arrays
      result.push(callback(arr[i], i, arr));
    }
  }
  return result;
}
```

### 2. Implement `Array.prototype.reduce`
```typescript
function myReduce<T, U>(
  arr: T[],
  callback: (acc: U, item: T, index: number, array: T[]) => U,
  initialValue?: U
): U {
  let acc: U;
  let startIndex: number;

  if (initialValue !== undefined) {
    acc = initialValue;
    startIndex = 0;
  } else {
    if (arr.length === 0) throw new TypeError('Reduce of empty array with no initial value');
    acc = arr[0] as unknown as U;
    startIndex = 1;
  }

  for (let i = startIndex; i < arr.length; i++) {
    if (i in arr) {
      acc = callback(acc, arr[i], i, arr);
    }
  }

  return acc;
}
```

### 3. Deep Clone
```typescript
function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (obj instanceof RegExp) return new RegExp(obj.source, obj.flags) as unknown as T;
  if (obj instanceof Map) {
    const map = new Map();
    obj.forEach((value, key) => map.set(deepClone(key), deepClone(value)));
    return map as unknown as T;
  }
  if (obj instanceof Set) {
    const set = new Set();
    obj.forEach(value => set.add(deepClone(value)));
    return set as unknown as T;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }
  
  const cloned = Object.create(Object.getPrototypeOf(obj));
  for (const key of Object.keys(obj)) {
    cloned[key] = deepClone((obj as any)[key]);
  }
  return cloned;
}
```

### 4. Flatten Nested Array
```typescript
// Iterative (better for deep nesting — no stack overflow)
function flatten<T>(arr: any[], depth = Infinity): T[] {
  const result: T[] = [];
  const stack: Array<{ value: any; depth: number }> = 
    arr.map(v => ({ value: v, depth: 0 })).reverse();

  while (stack.length) {
    const { value, depth: currentDepth } = stack.pop()!;
    if (Array.isArray(value) && currentDepth < depth) {
      for (let i = value.length - 1; i >= 0; i--) {
        stack.push({ value: value[i], depth: currentDepth + 1 });
      }
    } else {
      result.push(value);
    }
  }

  return result;
}

// Recursive (simpler, risk of stack overflow for very deep arrays)
function flattenRecursive(arr: any[], depth = Infinity): any[] {
  if (depth <= 0) return arr.slice();
  return arr.reduce((acc, item) => 
    acc.concat(Array.isArray(item) ? flattenRecursive(item, depth - 1) : item)
  , []);
}
```

### 5. Implement `Promise.all`
```typescript
function promiseAll<T>(promises: Array<Promise<T> | T>): Promise<T[]> {
  return new Promise((resolve, reject) => {
    if (promises.length === 0) {
      resolve([]);
      return;
    }

    const results: T[] = new Array(promises.length);
    let resolvedCount = 0;

    promises.forEach((promise, index) => {
      Promise.resolve(promise).then(
        (value) => {
          results[index] = value;
          resolvedCount++;
          if (resolvedCount === promises.length) {
            resolve(results);
          }
        },
        reject  // Reject on first failure
      );
    });
  });
}
```

### 6. Implement Debounce & Throttle
```typescript
function debounce<T extends (...args: any[]) => any>(
  fn: T, 
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return function(this: any, ...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  
  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}
```

### 7. LRU Cache
```typescript
class LRUCache<K, V> {
  private capacity: number;
  private cache: Map<K, V>;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.cache = new Map();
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
      // Delete least recently used (first item)
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

### 8. Event Emitter
```typescript
type EventHandler = (...args: any[]) => void;

class EventEmitter {
  private events = new Map<string, Set<EventHandler>>();

  on(event: string, handler: EventHandler): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event)!.add(handler);
    
    // Return unsubscribe function
    return () => this.off(event, handler);
  }

  off(event: string, handler: EventHandler): void {
    this.events.get(event)?.delete(handler);
  }

  emit(event: string, ...args: any[]): void {
    this.events.get(event)?.forEach(handler => handler(...args));
  }

  once(event: string, handler: EventHandler): () => void {
    const wrapper = (...args: any[]) => {
      handler(...args);
      this.off(event, wrapper);
    };
    return this.on(event, wrapper);
  }
}
```

---

## React Challenges

### 1. Todo App (Classic)
```tsx
// See 15-coding-challenges/todo-app.tsx for full implementation
```

### 2. Autocomplete / Typeahead
```tsx
// See 15-coding-challenges/autocomplete.tsx for full implementation
```

### 3. Build a useDebounce Hook
```tsx
// See 04-react-hooks-deep-dive/custom-hooks.tsx
```

---

## Tips for Coding Interviews

1. **Clarify requirements** before coding
2. **Start with types/interfaces** — shows TypeScript proficiency
3. **Handle edge cases** — empty arrays, null, undefined
4. **Test your solution** mentally with examples
5. **Discuss trade-offs** — time vs space complexity
6. **Use built-in methods** when appropriate — shows familiarity
7. **Write clean, readable code** — naming, structure
