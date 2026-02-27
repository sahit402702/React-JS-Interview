# 📖 Performance Optimization

> Techniques to make React applications fast and efficient.

## Performance Mental Model

```
┌──────────────────────────────────────────────────────────────┐
│                   Performance Layers                         │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Layer 1: Prevent Unnecessary Renders                  │   │
│  │  • React.memo     • useMemo      • useCallback       │   │
│  │  • Proper keys    • State colocation                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Layer 2: Reduce Bundle Size                           │   │
│  │  • Code splitting  • Tree shaking  • Lazy loading     │   │
│  │  • Dynamic imports                                    │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Layer 3: Optimize Rendering                           │   │
│  │  • Virtualization  • Debounce/throttle                │   │
│  │  • Web Workers     • Offscreen rendering              │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Layer 4: Network & Loading                            │   │
│  │  • Prefetching     • Caching      • SSR/SSG          │   │
│  │  • Image optimization                                 │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

## Topics

| File | Concept |
|------|---------|
| [memoization.tsx](./memoization.tsx) | React.memo, useMemo, useCallback |
| [code-splitting.tsx](./code-splitting.tsx) | Lazy loading, Suspense, dynamic imports |
| [virtualization.tsx](./virtualization.tsx) | Rendering large lists efficiently |
