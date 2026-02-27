# ⏱️ Data Structures, Algorithms & Complexity Analysis

> Time & space complexity are asked in EVERY senior frontend interview at top companies.
> This section covers what you need — with practical frontend-relevant examples.

## Big O Notation — Cheat Sheet

```
┌──────────────┬────────────────────┬──────────────────────────────────────┐
│  Complexity  │  Name              │  Frontend Example                    │
├──────────────┼────────────────────┼──────────────────────────────────────┤
│  O(1)        │  Constant          │  HashMap lookup, array[index]        │
│  O(log n)    │  Logarithmic       │  Binary search, balanced BST lookup  │
│  O(n)        │  Linear            │  Array.filter, Array.map, for loop   │
│  O(n log n)  │  Linearithmic      │  Array.sort (comparison-based)       │
│  O(n²)       │  Quadratic         │  Nested loops, naive duplicate check │
│  O(2ⁿ)       │  Exponential       │  Recursive Fibonacci (no memo)       │
│  O(n!)       │  Factorial         │  Generating all permutations         │
└──────────────┴────────────────────┴──────────────────────────────────────┘

Space Complexity = how much EXTRA memory does your algorithm use?
  - O(1) → fixed number of variables
  - O(n) → creating a new array of size n
  - O(n²) → 2D matrix
```

## Why It Matters for Frontend Engineers

```
Interview Reality at Top UK Companies:
┌────────────────────────────────────────────────────────────────┐
│ Company         │ What They Test                               │
├─────────────────┼──────────────────────────────────────────────┤
│ Google          │ Full DSA rounds (medium-hard LeetCode)       │
│ Meta            │ 2 DSA rounds + system design                 │
│ Amazon          │ DSA + behavioral (Leadership Principles)     │
│ Bloomberg       │ DSA focused (arrays, trees, graphs)          │
│ Revolut         │ DSA + React coding challenge                 │
│ Monzo           │ Take-home + system design + DSA lite         │
│ Deliveroo       │ DSA + React deep dive                        │
│ Wise (TransferW)│ Live coding + system design                  │
│ Citadel/Jump    │ Heavy DSA (hard LeetCode)                    │
│ Sky/BBC         │ Medium DSA + accessibility focus              │
└─────────────────┴──────────────────────────────────────────────┘
```

## Topics

| File | Concept |
|------|---------|
| [complexity-analysis.ts](./complexity-analysis.ts) | Big O with real examples, common pitfalls |
| [data-structures.ts](./data-structures.ts) | Arrays, HashMaps, Trees, Graphs — frontend-focused |
| [algorithms.ts](./algorithms.ts) | Sorting, searching, sliding window, two pointers |
| [frontend-dsa.ts](./frontend-dsa.ts) | DOM traversal, event delegation, diffing — as DSA |
