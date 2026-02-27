/**
 * ============================================================
 *  06B — Higher-Order Components (HOCs)
 * ============================================================
 *
 * A HOC is a function that takes a component and returns
 * a new enhanced component.
 *
 *   const Enhanced = withSomething(BaseComponent)
 *
 * Historical context: HOCs were THE pattern before hooks.
 * Still used in some codebases and libraries.
 */

import React, { useState, useEffect, ComponentType } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. BASIC HOC PATTERN
// ═══════════════════════════════════════════════════════════

/**
 * withLoading — adds loading state to any component
 */
interface WithLoadingProps {
  isLoading: boolean;
}

function withLoading<P extends object>(
  WrappedComponent: ComponentType<P>
): ComponentType<P & WithLoadingProps> {
  return function WithLoadingComponent({ isLoading, ...props }: P & WithLoadingProps) {
    if (isLoading) {
      return <div className="loading-spinner">Loading...</div>;
    }
    return <WrappedComponent {...(props as P)} />;
  };
}

// Usage:
function UserList({ users }: { users: string[] }) {
  return (
    <ul>
      {users.map(u => <li key={u}>{u}</li>)}
    </ul>
  );
}

const UserListWithLoading = withLoading(UserList);
// <UserListWithLoading isLoading={true} users={[]} />

// ═══════════════════════════════════════════════════════════
// 2. DATA FETCHING HOC
// ═══════════════════════════════════════════════════════════

interface WithDataProps<T> {
  data: T;
}

function withData<T, P extends WithDataProps<T>>(
  WrappedComponent: ComponentType<P>,
  fetchFn: () => Promise<T>
): ComponentType<Omit<P, 'data'>> {
  return function WithDataComponent(props: Omit<P, 'data'>) {
    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
      fetchFn()
        .then(setData)
        .catch(setError)
        .finally(() => setLoading(false));
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;
    if (!data) return null;

    return <WrappedComponent {...(props as any)} data={data} />;
  };
}

// ═══════════════════════════════════════════════════════════
// 3. AUTHENTICATION HOC
// ═══════════════════════════════════════════════════════════

interface WithAuthProps {
  user: { name: string; role: string } | null;
}

function withAuth<P extends WithAuthProps>(
  WrappedComponent: ComponentType<P>,
  requiredRole?: string
): ComponentType<Omit<P, 'user'>> {
  return function WithAuthComponent(props: Omit<P, 'user'>) {
    // In real app, get from auth context
    const user = { name: 'John', role: 'admin' };

    if (!user) {
      return <div>Please log in</div>;
    }

    if (requiredRole && user.role !== requiredRole) {
      return <div>Access denied</div>;
    }

    return <WrappedComponent {...(props as any)} user={user} />;
  };
}

// Usage:
function AdminPanel({ user }: WithAuthProps) {
  return <div>Welcome, {user?.name}! (Admin Panel)</div>;
}

const ProtectedAdminPanel = withAuth(AdminPanel, 'admin');

// ═══════════════════════════════════════════════════════════
// 4. PROBLEMS WITH HOCs (Why Hooks Won)
// ═══════════════════════════════════════════════════════════

/**
 * Problem 1: Wrapper Hell
 * ────────────────────────
 * Multiple HOCs create deeply nested component trees:
 * 
 *   export default withRouter(
 *     withAuth(
 *       withTheme(
 *         withLoading(
 *           MyComponent
 *         )
 *       )
 *     )
 *   )
 * 
 * With hooks:
 *   function MyComponent() {
 *     const router = useRouter();
 *     const auth = useAuth();
 *     const theme = useTheme();
 *     const loading = useLoading();
 *   }
 * 
 * Problem 2: Prop Collision
 * ──────────────────────────
 * Two HOCs might inject the same prop name (e.g., "data").
 * Hooks use explicit variable names — no collision.
 * 
 * Problem 3: Static Composition
 * ──────────────────────────────
 * HOCs are composed at module level, not inside render.
 * Hooks compose dynamically based on conditions.
 * 
 * Problem 4: Indirection
 * ────────────────────────
 * It's hard to tell where props come from when a component
 * is wrapped by multiple HOCs.
 */

// ═══════════════════════════════════════════════════════════
// 5. HOC → HOOK MIGRATION EXAMPLE
// ═══════════════════════════════════════════════════════════

/**
 * HOC version (old):
 */
function withWindowSize<P extends { windowSize: { width: number; height: number } }>(
  WrappedComponent: ComponentType<P>
): ComponentType<Omit<P, 'windowSize'>> {
  return function WithWindowSizeComponent(props: Omit<P, 'windowSize'>) {
    const [windowSize, setWindowSize] = useState({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    useEffect(() => {
      const handleResize = () => {
        setWindowSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    return <WrappedComponent {...(props as any)} windowSize={windowSize} />;
  };
}

/**
 * Hook version (modern — preferred):
 */
function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

// Clean usage:
function ResponsiveComponent() {
  const { width, height } = useWindowSize();
  return <div>{width} x {height}</div>;
}

export { withLoading, withData, withAuth, withWindowSize, useWindowSize };
