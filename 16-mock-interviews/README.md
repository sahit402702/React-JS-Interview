# 🎙️ Mock Interview Guide

> How to approach and ace React/Frontend interviews.

## Interview Format Overview

```
Round 1: Phone Screen (30-45 min)
  ├── JavaScript fundamentals
  ├── React basics (hooks, lifecycle)
  └── Simple coding problem

Round 2: Technical Deep Dive (60 min)
  ├── React architecture decisions
  ├── State management trade-offs
  ├── Performance optimization
  └── Component design challenge

Round 3: System Design (45-60 min)
  ├── Design a frontend system
  ├── Component hierarchy
  ├── Data flow & state management
  └── Performance & scalability

Round 4: Live Coding (60-90 min)
  ├── Build a feature from scratch
  ├── Refactor existing code
  ├── Debug a broken component
  └── Write tests
```

---

## Top 50 Interview Questions (Grouped by Topic)

### JavaScript Fundamentals
1. Explain closures with a practical example.
2. What is the event loop? How do microtasks differ from macrotasks?
3. Explain `this` keyword in different contexts.
4. What's the difference between `==` and `===`?
5. Explain prototypal inheritance vs class inheritance.
6. What are generators and iterators?
7. Explain `Promise.all` vs `Promise.allSettled` vs `Promise.race`.
8. What is a WeakMap? When would you use it?

### TypeScript
9. Interface vs Type — when to use which?
10. Explain generics with a real-world example.
11. What are discriminated unions? Give an example.
12. Explain the `infer` keyword in conditional types.
13. What is a branded/nominal type?
14. Explain `keyof`, `typeof`, and `as const`.

### React Core
15. Explain the Virtual DOM and reconciliation algorithm.
16. What is the Fiber architecture? Why was it introduced?
17. Explain the difference between controlled and uncontrolled components.
18. What are React keys? Why are they important? When can you use index as key?
19. Explain error boundaries. Can you use them with hooks?
20. What is a Portal? When would you use it?

### React Hooks
21. Rules of hooks — why can't we call hooks conditionally?
22. Explain the cleanup function in useEffect.
23. When would you use useRef vs useState?
24. Explain useMemo vs useCallback. When should you NOT use them?
25. What is useLayoutEffect? How does it differ from useEffect?
26. Implement a custom useDebounce hook.
27. How does useReducer compare to useState? When to use which?

### State Management
28. When would you choose Context API vs Zustand vs Redux?
29. Explain the stale closure problem in React state.
30. How do you prevent unnecessary re-renders with Context?
31. What is state colocation? Why is it important?

### Performance
32. Explain React.memo — when should and shouldn't you use it?
33. What is code splitting? How do you implement it?
34. Explain virtualization/windowing for long lists.
35. How do you identify and fix performance bottlenecks?
36. What are React 18's concurrent features?

### Patterns
37. Explain compound components pattern with an example.
38. What is the render props pattern? Is it still relevant?
39. Explain higher-order components (HOCs). What problems do they have?
40. Composition vs inheritance in React.

### Testing
41. What is the Testing Trophy? How does it differ from the Test Pyramid?
42. Explain the guiding principle of Testing Library.
43. How do you test async operations in React components?
44. How do you mock API calls in tests?

### System Design
45. Design a social media feed with infinite scroll.
46. Design a real-time chat application frontend.
47. Design a form builder with dynamic fields.
48. How would you architect a micro-frontend?

### Security
49. How does React protect against XSS?
50. Where should you store JWT tokens? Why?

---

## How to Answer System Design Questions

### Framework (5-step approach)

```
Step 1: Clarify Requirements (3-5 min)
  - Functional requirements (what does it do?)
  - Non-functional requirements (performance, scale, offline)
  - Ask about constraints (browser support, team size)

Step 2: Component Architecture (5-10 min)
  - Draw component hierarchy
  - Identify shared vs page-specific components
  - Define props/interfaces for key components

Step 3: Data Flow & State (10-15 min)
  - Local vs shared state decisions
  - API design (endpoints, request/response shapes)
  - Caching strategy (React Query config)
  - Real-time updates (WebSocket vs polling)

Step 4: Implementation Details (10-15 min)
  - Key component implementations
  - Error handling strategy
  - Loading states (skeleton, spinner)
  - Optimistic updates

Step 5: Performance & Edge Cases (5-10 min)
  - Code splitting
  - Virtualization for long lists
  - Image optimization (lazy loading, srcset)
  - Accessibility considerations
  - Offline support (if applicable)
```

---

## Behavioral Tips for Technical Interviews

1. **Think out loud** — interviewers care about your thought process
2. **Start simple** — get a working solution first, then optimize
3. **Ask clarifying questions** — shows maturity and real-world thinking
4. **Discuss trade-offs** — "I chose X over Y because..."
5. **Handle edge cases** — empty states, errors, loading, offline
6. **Mention testing** — "I would test this by..."
7. **Be honest** — say "I'm not sure, but I think..." rather than guessing
8. **Practice!** — build small projects, do mock interviews

---

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/)
- [Testing Library Docs](https://testing-library.com/docs/)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Web.dev (Core Web Vitals)](https://web.dev/vitals/)
- [Frontend Masters](https://frontendmasters.com)
