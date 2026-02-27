# Frontend Architecture — Scalable React Application

## Folder Structure (Feature-Based)

```
src/
├── app/                    # App-level setup
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
│
├── features/               # Feature modules (domain-driven)
│   ├── auth/
│   │   ├── components/     # Feature-specific components
│   │   │   ├── LoginForm.tsx
│   │   │   └── SignupForm.tsx
│   │   ├── hooks/          # Feature-specific hooks
│   │   │   └── useAuth.ts
│   │   ├── api/            # API calls
│   │   │   └── auth.api.ts
│   │   ├── store/          # Feature state
│   │   │   └── auth.store.ts
│   │   ├── types/          # TypeScript types
│   │   │   └── auth.types.ts
│   │   └── index.ts        # Public API (barrel export)
│   │
│   ├── products/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   └── index.ts
│   │
│   └── cart/
│       ├── components/
│       ├── hooks/
│       └── index.ts
│
├── shared/                 # Shared across features
│   ├── components/         # Reusable UI components
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.test.tsx
│   │   │   ├── Button.styles.ts
│   │   │   └── index.ts
│   │   ├── Modal/
│   │   └── Input/
│   ├── hooks/              # Reusable hooks
│   │   ├── useDebounce.ts
│   │   └── useLocalStorage.ts
│   ├── utils/              # Utility functions
│   │   ├── format.ts
│   │   └── validation.ts
│   ├── types/              # Shared types
│   │   └── common.types.ts
│   └── constants/
│       └── config.ts
│
├── lib/                    # Third-party wrappers
│   ├── api-client.ts       # Axios/fetch wrapper
│   └── analytics.ts
│
└── styles/                 # Global styles
    ├── globals.css
    └── variables.css
```

## Key Architecture Rules

### 1. Feature Independence
```
features/auth/  ──✕──▶  features/products/   (NO cross-feature imports)
features/auth/  ──────▶  shared/              (OK: import shared code)
shared/         ──✕──▶  features/            (NO: shared never imports features)
```

### 2. Barrel Exports (Public API)
```typescript
// features/auth/index.ts — Only export what other modules need
export { LoginForm } from './components/LoginForm';
export { useAuth } from './hooks/useAuth';
export type { User, AuthState } from './types/auth.types';

// Don't export internal implementation details
```

### 3. API Layer Architecture
```
┌────────────┐     ┌──────────────┐     ┌──────────────┐
│ Component  │────▶│  React Query │────▶│  API Client  │
│            │     │  (caching)   │     │  (fetch/axios)│
└────────────┘     └──────────────┘     └──────┬───────┘
                                                │
                                        ┌───────▼───────┐
                                        │   REST API    │
                                        │   /api/v1/... │
                                        └───────────────┘
```

```typescript
// lib/api-client.ts
const apiClient = {
  async get<T>(url: string): Promise<T> {
    const response = await fetch(`${BASE_URL}${url}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!response.ok) throw new ApiError(response);
    return response.json();
  },
  // post, put, delete...
};

// features/products/api/products.api.ts
export const productsApi = {
  getAll: () => apiClient.get<Product[]>('/products'),
  getById: (id: string) => apiClient.get<Product>(`/products/${id}`),
  create: (data: CreateProductDTO) => apiClient.post<Product>('/products', data),
};

// features/products/hooks/useProducts.ts
export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: productsApi.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
```

### 4. Error Handling Strategy
```
┌──────────────────────────────────────────────────────┐
│                   Error Handling                      │
│                                                      │
│  Global:     ErrorBoundary at app root               │
│  Feature:    ErrorBoundary per feature/route          │
│  Component:  try/catch in event handlers              │
│  API:        Interceptors + React Query error state   │
│  Form:       Validation library (Zod, Yup)            │
└──────────────────────────────────────────────────────┘
```

### 5. State Management Strategy
```
┌────────────────────────────────────────────┐
│  Server State  │  React Query / SWR        │ ← API data, cached
├────────────────┼───────────────────────────┤
│  Global UI     │  Zustand / Context        │ ← Theme, auth, modal
├────────────────┼───────────────────────────┤
│  Form State    │  React Hook Form          │ ← Controlled forms
├────────────────┼───────────────────────────┤
│  URL State     │  React Router             │ ← Filters, pagination
├────────────────┼───────────────────────────┤
│  Local State   │  useState / useReducer    │ ← Component-specific
└────────────────┴───────────────────────────┘
```

## Performance Checklist

- [ ] Code split by route (`React.lazy`)
- [ ] Memoize expensive components (`React.memo`)
- [ ] Virtualize long lists (`react-window`)
- [ ] Debounce search inputs
- [ ] Optimize images (WebP, lazy loading, srcset)
- [ ] Prefetch critical data
- [ ] Use `staleTime` in React Query
- [ ] Minimize re-renders (React DevTools Profiler)
- [ ] Bundle analysis (`vite-bundle-visualizer`)
- [ ] Core Web Vitals monitoring (LCP, FID, CLS)
