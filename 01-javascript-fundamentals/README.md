# 📖 JavaScript Fundamentals

> Master the core JavaScript concepts that power React and modern frontend development.

## Topics Covered

| File | Topic |
|------|-------|
| [closures.ts](./closures.ts) | Closures & Lexical Scope |
| [prototypes.ts](./prototypes.ts) | Prototypal Inheritance |
| [event-loop.ts](./event-loop.ts) | Event Loop & Async Model |
| [promises.ts](./promises.ts) | Promises, Async/Await |
| [this-keyword.ts](./this-keyword.ts) | `this` Binding Rules |
| [es6-features.ts](./es6-features.ts) | Destructuring, Spread, Modules |
| [functional.ts](./functional.ts) | Functional Programming Patterns |
| [INTERVIEW-QUESTIONS.md](./INTERVIEW-QUESTIONS.md) | Interview Q&A |

---

## Key Concepts at a Glance

### The JavaScript Runtime

```
┌──────────────────────────────────────────┐
│           JavaScript Engine              │
│  ┌────────────┐  ┌───────────────────┐   │
│  │  Call Stack │  │   Memory Heap     │   │
│  │            │  │                   │   │
│  │ function() │  │  { obj: ... }     │   │
│  │ main()     │  │  [ arr ]          │   │
│  └────────────┘  └───────────────────┘   │
└──────────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────┐
│         Web APIs / Node APIs             │
│  setTimeout, fetch, DOM Events, etc.     │
└──────────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────────┐
│  ┌──────────────┐  ┌─────────────────┐   │
│  │ Macro Queue  │  │  Micro Queue    │   │
│  │ (Task Queue) │  │ (Promise Queue) │   │
│  └──────────────┘  └─────────────────┘   │
└──────────────────────────────────────────┘
```

### Execution Order: Micro-tasks always run before Macro-tasks
1. Synchronous code
2. Microtasks (Promises, queueMicrotask, MutationObserver)
3. Macrotasks (setTimeout, setInterval, I/O)
