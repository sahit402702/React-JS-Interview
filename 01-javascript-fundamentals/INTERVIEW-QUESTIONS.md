# JavaScript Fundamentals — Interview Questions & Answers

## Closures

**Q: What is a closure? Why are they important in React?**

A closure is a function that retains access to its lexical scope even when called outside that scope. In React, every component render creates new closures. Event handlers, useEffect callbacks, and custom hooks all rely on closures. The "stale closure" problem occurs when a callback captures an outdated value of state.

**Q: What's the output?**
```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```
Answer: `3, 3, 3` — `var` is function-scoped, so all closures share the same `i`. Fix: use `let` (block-scoped) or an IIFE.

**Q: Implement a debounce function.**

See `closures.ts` — uses closure to store the timeout ID.

---

## Event Loop

**Q: What's the execution order?**
```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
```
Answer: `1, 4, 3, 2` — Sync code first, then microtasks (Promise), then macrotasks (setTimeout).

**Q: Why do microtasks execute before macrotasks?**

The event loop processes ALL microtasks in the queue before moving to the next macrotask. This means Promises resolve before setTimeout callbacks, even with a 0ms delay.

---

## Prototypes

**Q: How does `class` work in JavaScript?**

`class` is syntactic sugar over prototypal inheritance. Methods defined in a class are placed on the prototype object. `extends` sets up the prototype chain using `Object.create()`. `super()` calls the parent constructor.

**Q: What's the difference between `__proto__` and `prototype`?**

`prototype` is a property on constructor functions. `__proto__` (or `Object.getPrototypeOf()`) is the actual link an object follows to look up properties. `new Foo()` creates an object whose `__proto__` points to `Foo.prototype`.

---

## `this` Keyword

**Q: What are the binding rules for `this`?**

1. `new` binding → new object
2. Explicit binding → `call`, `apply`, `bind`
3. Implicit binding → the object calling the method
4. Default → globalThis (or undefined in strict mode)
5. Arrow functions → inherit from enclosing scope

**Q: Why did React class components need `.bind(this)`?**

When passing `this.handleClick` as a callback, the method loses its implicit binding. Arrow functions or `.bind(this)` in the constructor fix this. Functional components with hooks eliminate this problem entirely.

---

## Promises

**Q: What's the difference between `Promise.all` and `Promise.allSettled`?**

- `Promise.all` rejects immediately on the first rejection
- `Promise.allSettled` waits for ALL promises and returns their status (fulfilled/rejected)

**Q: Implement `Promise.all` from scratch.**

See `promises.ts` — tracks resolution count and maintains order using index.

**Q: What is a Promise pool? When would you use one?**

A Promise pool limits concurrent async operations (e.g., max 3 API calls at once). This prevents overwhelming the server and manages resource usage. See the implementation in `promises.ts`.
