# 📖 Routing & Navigation

> React Router patterns for single-page applications.

## Route Architecture

```
┌─────────────────────────────────────────────────┐
│                   App Routes                     │
│                                                  │
│  / ──────────────────────▶ Home (public)         │
│  /login ─────────────────▶ Login (public)        │
│  /signup ────────────────▶ Signup (public)       │
│                                                  │
│  /dashboard ─────────────▶ Dashboard (protected) │
│  /dashboard/settings ────▶ Settings (protected)  │
│  /dashboard/profile ─────▶ Profile (protected)   │
│                                                  │
│  /admin ─────────────────▶ Admin (role-based)    │
│  /admin/users ───────────▶ UserMgmt (admin only) │
│                                                  │
│  * ──────────────────────▶ 404 Not Found         │
└─────────────────────────────────────────────────┘
```

## Key Patterns

### Protected Route
```tsx
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingSpinner />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

// Usage
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

### Role-Based Route
```tsx
function RoleRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles: string[];
}) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
```

### Lazy-Loaded Routes
```tsx
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

### URL State Management
```tsx
// Use URL params for shareable state (filters, pagination)
function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';
  const page = Number(searchParams.get('page')) || 1;
  const sort = searchParams.get('sort') || 'newest';

  const handleFilterChange = (newCategory: string) => {
    setSearchParams({ category: newCategory, page: '1', sort });
  };

  // URL: /products?category=electronics&page=2&sort=price
}
```
