/**
 * ============================================================
 *  12A — React Query (TanStack Query) Deep Dive
 * ============================================================
 *
 * The industry-standard library for server state management.
 *
 * Key Concepts:
 * ─────────────
 * 1. Queries  — read data  (useQuery, useInfiniteQuery)
 * 2. Mutations — write data (useMutation)
 * 3. Cache    — automatic, configurable, normalized
 * 4. Devtools — inspect cache state in real time
 */

import { 
  useQuery, 
  useMutation, 
  useQueryClient,
  useInfiniteQuery,
  QueryClient, 
  QueryClientProvider,
  keepPreviousData,
} from '@tanstack/react-query';
import React, { useState, Suspense } from 'react';

// ─── Types ──────────────────────────────────────────────────

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  createdAt: string;
  likes: number;
}

interface PaginatedResponse<T> {
  data: T[];
  nextPage: number | null;
  totalPages: number;
  totalCount: number;
}

interface CreatePostDTO {
  title: string;
  content: string;
}

// ─── API Layer (mock) ───────────────────────────────────────

const API_BASE = '/api';

async function fetchUser(userId: string): Promise<User> {
  const res = await fetch(`${API_BASE}/users/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

async function fetchPosts(page: number, limit = 10): Promise<PaginatedResponse<Post>> {
  const res = await fetch(`${API_BASE}/posts?page=${page}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}

async function fetchPostsByUser(userId: string): Promise<Post[]> {
  const res = await fetch(`${API_BASE}/users/${userId}/posts`);
  if (!res.ok) throw new Error('Failed to fetch user posts');
  return res.json();
}

async function createPost(data: CreatePostDTO): Promise<Post> {
  const res = await fetch(`${API_BASE}/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

async function likePost(postId: string): Promise<Post> {
  const res = await fetch(`${API_BASE}/posts/${postId}/like`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to like post');
  return res.json();
}

async function deletePost(postId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/posts/${postId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete post');
}

// ═══════════════════════════════════════════════════════════
// 1. QUERY CLIENT SETUP
// ═══════════════════════════════════════════════════════════

/**
 * QueryClient is the brain of React Query.
 * Configure default behaviors for all queries and mutations.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is "fresh" for 5 minutes (won't refetch during this time)
      staleTime: 5 * 60 * 1000,
      
      // Garbage-collect unused queries after 10 minutes
      gcTime: 10 * 60 * 1000,
      
      // Retry failed queries up to 3 times
      retry: 3,
      
      // Exponential backoff: 1s, 2s, 4s
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      
      // Refetch when window regains focus
      refetchOnWindowFocus: true,
      
      // Don't refetch when component remounts if data is fresh
      refetchOnMount: true,
    },
    mutations: {
      // Retry mutations once on failure
      retry: 1,
    },
  },
});

/**
 * Wrap your app with QueryClientProvider
 */
export function AppWithQueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. BASIC QUERIES
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Query Keys
 * ──────────────────────
 * Query keys uniquely identify your data in the cache.
 * They are arrays — React Query uses structural comparison.
 * 
 *   ['users']                  → all users
 *   ['users', userId]          → one user
 *   ['users', userId, 'posts'] → posts by user
 *   ['posts', { page, sort }]  → paginated & sorted posts
 */

// Best Practice: Define query key factories
export const queryKeys = {
  users: {
    all: ['users'] as const,
    detail: (id: string) => ['users', id] as const,
    posts: (id: string) => ['users', id, 'posts'] as const,
  },
  posts: {
    all: ['posts'] as const,
    list: (filters: { page: number; sort?: string }) => ['posts', filters] as const,
    detail: (id: string) => ['posts', id] as const,
  },
} as const;

/**
 * Basic Query Example
 */
export function UserProfile({ userId }: { userId: string }) {
  const { 
    data: user,
    isLoading,          // First load, no cached data
    isFetching,         // Any fetch (including background refetch)
    isError,
    error,
    isStale,            // Data is older than staleTime
    isPlaceholderData,  // Using placeholder while real data loads
    refetch,            // Manually trigger refetch
  } = useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => fetchUser(userId),
    
    // Only fetch when userId is truthy
    enabled: !!userId,
    
    // Show stale data instantly, refetch in background
    staleTime: 5 * 60 * 1000,
  });

  if (isLoading) return <UserSkeleton />;
  if (isError) return <ErrorDisplay error={error} retry={refetch} />;
  if (!user) return null;

  return (
    <div className="user-profile">
      {isFetching && <RefetchIndicator />}
      <img src={user.avatar} alt={user.name} />
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      {isStale && <span className="stale-badge">Stale data</span>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. DEPENDENT (SERIAL) QUERIES
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Dependent Queries
 * ────────────────────────────
 * When one query depends on the result of another.
 * Use `enabled` to control when the dependent query fires.
 * 
 *  Query A: fetch user       → runs immediately
 *  Query B: fetch user posts → waits for user.id
 */
export function UserProfileWithPosts({ userId }: { userId: string }) {
  // Query 1: Get user
  const { data: user } = useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => fetchUser(userId),
  });

  // Query 2: Get user's posts (depends on Query 1)
  const { data: posts, isLoading: postsLoading } = useQuery({
    queryKey: queryKeys.users.posts(userId),
    queryFn: () => fetchPostsByUser(user!.id),
    enabled: !!user?.id,  // Only run when user data is available
  });

  return (
    <div>
      {user && <h2>{user.name}'s Posts</h2>}
      {postsLoading ? (
        <PostListSkeleton />
      ) : (
        posts?.map(post => <PostCard key={post.id} post={post} />)
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 4. PARALLEL QUERIES
// ═══════════════════════════════════════════════════════════

/**
 * Multiple independent queries in one component.
 * They fire simultaneously — no wasted time.
 */
export function Dashboard() {
  const userQuery = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => fetchUser('me'),
  });

  const postsQuery = useQuery({
    queryKey: queryKeys.posts.list({ page: 1 }),
    queryFn: () => fetchPosts(1),
  });

  // Both load in parallel
  const isLoading = userQuery.isLoading || postsQuery.isLoading;

  if (isLoading) return <DashboardSkeleton />;

  return (
    <div>
      <WelcomeBanner user={userQuery.data!} />
      <RecentPosts posts={postsQuery.data!.data} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 5. MUTATIONS
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Mutations
 * ───────────────────
 * For creating, updating, or deleting data.
 * 
 * Key features:
 * - Automatic cache invalidation
 * - Optimistic updates
 * - Rollback on error
 * - onMutate, onSuccess, onError, onSettled callbacks
 */

export function CreatePostForm() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: createPost,
    
    onSuccess: (newPost) => {
      // Invalidate & refetch post lists
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      
      // Or add the new post to cache directly (avoid refetch)
      queryClient.setQueryData<PaginatedResponse<Post>>(
        queryKeys.posts.list({ page: 1 }),
        (old) => old ? {
          ...old,
          data: [newPost, ...old.data],
          totalCount: old.totalCount + 1,
        } : undefined
      );
      
      // Reset form
      setTitle('');
      setContent('');
    },
    
    onError: (error) => {
      console.error('Failed to create post:', error);
      // Show toast notification
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ title, content });
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Post title"
        disabled={createMutation.isPending}
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Post content"
        disabled={createMutation.isPending}
      />
      <button type="submit" disabled={createMutation.isPending}>
        {createMutation.isPending ? 'Creating...' : 'Create Post'}
      </button>
      {createMutation.isError && (
        <p className="error">Failed: {createMutation.error.message}</p>
      )}
    </form>
  );
}

// ═══════════════════════════════════════════════════════════
// 6. OPTIMISTIC UPDATES
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Optimistic Updates
 * ─────────────────────────────
 * Update the UI immediately (assume success), rollback on error.
 * 
 * Timeline:
 *   User clicks "Like" → UI updates instantly → API call in background
 *     ✅ Success → do nothing (UI already correct)
 *     ❌ Failure → rollback to previous state
 */
export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: likePost,
    
    // 1. Before the mutation fires
    onMutate: async (postId: string) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.all });
      
      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData(queryKeys.posts.list({ page: 1 }));
      
      // Optimistically update the cache
      queryClient.setQueryData<PaginatedResponse<Post>>(
        queryKeys.posts.list({ page: 1 }),
        (old) => old ? {
          ...old,
          data: old.data.map(post =>
            post.id === postId 
              ? { ...post, likes: post.likes + 1 }
              : post
          ),
        } : undefined
      );
      
      // Return context with the snapshotted value
      return { previousPosts };
    },
    
    // 2. If the mutation fails, roll back
    onError: (_err, _postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(
          queryKeys.posts.list({ page: 1 }),
          context.previousPosts
        );
      }
    },
    
    // 3. Always refetch after error or success to sync with server
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}

/**
 * Optimistic Delete
 */
export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePost,
    
    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.posts.all });
      
      const previousPosts = queryClient.getQueryData(queryKeys.posts.list({ page: 1 }));
      
      // Remove the post optimistically
      queryClient.setQueryData<PaginatedResponse<Post>>(
        queryKeys.posts.list({ page: 1 }),
        (old) => old ? {
          ...old,
          data: old.data.filter(post => post.id !== postId),
          totalCount: old.totalCount - 1,
        } : undefined
      );
      
      return { previousPosts };
    },
    
    onError: (_err, _postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(
          queryKeys.posts.list({ page: 1 }),
          context.previousPosts
        );
      }
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}

// ═══════════════════════════════════════════════════════════
// 7. INFINITE QUERIES (INFINITE SCROLL / LOAD MORE)
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Infinite Queries
 * ──────────────────────────
 * For paginated data that accumulates (infinite scroll).
 * 
 * Cache structure:
 *   { pages: [page1Data, page2Data, ...], pageParams: [1, 2, ...] }
 */
export function InfinitePostList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['posts', 'infinite'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    
    // Optionally get previous pages too (bi-directional)
    // getPreviousPageParam: (firstPage) => firstPage.prevPage,
  });

  if (isLoading) return <PostListSkeleton />;
  if (isError) return <ErrorDisplay error={error} />;

  const allPosts = data?.pages.flatMap(page => page.data) ?? [];

  return (
    <div>
      {allPosts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
      
      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading more...' : 'Load More'}
        </button>
      )}
    </div>
  );
}

/**
 * Intersection Observer for auto-loading
 */
export function InfiniteScrollWithObserver() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['posts', 'infinite'],
    queryFn: ({ pageParam }) => fetchPosts(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });

  const observerRef = React.useRef<IntersectionObserver | null>(null);
  const loadMoreRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      
      observerRef.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      
      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  const allPosts = data?.pages.flatMap(page => page.data) ?? [];

  return (
    <div>
      {allPosts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
      
      {/* Sentinel element — triggers load when scrolled into view */}
      <div ref={loadMoreRef} style={{ height: 20 }} />
      
      {isFetchingNextPage && <LoadingSpinner />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 8. PAGINATION WITH PLACEHOLDER DATA
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Paginated Queries with keepPreviousData
 * ──────────────────────────────────────────────────
 * When navigating pages, show the old page's data while
 * the new page loads. Prevents layout shift.
 */
export function PaginatedPosts() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: queryKeys.posts.list({ page }),
    queryFn: () => fetchPosts(page),
    placeholderData: keepPreviousData,  // Show old data while loading new page
  });

  return (
    <div style={{ opacity: isPlaceholderData ? 0.5 : 1 }}>
      {isLoading ? (
        <PostListSkeleton />
      ) : (
        data?.data.map(post => <PostCard key={post.id} post={post} />)
      )}
      
      <div className="pagination">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
        >
          Previous
        </button>
        
        <span>Page {page} of {data?.totalPages}</span>
        
        <button
          onClick={() => setPage(p => p + 1)}
          disabled={isPlaceholderData || !data?.nextPage}
        >
          Next
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 9. PREFETCHING
// ═══════════════════════════════════════════════════════════

/**
 * CONCEPT: Prefetching
 * ─────────────────────
 * Load data BEFORE the user needs it.
 * 
 * Strategies:
 * - On hover: prefetch when cursor enters a link
 * - On mount: prefetch data for likely next views
 * - On page load: prefetch next page of paginated data
 */

export function PostLink({ postId }: { postId: string }) {
  const queryClient = useQueryClient();

  const prefetch = () => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.posts.detail(postId),
      queryFn: () => fetch(`/api/posts/${postId}`).then(r => r.json()),
      staleTime: 5 * 60 * 1000,
    });
  };

  return (
    <a
      href={`/posts/${postId}`}
      onMouseEnter={prefetch}  // Prefetch on hover
      onFocus={prefetch}       // Prefetch on focus (keyboard nav)
    >
      View Post
    </a>
  );
}

/**
 * Prefetch next page of data
 */
export function usePrefetchNextPage(currentPage: number, totalPages: number) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (currentPage < totalPages) {
      queryClient.prefetchQuery({
        queryKey: queryKeys.posts.list({ page: currentPage + 1 }),
        queryFn: () => fetchPosts(currentPage + 1),
      });
    }
  }, [currentPage, totalPages, queryClient]);
}

// ═══════════════════════════════════════════════════════════
// 10. POLLING & REAL-TIME
// ═══════════════════════════════════════════════════════════

/**
 * Polling: refetch at regular intervals
 */
export function LiveNotifications() {
  const { data: notifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetch('/api/notifications').then(r => r.json()),
    refetchInterval: 30_000,                // Poll every 30 seconds
    refetchIntervalInBackground: false,     // Stop polling when tab is hidden
  });

  return (
    <div>
      {notifications?.map((n: { id: string; message: string }) => (
        <div key={n.id}>{n.message}</div>
      ))}
    </div>
  );
}

/**
 * WebSocket + React Query: Real-time cache updates
 */
export function useRealtimeUpdates() {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    const ws = new WebSocket('wss://api.example.com/ws');

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);

      switch (message.type) {
        case 'POST_CREATED':
          queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
          break;

        case 'POST_UPDATED':
          // Update specific post in cache
          queryClient.setQueryData(
            queryKeys.posts.detail(message.data.id),
            message.data
          );
          break;

        case 'POST_DELETED':
          // Remove from cache
          queryClient.removeQueries({
            queryKey: queryKeys.posts.detail(message.data.id),
          });
          queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
          break;
      }
    };

    return () => ws.close();
  }, [queryClient]);
}

// ═══════════════════════════════════════════════════════════
// 11. CUSTOM HOOKS — CLEAN ABSTRACTION
// ═══════════════════════════════════════════════════════════

/**
 * Best Practice: Wrap React Query in custom hooks.
 * Components never import useQuery directly.
 * 
 * Benefits:
 * - Single source of truth for query config
 * - Easy to test (mock the hook)
 * - Easy to swap implementation (React Query → SWR)
 */

// hooks/useUser.ts
export function useUser(userId: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => fetchUser(userId),
    enabled: !!userId,
    staleTime: 10 * 60 * 1000,
  });
}

// hooks/usePosts.ts
export function usePosts(page = 1) {
  return useQuery({
    queryKey: queryKeys.posts.list({ page }),
    queryFn: () => fetchPosts(page),
    placeholderData: keepPreviousData,
  });
}

// hooks/useCreatePost.ts
export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}

// ═══════════════════════════════════════════════════════════
// PLACEHOLDER COMPONENTS (for type safety)
// ═══════════════════════════════════════════════════════════

function UserSkeleton() { return <div>Loading user...</div>; }
function PostListSkeleton() { return <div>Loading posts...</div>; }
function DashboardSkeleton() { return <div>Loading dashboard...</div>; }
function LoadingSpinner() { return <div>Loading...</div>; }
function RefetchIndicator() { return <div className="refetch-indicator" />; }

function ErrorDisplay({ error, retry }: { error: Error; retry?: () => void }) {
  return (
    <div className="error">
      <p>{error.message}</p>
      {retry && <button onClick={retry}>Retry</button>}
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  return (
    <article>
      <h3>{post.title}</h3>
      <p>{post.content}</p>
      <span>♥ {post.likes}</span>
    </article>
  );
}

function WelcomeBanner({ user }: { user: User }) {
  return <h1>Welcome, {user.name}!</h1>;
}

function RecentPosts({ posts }: { posts: Post[] }) {
  return (
    <div>
      {posts.map(post => <PostCard key={post.id} post={post} />)}
    </div>
  );
}
