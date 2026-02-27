# 📖 React Hooks Deep Dive

> Comprehensive guide to every built-in hook and how to build custom hooks.

## Hook Rules

1. **Only call hooks at the top level** — not inside loops, conditions, or nested functions
2. **Only call hooks from React functions** — components or custom hooks

## Why these rules exist

React uses call order to associate hooks with their state. If a hook is conditionally called, the order changes between renders and React can't match state correctly.

## Topics

| File | Concept |
|------|---------|
| [use-state.tsx](./use-state.tsx) | useState patterns & pitfalls |
| [use-effect.tsx](./use-effect.tsx) | Side effects, cleanup, dependencies |
| [use-ref.tsx](./use-ref.tsx) | Refs, DOM access, mutable values |
| [use-memo-callback.tsx](./use-memo-callback.tsx) | Memoization strategies |
| [use-context.tsx](./use-context.tsx) | Context API & patterns |
| [use-reducer.tsx](./use-reducer.tsx) | Complex state logic |
| [custom-hooks.tsx](./custom-hooks.tsx) | Building reusable hooks |
| [react-18-hooks.tsx](./react-18-hooks.tsx) | useTransition, useDeferredValue |
