# 🔧 Build Tools & DevOps

> Understanding the tools that power modern React development.

## Build Tool Comparison

```
┌───────────────────────────────────────────────────────────────┐
│                    BUILD TOOL LANDSCAPE                        │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│   Webpack    │    Vite      │   Turbopack  │   Rspack        │
├──────────────┼──────────────┼──────────────┼─────────────────┤
│ Mature       │ Lightning    │ Vercel's     │ Rust-based      │
│ Plugin-rich  │ fast dev     │ next-gen     │ Webpack-compat  │
│ Complex      │ Rollup prod  │ For Next.js  │ Fast drop-in    │
│ Slow dev     │ ESM-native   │ Incremental  │ replacement     │
│              │ Simple config│              │                 │
├──────────────┼──────────────┼──────────────┼─────────────────┤
│ ⭐⭐⭐        │ ⭐⭐⭐⭐⭐      │ ⭐⭐⭐⭐        │ ⭐⭐⭐⭐          │
│ Legacy/Large │ New projects │ Next.js only │ Webpack→fast    │
└──────────────┴──────────────┴──────────────┴─────────────────┘
```

## Vite — How It Works

```
Development Mode:
  1. Start server instantly (no bundling!)
  2. Serve source files as native ES modules
  3. Browser requests each module individually
  4. Vite transforms on-demand (esbuild for TS/JSX)
  5. HMR updates only changed modules

Production Mode:
  1. Bundle with Rollup (tree-shaking, code-splitting)
  2. Minify with Terser or esbuild
  3. Generate optimized chunks with content hashes
  4. Output static files for CDN deployment
```

### Vite Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  
  build: {
    // Code-splitting strategy
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          query: ['@tanstack/react-query'],
        },
      },
    },
    
    // Performance budgets
    chunkSizeWarningLimit: 500, // KB
    
    // Source maps for production debugging
    sourcemap: true,
  },
  
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
```

## Bundle Analysis

```bash
# Vite — visualize bundle
npx vite-bundle-visualizer

# Alternative: source-map-explorer
npx source-map-explorer dist/assets/*.js
```

## CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test -- --coverage
      
      - uses: codecov/codecov-action@v3
        with:
          token: ${{ secrets.CODECOV_TOKEN }}

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      
      - run: npm ci
      - run: npm run build
      
      # Upload to CDN / Deploy
      - uses: actions/upload-artifact@v4
        with:
          name: build
          path: dist/
```

## Performance Monitoring

```
Core Web Vitals (must know for interviews):
┌─────────┬──────────────────────────┬──────────┐
│ Metric  │ What it measures         │ Target   │
├─────────┼──────────────────────────┼──────────┤
│ LCP     │ Largest Contentful Paint │ < 2.5s   │
│ INP     │ Interaction to Next Paint│ < 200ms  │
│ CLS     │ Cumulative Layout Shift  │ < 0.1    │
│ FCP     │ First Contentful Paint   │ < 1.8s   │
│ TTFB    │ Time to First Byte       │ < 800ms  │
└─────────┴──────────────────────────┴──────────┘
```

## Docker for React Apps

```dockerfile
# Multi-stage build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Interview Questions

**Q: Why is Vite faster than Webpack in development?**
A: Vite serves source files as native ES modules — no bundling needed. The browser requests each module, and Vite transforms on-demand using esbuild (100x faster than Babel). Webpack must bundle the entire app before serving.

**Q: What are Core Web Vitals? Why do they matter?**
A: LCP, INP, and CLS are Google's user experience metrics. They affect SEO rankings and directly correlate with user satisfaction and conversion rates.

**Q: Explain tree-shaking.**
A: Tree-shaking removes unused code from the final bundle. It works by analyzing ES module `import`/`export` statements (static analysis). CommonJS `require()` can't be tree-shaken because it's dynamic.
