/**
 * ============================================
 * ROUTING & NAVIGATION — Deep Dive
 * ============================================
 *
 * React Router v6 patterns, advanced routing,
 * and real interview questions from UK MNCs.
 */

import React, {
  Suspense,
  lazy,
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";

// ─────────────────────────────────────────────
// 1. CORE ROUTING SETUP (React Router v6)
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How does client-side routing work?"
 * ANSWER: React Router intercepts link clicks and uses the
 * History API (pushState/replaceState) to update the URL
 * without a full page reload. It then matches the new URL
 * against route definitions and renders the corresponding
 * component. The browser's back/forward buttons work via
 * the popstate event.
 */

// ─── Basic Route Configuration ───
// Using the modern createBrowserRouter (data router) approach

import type { ReactNode } from "react";

// Simulating React Router types for this educational file
type NavigateFunction = (to: string, options?: { replace?: boolean; state?: unknown }) => void;
type Location = { pathname: string; search: string; state: unknown };

/**
 * Modern Route Configuration (React Router v6.4+)
 *
 * const router = createBrowserRouter([
 *   {
 *     path: "/",
 *     element: <RootLayout />,
 *     errorElement: <ErrorPage />,
 *     children: [
 *       { index: true, element: <Home /> },
 *       { path: "about", element: <About /> },
 *       {
 *         path: "dashboard",
 *         element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
 *         children: [
 *           { index: true, element: <DashboardHome /> },
 *           { path: "settings", element: <Settings /> },
 *           { path: "profile/:userId", element: <Profile /> },
 *         ],
 *       },
 *       { path: "*", element: <NotFound /> },
 *     ],
 *   },
 * ]);
 *
 * // In App.tsx:
 * <RouterProvider router={router} />
 */

// ─────────────────────────────────────────────
// 2. NESTED ROUTES & LAYOUTS
// ─────────────────────────────────────────────
/**
 * INTERVIEW QUESTION: "Explain nested routes and Outlet"
 *
 * Nested routes render child routes inside a parent layout.
 * The parent uses <Outlet /> to specify WHERE children render.
 *
 * URL: /dashboard/settings
 * Renders: RootLayout → DashboardLayout → Settings
 *
 * function RootLayout() {
 *   return (
 *     <>
 *       <Header />
 *       <main>
 *         <Outlet />  ← child routes render here
 *       </main>
 *       <Footer />
 *     </>
 *   );
 * }
 *
 * function DashboardLayout() {
 *   return (
 *     <div className="dashboard">
 *       <Sidebar />
 *       <div className="content">
 *         <Outlet />  ← dashboard child routes render here
 *       </div>
 *     </div>
 *   );
 * }
 *
 * This is MORE powerful than v5's approach because:
 * 1. Persistent layouts (header doesn't remount on navigation)
 * 2. Co-located data loading with loaders
 * 3. Error boundaries per route segment
 */

// ─────────────────────────────────────────────
// 3. PROTECTED ROUTES — Production Pattern
// ─────────────────────────────────────────────

// Auth context (simplified)
interface AuthContextType {
  user: { id: string; name: string; role: 'admin' | 'user' | 'editor' } | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/**
 * Protected Route — redirects unauthenticated users to login
 * Preserves the intended destination so user can be redirected
 * back after successful login.
 */
function ProtectedRoute({
  children,
  redirectTo = "/login",
}: {
  children: ReactNode;
  redirectTo?: string;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading-spinner" aria-label="Loading..." />;
  }

  if (!isAuthenticated) {
    // Navigate replaces current entry so back button doesn't loop
    // state.from preserves where user wanted to go
    // return <Navigate to={redirectTo} state={{ from: location }} replace />;
    return <div>Redirecting to {redirectTo}...</div>;
  }

  return <>{children}</>;
}

/**
 * Role-Based Route — checks user permissions
 * Used for admin panels, editor dashboards, etc.
 */
function RoleRoute({
  children,
  allowedRoles,
  fallback = <div>You don't have permission to access this page.</div>,
}: {
  children: ReactNode;
  allowedRoles: string[];
  fallback?: ReactNode;
}) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

/**
 * Permission-Based Route (more granular than roles)
 *
 * Used at companies like Revolut, Monzo where permissions are granular:
 * user.permissions = ['read:transactions', 'write:transfers', 'admin:users']
 */
function PermissionRoute({
  children,
  requiredPermissions,
  requireAll = true,
}: {
  children: ReactNode;
  requiredPermissions: string[];
  requireAll?: boolean;
}) {
  const { user } = useAuth();
  // Simulating permissions check
  const userPermissions: string[] = []; // would come from user object

  const hasPermission = requireAll
    ? requiredPermissions.every((p) => userPermissions.includes(p))
    : requiredPermissions.some((p) => userPermissions.includes(p));

  if (!hasPermission) {
    return <div>Insufficient permissions</div>;
  }

  return <>{children}</>;
}

// ─────────────────────────────────────────────
// 4. ROUTE-BASED CODE SPLITTING
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you implement code splitting with routes?"
 *
 * Use React.lazy() + Suspense to load route components on demand.
 * Each route becomes a separate JS chunk, loaded only when visited.
 */

// @ts-ignore — Example imports (pages don't exist in this project)
const HomePage = lazy(() => import("./pages/Home"));
// @ts-ignore
const DashboardPage = lazy(() => import("./pages/Dashboard"));
// @ts-ignore
const SettingsPage = lazy(() => import("./pages/Settings"));
// @ts-ignore
const AdminPage = lazy(() => import("./pages/Admin"));

/**
 * Prefetching Routes (performance optimization):
 *
 * Preload the next likely route when user hovers over a link:
 *
 * function PrefetchLink({ to, children }: { to: string; children: ReactNode }) {
 *   const prefetch = useCallback(() => {
 *     // Triggers dynamic import to start loading chunk
 *     if (to === '/dashboard') import('./pages/Dashboard');
 *     if (to === '/settings') import('./pages/Settings');
 *   }, [to]);
 *
 *   return (
 *     <Link to={to} onMouseEnter={prefetch} onFocus={prefetch}>
 *       {children}
 *     </Link>
 *   );
 * }
 *
 * Advanced: Use route-based prefetching with React Router loaders
 * or Intersection Observer to prefetch when links enter viewport.
 */

// ─────────────────────────────────────────────
// 5. URL STATE MANAGEMENT
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "When should you store state in the URL?"
 *
 * Use URL state when:
 * ✅ State should be shareable (send link to someone)
 * ✅ State should survive refresh
 * ✅ State represents page/view configuration
 * ✅ Back/forward should work with the state
 *
 * Examples: search queries, filters, pagination, sort order,
 * active tabs, modal open state (debatable)
 *
 * Don't use URL for:
 * ❌ Form input values (before submission)
 * ❌ UI state like hover, focus
 * ❌ Sensitive data
 */

/**
 * Complete filter/search pattern with URL state
 */
function useURLSearchState() {
  // In a real app, use useSearchParams from react-router-dom:
  // const [searchParams, setSearchParams] = useSearchParams();

  /**
   * function ProductList() {
   *   const [searchParams, setSearchParams] = useSearchParams();
   *
   *   // Read from URL
   *   const category = searchParams.get('category') || 'all';
   *   const search = searchParams.get('q') || '';
   *   const page = Number(searchParams.get('page')) || 1;
   *   const sort = searchParams.get('sort') || 'newest';
   *
   *   // Update URL (replaces all params)
   *   const handleFilterChange = (key: string, value: string) => {
   *     setSearchParams(prev => {
   *       const next = new URLSearchParams(prev);
   *       if (value) {
   *         next.set(key, value);
   *       } else {
   *         next.delete(key);
   *       }
   *       next.set('page', '1'); // reset page on filter change
   *       return next;
   *     });
   *   };
   *
   *   // URL: /products?category=electronics&q=laptop&page=2&sort=price
   *   // → This URL is bookmarkable, shareable, survives refresh
   * }
   */
}

// ─────────────────────────────────────────────
// 6. NAVIGATION GUARDS & ROUTE TRANSITIONS
// ─────────────────────────────────────────────

/**
 * Pattern: Unsaved Changes Warning
 *
 * INTERVIEW QUESTION: "How do you prevent navigation when there are unsaved changes?"
 *
 * React Router v6 approach using useBlocker (v6.4+):
 *
 * function EditForm() {
 *   const [isDirty, setIsDirty] = useState(false);
 *
 *   // Block navigation when form has unsaved changes
 *   const blocker = useBlocker(
 *     ({ currentLocation, nextLocation }) =>
 *       isDirty && currentLocation.pathname !== nextLocation.pathname
 *   );
 *
 *   return (
 *     <>
 *       <form onChange={() => setIsDirty(true)}>
 *         {/* form fields *//*}
 *       </form>
 *
 *       {blocker.state === "blocked" && (
 *         <Modal title="Unsaved Changes">
 *           <p>You have unsaved changes. Leave anyway?</p>
 *           <button onClick={() => blocker.proceed()}>Leave</button>
 *           <button onClick={() => blocker.reset()}>Stay</button>
 *         </Modal>
 *       )}
 *     </>
 *   );
 * }
 *
 * Also handle browser back/close:
 * useEffect(() => {
 *   if (!isDirty) return;
 *   const handler = (e: BeforeUnloadEvent) => {
 *     e.preventDefault();
 *     e.returnValue = ''; // Required for Chrome
 *   };
 *   window.addEventListener('beforeunload', handler);
 *   return () => window.removeEventListener('beforeunload', handler);
 * }, [isDirty]);
 */

// ─────────────────────────────────────────────
// 7. SCROLL RESTORATION
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you handle scroll position in SPAs?"
 *
 * Problem: When navigating between pages in an SPA, the scroll
 * position doesn't reset. Also, going "back" should restore
 * the previous scroll position.
 *
 * Solution 1: ScrollRestoration component (React Router v6.4+)
 * <ScrollRestoration />  // Add inside router, handles everything
 *
 * Solution 2: Custom ScrollToTop component
 */
function ScrollToTop() {
  // const { pathname } = useLocation();
  const pathname = "/"; // placeholder

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/**
 * Solution 3: Per-route scroll management (for infinite scroll pages)
 *
 * function useScrollPosition(key: string) {
 *   useEffect(() => {
 *     const saved = sessionStorage.getItem(`scroll-${key}`);
 *     if (saved) window.scrollTo(0, parseInt(saved));
 *
 *     return () => {
 *       sessionStorage.setItem(`scroll-${key}`, String(window.scrollY));
 *     };
 *   }, [key]);
 * }
 */

// ─────────────────────────────────────────────
// 8. DATA LOADING PATTERNS (React Router v6.4+)
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "Explain React Router loaders and actions"
 *
 * Loaders: Load data BEFORE the route renders (no loading spinners!)
 * Actions: Handle form submissions (mutations)
 *
 * const router = createBrowserRouter([
 *   {
 *     path: '/products/:id',
 *     element: <ProductDetail />,
 *     loader: async ({ params }) => {
 *       const product = await fetchProduct(params.id);
 *       if (!product) throw new Response('Not Found', { status: 404 });
 *       return product;
 *     },
 *     action: async ({ request }) => {
 *       const formData = await request.formData();
 *       await updateProduct(formData);
 *       return redirect('/products');
 *     },
 *     errorElement: <ProductError />,
 *   },
 * ]);
 *
 * // In component:
 * function ProductDetail() {
 *   const product = useLoaderData() as Product;
 *   const navigation = useNavigation();
 *
 *   // navigation.state: 'idle' | 'loading' | 'submitting'
 *   if (navigation.state === 'loading') {
 *     return <Skeleton />;
 *   }
 *
 *   return <div>{product.name}</div>;
 * }
 *
 * Benefits of this pattern:
 * 1. Data fetching starts IMMEDIATELY on navigation
 * 2. No waterfall of loading → render → fetch child data
 * 3. Parallel data loading for nested routes
 * 4. Automatic error handling per route segment
 * 5. Optimistic UI with useFetcher
 */

// ─────────────────────────────────────────────
// 9. PROGRAMMATIC NAVIGATION
// ─────────────────────────────────────────────

/**
 * All navigation methods in React Router v6:
 *
 * 1. <Link to="/path">          — Declarative, for links
 * 2. <NavLink to="/path">       — Link with active state
 * 3. useNavigate()              — Imperative navigation
 * 4. <Navigate to="/path" />    — Redirect component
 * 5. redirect("/path")          — In loaders/actions
 *
 * function ExampleComponent() {
 *   const navigate = useNavigate();
 *
 *   // Navigate forward
 *   navigate('/dashboard');
 *
 *   // Navigate with state
 *   navigate('/checkout', { state: { from: 'cart' } });
 *
 *   // Replace (no back button)
 *   navigate('/login', { replace: true });
 *
 *   // Go back
 *   navigate(-1);
 *
 *   // Go forward
 *   navigate(1);
 *
 *   // Read state from previous navigation
 *   const location = useLocation();
 *   const { from } = location.state || {};
 * }
 */

// ─────────────────────────────────────────────
// 10. ADVANCED PATTERNS
// ─────────────────────────────────────────────

/**
 * Pattern: Route-Based Modal
 *
 * /users → shows user list
 * /users/123 → shows user list WITH modal overlay showing user 123
 * Refresh on /users/123 → shows full user profile page
 */
function ModalRouteExample() {
  /**
   * function UserList() {
   *   const location = useLocation();
   *   const background = location.state?.backgroundLocation;
   *
   *   return (
   *     <>
   *       <Routes location={background || location}>
   *         <Route path="/users" element={<UserGrid />} />
   *         <Route path="/users/:id" element={<UserProfile />} />
   *       </Routes>
   *
   *       {background && (
   *         <Routes>
   *           <Route path="/users/:id" element={<UserModal />} />
   *         </Routes>
   *       )}
   *     </>
   *   );
   * }
   *
   * // When opening modal:
   * <Link
   *   to={`/users/${user.id}`}
   *   state={{ backgroundLocation: location }}
   * >
   *   {user.name}
   * </Link>
   */
}

/**
 * Pattern: Breadcrumbs from Route Matches
 */
function BreadcrumbsExample() {
  /**
   * // Define breadcrumb labels in route handles
   * const router = createBrowserRouter([
   *   {
   *     path: '/',
   *     element: <Layout />,
   *     handle: { breadcrumb: 'Home' },
   *     children: [
   *       {
   *         path: 'products',
   *         element: <Products />,
   *         handle: { breadcrumb: 'Products' },
   *         children: [
   *           {
   *             path: ':id',
   *             element: <ProductDetail />,
   *             handle: { breadcrumb: (match) => match.data.name },
   *             loader: productLoader,
   *           },
   *         ],
   *       },
   *     ],
   *   },
   * ]);
   *
   * function Breadcrumbs() {
   *   const matches = useMatches();
   *   const breadcrumbs = matches
   *     .filter((m) => m.handle?.breadcrumb)
   *     .map((m) => ({
   *       label: typeof m.handle.breadcrumb === 'function'
   *         ? m.handle.breadcrumb(m)
   *         : m.handle.breadcrumb,
   *       path: m.pathname,
   *     }));
   *
   *   return (
   *     <nav aria-label="Breadcrumb">
   *       <ol>
   *         {breadcrumbs.map((crumb, i) => (
   *           <li key={crumb.path}>
   *             {i < breadcrumbs.length - 1 ? (
   *               <Link to={crumb.path}>{crumb.label}</Link>
   *             ) : (
   *               <span aria-current="page">{crumb.label}</span>
   *             )}
   *           </li>
   *         ))}
   *       </ol>
   *     </nav>
   *   );
   * }
   */
}

/**
 * Pattern: Route-Based Analytics
 */
function RouteAnalytics() {
  /**
   * function usePageTracking() {
   *   const location = useLocation();
   *
   *   useEffect(() => {
   *     // Track page view on every navigation
   *     analytics.pageView({
   *       path: location.pathname,
   *       search: location.search,
   *       title: document.title,
   *     });
   *   }, [location]);
   * }
   */
}

// ─────────────────────────────────────────────
// 11. INTERVIEW QUESTIONS — COMMON AT UK MNCs
// ─────────────────────────────────────────────

/**
 * Q: "How does React Router differ from server-side routing?"
 * A: Server-side routing returns a new HTML page for each URL.
 *    Client-side routing intercepts navigation, updates the URL
 *    via History API, and swaps React components without a full
 *    page reload. This gives faster transitions but requires
 *    handling SEO, scroll position, and initial load differently.
 *
 * Q: "How do you handle 404 pages?"
 * A: Add a catch-all route: <Route path="*" element={<NotFound />} />
 *    For API routes, check response status in loaders and throw
 *    a Response to trigger the errorElement.
 *
 * Q: "How do you implement route-level error boundaries?"
 * A: Each route can have its own errorElement in React Router v6.4+.
 *    This is scoped — if /dashboard/settings errors, the dashboard
 *    layout stays rendered and only the settings section shows error.
 *
 * Q: "How do you handle authentication redirects?"
 * A: Use a ProtectedRoute wrapper that checks auth state.
 *    Save the intended destination in location.state.from.
 *    After login, redirect to that saved destination.
 *    Use <Navigate replace /> to avoid back-button loops.
 *
 * Q: "What's the difference between Link, NavLink, and useNavigate?"
 * A: Link renders an anchor tag for declarative navigation.
 *    NavLink adds an 'active' class when the route matches (for navbars).
 *    useNavigate returns a function for imperative navigation (after
 *    form submit, timeout, conditional logic).
 *
 * Q: "How do you handle deep linking in an SPA?"
 * A: Configure the server to return index.html for all routes
 *    (fallback route). React Router then handles the URL client-side.
 *    For Nginx: try_files $uri /index.html;
 *    For Vite dev: this works out of the box.
 *
 * Q: "How do you handle route transitions/animations?"
 * A: Use libraries like framer-motion with AnimatePresence.
 *    Wrap <Outlet /> in AnimatePresence and add enter/exit
 *    animations to page components. Use useLocation().key
 *    to trigger re-animation on route change.
 */

export {
  ProtectedRoute,
  RoleRoute,
  PermissionRoute,
  ScrollToTop,
  useAuth,
};
