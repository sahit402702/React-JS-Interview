# 18 — Design Patterns for Frontend Engineers

> Essential patterns asked at senior-level interviews at Google, Meta, Amazon,
> Bloomberg, Revolut, Monzo, Wise, and other top UK companies.

## Why Design Patterns Matter

Senior interviews test your ability to:
1. **Recognise** which pattern solves a problem
2. **Apply** patterns in React / TypeScript code
3. **Discuss trade-offs** between patterns
4. **Combine** patterns in system design

## Pattern Categories

### Creational Patterns
| Pattern | Frontend Use Case | File |
|---------|------------------|------|
| **Singleton** | Global stores, loggers, config | `creational-patterns.ts` |
| **Factory** | Component factories, API clients | `creational-patterns.ts` |
| **Builder** | Form builders, query builders | `creational-patterns.ts` |

### Structural Patterns
| Pattern | Frontend Use Case | File |
|---------|------------------|------|
| **Adapter** | API response normalization | `structural-patterns.ts` |
| **Decorator** | HOCs, middleware, logging | `structural-patterns.ts` |
| **Facade** | Complex API simplification | `structural-patterns.ts` |
| **Proxy** | Lazy loading, access control, caching | `structural-patterns.ts` |
| **Composite** | Component trees, menu systems | `structural-patterns.ts` |

### Behavioral Patterns
| Pattern | Frontend Use Case | File |
|---------|------------------|------|
| **Observer** | Event systems, pub/sub, state management | `behavioral-patterns.ts` |
| **Strategy** | Validation, sorting, auth strategies | `behavioral-patterns.ts` |
| **Command** | Undo/redo, action queues | `behavioral-patterns.ts` |
| **Mediator** | Form coordination, chat rooms | `behavioral-patterns.ts` |
| **State** | Finite state machines, UI states | `behavioral-patterns.ts` |

### React-Specific Patterns
| Pattern | Use Case | File |
|---------|----------|------|
| **Provider** | Context, theme, auth | `react-patterns.tsx` |
| **Container/Presentational** | Separation of concerns | `react-patterns.tsx` |
| **Hooks Composition** | Reusable logic | `react-patterns.tsx` |
| **Render Props** | Flexible rendering | `react-patterns.tsx` |
| **Compound Components** | Related component groups | `react-patterns.tsx` |

## SOLID Principles Applied to React

| Principle | React Application |
|-----------|------------------|
| **S** — Single Responsibility | Each component does one thing |
| **O** — Open/Closed | Extend via composition, not modification |
| **L** — Liskov Substitution | Components should be replaceable |
| **I** — Interface Segregation | Small, focused prop interfaces |
| **D** — Dependency Inversion | Depend on abstractions (hooks, context) |

## Interview Cheat Sheet

| "When the interviewer says…" | Think about… |
|------------------------------|--------------|
| "How would you structure a plugin system?" | Strategy / Observer |
| "How would you add undo/redo?" | Command |
| "How would you normalize different API responses?" | Adapter |
| "How would you create a complex form builder?" | Builder / Composite |
| "How would you handle multiple auth providers?" | Strategy / Factory |
| "How would you manage global state?" | Singleton / Observer |
| "How would you add logging without modifying code?" | Decorator / Proxy |
