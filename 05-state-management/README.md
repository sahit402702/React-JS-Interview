# 📖 State Management

> Comparing approaches from React Context to third-party libraries.

## When to Use What

```
┌──────────────────────────────────────────────────────────────┐
│                   State Management Decision Tree             │
│                                                              │
│  Is state local to one component?                            │
│  └── YES → useState / useReducer                             │
│  └── NO                                                      │
│      │                                                       │
│      Is it shared between a few nearby components?           │
│      └── YES → Lift state up / Composition                   │
│      └── NO                                                  │
│          │                                                   │
│          Is it global UI state (theme, auth, modal)?         │
│          └── YES → Context API (+ useReducer)                │
│          └── NO                                              │
│              │                                               │
│              Is it server state (API data)?                  │
│              └── YES → React Query / SWR                     │
│              └── NO                                          │
│                  │                                           │
│                  Complex client state with many updaters?    │
│                  └── YES → Zustand / Redux Toolkit / Jotai   │
│                  └── NO → Keep it simple with useState        │
└──────────────────────────────────────────────────────────────┘
```

## Topics

| File | Library |
|------|---------|
| [context-api.tsx](./context-api.tsx) | React Context API patterns |
| [zustand-store.ts](./zustand-store.ts) | Zustand — Simple, unopinionated |
| [redux-patterns.ts](./redux-patterns.ts) | Redux Toolkit patterns |
