# 📖 Testing

> Test React components with confidence using modern testing patterns.

## Testing Trophy

```
        ╱╲
       ╱  ╲         E2E Tests
      ╱    ╲        (Cypress, Playwright)
     ╱──────╲       Few, expensive, high confidence
    ╱        ╲
   ╱──────────╲     Integration Tests
  ╱            ╲    (React Testing Library)
 ╱──────────────╲   Most tests should be here
╱                ╲
╱──────────────────╲  Unit Tests
╱                    ╲ (Vitest, Jest)
╱════════════════════╲ Fast, cheap, focused
╱   Static Analysis   ╲ (TypeScript, ESLint)
╱══════════════════════╲ Catches bugs at compile time
```

## Guiding Principles

1. **Test behavior, not implementation** — test what the user sees and does
2. **Write tests that resemble how software is used** — use Testing Library queries
3. **Don't test implementation details** — avoid testing state/internal methods
4. **Arrange → Act → Assert** pattern

## Topics

| File | Concept |
|------|---------|
| [unit-tests.test.tsx](./unit-tests.test.tsx) | Unit testing components |
| [integration-tests.test.tsx](./integration-tests.test.tsx) | Integration testing patterns |
| [testing-hooks.test.tsx](./testing-hooks.test.tsx) | Testing custom hooks |
| [mocking-patterns.test.tsx](./mocking-patterns.test.tsx) | Mocking APIs, modules, timers |
