# 20 — Web APIs & Browser Concepts

> Senior frontend engineers are expected to understand browser
> internals and Web APIs beyond just React.

## Critical Path Rendering

```
HTML → DOM Tree
                 → Render Tree → Layout → Paint → Composite
CSS  → CSSOM
```

1. **Parse HTML** → Build DOM tree
2. **Parse CSS** → Build CSSOM tree
3. **Merge** → Render tree (visible elements only)
4. **Layout** → Calculate position & size of each element
5. **Paint** → Fill in pixels (color, text, images)
6. **Composite** → Combine layers and display

## Browser Storage Comparison

| Feature | localStorage | sessionStorage | IndexedDB | Cookies |
|---------|-------------|----------------|-----------|---------|
| **Capacity** | ~5-10 MB | ~5-10 MB | Hundreds of MB | ~4 KB |
| **Lifetime** | Permanent | Until tab closes | Permanent | Configurable |
| **Accessibility** | Same origin | Same origin, same tab | Same origin | Same origin + path |
| **API** | Sync | Sync | Async | Sync (document.cookie) |
| **Sent to server** | No | No | No | Yes, every request |
| **Web Workers** | No | No | Yes | No |
| **Best for** | User prefs | Temp state | Large data, offline | Auth tokens |

## Web Workers

| Type | Purpose | Communication |
|------|---------|---------------|
| **Web Worker** | Background threads | `postMessage` / `onmessage` |
| **Shared Worker** | Shared between tabs | `MessagePort` |
| **Service Worker** | Network proxy, offline | Fetch events, Cache API |

## Key Browser APIs

| API | Use Case |
|-----|----------|
| **Intersection Observer** | Lazy loading, infinite scroll, analytics |
| **Resize Observer** | Responsive components |
| **Mutation Observer** | DOM change detection |
| **Performance API** | Timing, metrics, Core Web Vitals |
| **requestAnimationFrame** | Smooth animations |
| **requestIdleCallback** | Non-urgent background tasks |
| **AbortController** | Cancel fetch requests |
| **Broadcast Channel** | Cross-tab communication |
| **Web Crypto** | Encryption, hashing |
| **Clipboard API** | Copy/paste |
| **Geolocation** | Location services |

## Core Web Vitals

| Metric | What It Measures | Good | Needs Work | Poor |
|--------|-----------------|------|------------|------|
| **LCP** (Largest Contentful Paint) | Loading speed | ≤2.5s | ≤4.0s | >4.0s |
| **INP** (Interaction to Next Paint) | Responsiveness | ≤200ms | ≤500ms | >500ms |
| **CLS** (Cumulative Layout Shift) | Visual stability | ≤0.1 | ≤0.25 | >0.25 |

## Interview Questions

1. "What happens when you type a URL in the browser?"
2. "Explain the event loop, microtasks vs macrotasks"
3. "How do Service Workers enable offline support?"
4. "How would you optimize Core Web Vitals?"
5. "Explain CORS — why does it exist and how does it work?"
6. "What is tree-shaking and how does it work?"
7. "How does the browser garbage collector work?"
8. "Explain HTTP/2 vs HTTP/3 differences"

## Files in This Section

| File | Content |
|------|---------|
| `web-apis.ts` | Practical Web API implementations |
| `README.md` | This overview |
