# 21 — React Server Components, SSR & Next.js

> Every top UK company using React is either using or evaluating
> Next.js. Understanding server rendering is mandatory for senior roles.

## Rendering Strategies Comparison

| Strategy | When HTML Generated | Pros | Cons | Use Case |
|----------|-------------------|------|------|----------|
| **CSR** (Client-Side) | In browser, after JS loads | Simple, interactive | Slow FCP, no SEO | Dashboards, SPAs |
| **SSR** (Server-Side) | On server, per request | Fast FCP, SEO | Server load, TTFB | Dynamic pages, news |
| **SSG** (Static Generation) | At build time | Fastest, CDN-cacheable | Stale data, rebuild needed | Blogs, docs, marketing |
| **ISR** (Incremental Static) | Build time + background refresh | Fast + fresh | Complexity | E-commerce, content |
| **RSC** (React Server Components) | On server, streamed | Zero JS bundle, data colocation | New paradigm | Any data-heavy page |

## React Server Components (RSC)

### Mental Model
```
Server Components → Run on server only, never hydrated
  ↓ renders
  HTML + serialized component tree
  ↓ sent to
Client Components → Run in browser, interactive
  'use client' directive
```

### Server vs Client Components

| Feature | Server Component | Client Component |
|---------|-----------------|------------------|
| **Directive** | Default (no directive) | `'use client'` |
| **Runs on** | Server only | Client (+ server for SSR) |
| **Bundle size** | Zero JS sent | Included in bundle |
| **Access to** | DB, filesystem, env vars | Browser APIs, hooks, events |
| **Can use** | async/await directly | useState, useEffect, onClick |
| **Can import** | Server or Client components | Only Client components |
| **Re-renders** | No (static) | Yes (reactive) |

### When to Use Each

```
Server Components (default):
  ✅ Data fetching
  ✅ Accessing backend resources
  ✅ Large dependencies (markdown, syntax highlighting)
  ✅ Sensitive data (tokens, API keys)

Client Components ('use client'):
  ✅ Interactivity (onClick, onChange)
  ✅ State (useState, useReducer)
  ✅ Effects (useEffect)
  ✅ Browser APIs (localStorage, geolocation)
  ✅ Custom hooks with state/effects
```

## Next.js App Router Architecture

```
app/
  layout.tsx        ← Root layout (Server Component)
  page.tsx          ← Home page (Server Component)
  loading.tsx       ← Loading UI (with Suspense)
  error.tsx         ← Error boundary ('use client')
  not-found.tsx     ← 404 page
  
  dashboard/
    layout.tsx      ← Nested layout
    page.tsx        ← /dashboard
    
  api/
    users/
      route.ts      ← API Route Handler
```

## Key Next.js Concepts

### Data Fetching Patterns
```typescript
// Server Component — fetch directly
async function UsersPage() {
  const users = await fetch('https://api.example.com/users', {
    next: { revalidate: 60 } // ISR: revalidate every 60 seconds
  });
  const data = await users.json();
  // render...
}

// Static params for SSG
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((post) => ({ slug: post.slug }));
}
```

### Caching Layers
| Layer | Default | Override |
|-------|---------|----------|
| **Request Memoization** | Deduplicate same-URL fetches | N/A |
| **Data Cache** | Cached indefinitely | `revalidate`, `no-store` |
| **Full Route Cache** | Static routes cached at build | `dynamic = 'force-dynamic'` |
| **Router Cache** | Client-side route cache | `router.refresh()` |

## Streaming & Suspense

```typescript
// Streaming SSR with Suspense
import { Suspense } from 'react';

function Page() {
  return (
    <main>
      <h1>Dashboard</h1>              {/* Sent immediately */}
      <Suspense fallback={<Skeleton />}>
        <SlowDataComponent />         {/* Streamed when ready */}
      </Suspense>
    </main>
  );
}
```

## Common Interview Questions

1. **"Explain the difference between SSR and RSC"**
   - SSR: Renders full page on server, then hydrates everything on client
   - RSC: Server Components never hydrate; only Client Components do
   - RSC reduces JS bundle size significantly

2. **"When would you choose SSG over SSR?"**
   - SSG: Content rarely changes, can be CDN-cached (blogs, docs)
   - SSR: Content is user-specific or changes frequently (feeds, dashboards)

3. **"How does Next.js handle caching?"**
   - Four layers: Request Memoization → Data Cache → Full Route Cache → Router Cache
   - Each layer can be configured independently

4. **"What is hydration and what problems can it cause?"**
   - Hydration: Attaching event listeners to server-rendered HTML
   - Mismatch: Server/client HTML differs (window, Date.now, random)
   - Solution: useEffect for client-only code, suppressHydrationWarning

5. **"How do you handle authentication with Server Components?"**
   - Read cookies/headers in Server Components
   - Middleware for route protection
   - Client Components for login forms (interactive)

## Files in This Section

| File | Content |
|------|---------|
| `server-components.tsx` | RSC patterns and examples |
| `README.md` | This overview |
