# 📖 React Core Concepts

> Understanding the foundational building blocks of React.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    React Application                        │
│                                                             │
│  ┌─────────┐    ┌──────────────┐    ┌──────────────────┐   │
│  │   JSX   │───▶│  Virtual DOM  │───▶│  Reconciliation  │   │
│  │ (input) │    │   (in memory) │    │   (diffing)      │   │
│  └─────────┘    └──────────────┘    └────────┬─────────┘   │
│                                              │              │
│                                    ┌─────────▼──────────┐   │
│                                    │    Real DOM Update  │   │
│                                    │   (minimal changes) │   │
│                                    └────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## React Rendering Pipeline

```
       Props/State Change
              │
              ▼
    ┌─────────────────┐
    │   Render Phase   │  ← Pure, no side effects
    │  (create vDOM)   │     Can be paused/restarted (Concurrent)
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │   Reconciliation │  ← Diff old vs new vDOM
    │   (Fiber tree)   │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │   Commit Phase   │  ← Applies DOM mutations
    │  (sync, fast)    │     Runs useLayoutEffect
    └────────┬────────┘
             │
             ▼
    ┌─────────────────┐
    │  Browser Paint   │  ← User sees update
    │                  │     Runs useEffect
    └─────────────────┘
```

## Topics

| File | Concept |
|------|---------|
| [jsx-and-rendering.tsx](./jsx-and-rendering.tsx) | JSX, Elements, Virtual DOM |
| [components.tsx](./components.tsx) | Functional vs Class, Composition |
| [props-and-state.tsx](./props-and-state.tsx) | Props, State, Lifting State |
| [lifecycle.tsx](./lifecycle.tsx) | Lifecycle Methods & Hook Equivalents |
| [reconciliation.tsx](./reconciliation.tsx) | Diffing Algorithm, Keys |
| [INTERVIEW-QUESTIONS.md](./INTERVIEW-QUESTIONS.md) | Interview Q&A |
