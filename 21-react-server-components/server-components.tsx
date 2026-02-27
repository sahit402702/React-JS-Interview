/**
 * ============================================================
 *  21A — React Server Components & Next.js Patterns
 * ============================================================
 *
 * Code patterns for RSC, SSR, ISR, Streaming.
 * These are conceptual — they illustrate how the patterns
 * work in a Next.js App Router environment.
 *
 * ⚠️ These examples use Next.js APIs and won't run in Vite.
 *    They are here as reference for interview discussions.
 *    TypeScript errors are expected (Next.js-specific types).
 */

// @ts-nocheck — Next.js APIs not available in this Vite project

// ═══════════════════════════════════════════════════════════
// 1. SERVER COMPONENT (default in App Router)
// ═══════════════════════════════════════════════════════════

/**
 * Server Components:
 * - Run ONLY on the server
 * - Can use async/await directly
 * - Can access databases, file system, env vars
 * - Zero JavaScript shipped to client
 * - Cannot use hooks or browser APIs
 */

// Example: Server Component that fetches data
// (In Next.js app/users/page.tsx)

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

// This is a Server Component — no 'use client' directive
async function UsersPage() {
  // Direct data fetching — no useEffect needed!
  const response = await fetch('https://api.example.com/users', {
    // ISR: revalidate every 60 seconds
    next: { revalidate: 60 },
  });
  const users: User[] = await response.json();

  return (
    <div>
      <h1>Users</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong> — {user.email}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. CLIENT COMPONENT
// ═══════════════════════════════════════════════════════════

/**
 * Client Components:
 * - Marked with 'use client' at the top
 * - Can use hooks (useState, useEffect, etc.)
 * - Can handle user interactions
 * - Can access browser APIs
 * - Included in JS bundle
 */

// 'use client'
// ↑ In a real Next.js app, this directive goes at the top of the file

import React, { useState, useEffect, Suspense, useTransition } from 'react';

function SearchUsers({ initialUsers }: { initialUsers: User[] }) {
  // 'use client' — this component is interactive
  const [query, setQuery] = useState('');
  const [filtered, setFiltered] = useState(initialUsers);

  useEffect(() => {
    const results = initialUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase())
    );
    setFiltered(results);
  }, [query, initialUsers]);

  return (
    <div>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search users..."
        aria-label="Search users"
      />
      <ul>
        {filtered.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. COMPOSITION: Server + Client Components
// ═══════════════════════════════════════════════════════════

/**
 * KEY PATTERN: Server Components can import Client Components,
 * but NOT vice versa. Pass Server data as props to Client.
 *
 * This is how you combine static (server) and interactive (client).
 */

// Server Component (page.tsx)
async function UserDashboard() {
  // Fetch on server — no API call from browser
  const users: User[] = await fetchUsers();

  return (
    <div>
      <h1>User Dashboard</h1>
      {/* Pass server-fetched data to client component */}
      <SearchUsers initialUsers={users} />
      {/* Static content stays as Server Component */}
      <UserStats users={users} />
    </div>
  );
}

// Server Component — no interactivity needed, stays on server
function UserStats({ users }: { users: User[] }) {
  const admins = users.filter((u) => u.role === 'admin').length;
  const active = users.filter((u) => u.role !== 'inactive').length;

  return (
    <div className="stats">
      <p>Total: {users.length}</p>
      <p>Admins: {admins}</p>
      <p>Active: {active}</p>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 4. STREAMING WITH SUSPENSE
// ═══════════════════════════════════════════════════════════

/**
 * Stream content progressively — show fast content immediately,
 * stream slower content as it resolves.
 *
 * This is how modern Next.js achieves fast TTFB + rich content.
 */

// Slow server component — data takes time to load
async function RevenueChart() {
  // Simulate slow data fetch
  const data = await fetch('https://api.example.com/revenue', {
    cache: 'no-store', // Always fresh
  }).then((r) => r.json());

  return (
    <div className="revenue-chart">
      <h2>Revenue</h2>
      {/* Render chart with data */}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}

// Streaming page — fast shell + progressive loading
function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>           {/* Sent immediately */}
      <QuickStats />                {/* Sent immediately (fast query) */}

      <Suspense fallback={<ChartSkeleton />}>
        <RevenueChart />            {/* Streamed when ready */}
      </Suspense>

      <Suspense fallback={<TableSkeleton />}>
        <RecentOrders />            {/* Streamed when ready */}
      </Suspense>
    </div>
  );
}

// Skeleton components for loading states
function ChartSkeleton() {
  return <div className="skeleton" style={{ height: 300 }} aria-busy="true" />;
}

function TableSkeleton() {
  return (
    <div aria-busy="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton-row" style={{ height: 40, marginBottom: 8 }} />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 5. ROUTE HANDLERS (API Routes in App Router)
// ═══════════════════════════════════════════════════════════

/**
 * Next.js App Router uses Web Request/Response APIs.
 * File: app/api/users/route.ts
 */

// import { NextRequest, NextResponse } from 'next/server';

// GET handler
async function GET_handler(/* request: NextRequest */) {
  // const { searchParams } = new URL(request.url);
  // const page = searchParams.get('page') || '1';

  const users: User[] = await fetchUsers();
  return new Response(JSON.stringify(users), {
    headers: { 'Content-Type': 'application/json' },
  });
}

// POST handler with validation
async function POST_handler(request: Request) {
  const body = await request.json();

  // Validate
  if (!body.name || !body.email) {
    return new Response(
      JSON.stringify({ error: 'Name and email are required' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  // Create user
  const user = { id: crypto.randomUUID(), ...body };
  return new Response(JSON.stringify(user), {
    status: 201,
    headers: { 'Content-Type': 'application/json' },
  });
}

// ═══════════════════════════════════════════════════════════
// 6. MIDDLEWARE PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * Next.js middleware runs BEFORE the request reaches the page.
 * Use for: auth checks, redirects, A/B testing, i18n.
 * File: middleware.ts (in project root)
 */

// import { NextResponse, NextRequest } from 'next/server';

function middleware(request: Request) {
  const url = new URL(request.url);
  const token = request.headers.get('authorization');

  // Protect dashboard routes
  if (url.pathname.startsWith('/dashboard') && !token) {
    return Response.redirect(new URL('/login', request.url));
  }

  // Add custom headers
  const response = new Response(null, { status: 200 });
  response.headers.set('x-custom-header', 'value');
  return response;
}

// ═══════════════════════════════════════════════════════════
// 7. ERROR HANDLING IN APP ROUTER
// ═══════════════════════════════════════════════════════════

/**
 * error.tsx — catches errors in a route segment
 * Must be a Client Component ('use client')
 */

// 'use client'
function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to error reporting service
    console.error('Route error:', error);
  }, [error]);

  return (
    <div role="alert">
      <h2>Something went wrong!</h2>
      <p>{error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}

/**
 * not-found.tsx — custom 404 page
 */
function NotFoundPage() {
  return (
    <div>
      <h1>404 — Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <a href="/">Go home</a>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 8. HYDRATION PATTERNS
// ═══════════════════════════════════════════════════════════

/**
 * Hydration mismatch is the #1 SSR bug.
 * Server and client must render identical HTML.
 *
 * Common causes:
 *  - Date.now(), Math.random()
 *  - window / document access
 *  - Browser extensions modifying DOM
 *  - Locale-dependent formatting
 */

// Pattern: useEffect for client-only values
function SafeTimestamp() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    // Only runs on client — avoids hydration mismatch
    setTime(new Date().toLocaleTimeString());
  }, []);

  return <span>{time || 'Loading...'}</span>;
}

// Pattern: Dynamic import for client-only libraries
// const MapComponent = dynamic(() => import('./Map'), {
//   ssr: false,
//   loading: () => <p>Loading map...</p>,
// });

// Pattern: suppressHydrationWarning for unavoidable mismatches
function ServerTimestamp() {
  return (
    <time suppressHydrationWarning>
      {new Date().toISOString()}
    </time>
  );
}

// ═══════════════════════════════════════════════════════════
// HELPER STUBS
// ═══════════════════════════════════════════════════════════

async function fetchUsers(): Promise<User[]> {
  return [
    { id: '1', name: 'Alice', email: 'alice@example.com', role: 'admin' },
    { id: '2', name: 'Bob', email: 'bob@example.com', role: 'user' },
  ];
}

function QuickStats() {
  return <div className="quick-stats">Quick Stats: 100 users, 50 active</div>;
}

async function RecentOrders() {
  return <div>Recent orders table</div>;
}

export {
  UsersPage,
  SearchUsers,
  UserDashboard,
  UserStats,
  DashboardPage,
  ErrorPage,
  NotFoundPage,
  SafeTimestamp,
  ServerTimestamp,
};
