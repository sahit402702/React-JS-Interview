# 📖 API & Data Fetching

> Patterns for fetching, caching, and managing server state in React.

## Data Fetching Evolution

```
Level 1: useEffect + fetch        (manual, verbose, error-prone)
Level 2: Custom useFetch hook     (reusable, still manual caching)
Level 3: React Query / SWR        (caching, dedup, background refetch)
Level 4: Server Components (RSC)  (fetch on server, zero client JS)
```

## React Query (TanStack Query) — The Standard

### Basic Query
```tsx
function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['user', userId],       // Cache key
    queryFn: () => fetchUser(userId),  // Fetch function
    staleTime: 5 * 60 * 1000,        // Consider fresh for 5 min
    gcTime: 10 * 60 * 1000,          // Keep in cache for 10 min
    retry: 2,                         // Retry failed requests
  });

  if (isLoading) return <Skeleton />;
  if (error) return <ErrorMessage error={error} />;
  return <div>{data.name}</div>;
}
```

### Mutations with Optimistic Updates
```tsx
function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileDTO) => api.updateProfile(data),
    
    // Optimistic update
    onMutate: async (newData) => {
      await queryClient.cancelQueries({ queryKey: ['profile'] });
      const previous = queryClient.getQueryData(['profile']);
      queryClient.setQueryData(['profile'], (old) => ({ ...old, ...newData }));
      return { previous };
    },
    
    onError: (err, newData, context) => {
      queryClient.setQueryData(['profile'], context.previous);
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
```

### Infinite Query (Pagination)
```tsx
function useInfinitePosts() {
  return useInfiniteQuery({
    queryKey: ['posts'],
    queryFn: ({ pageParam = 1 }) => fetchPosts(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
    initialPageParam: 1,
  });
}
```

## API Client Architecture

```typescript
// Typed API client with interceptors
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add auth token
    const token = localStorage.getItem('token');
    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      // Handle token refresh or redirect to login
      throw new UnauthorizedError();
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ApiError(response.status, error.message || 'Request failed');
    }

    return response.json();
  }

  get<T>(endpoint: string) { return this.request<T>(endpoint); }
  post<T>(endpoint: string, data: unknown) {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  put<T>(endpoint: string, data: unknown) {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  delete<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient(import.meta.env.VITE_API_URL);
```

## Error Handling Patterns

```tsx
// Centralized error handling
function useApiError() {
  return useCallback((error: unknown) => {
    if (error instanceof UnauthorizedError) {
      // Redirect to login
      window.location.href = '/login';
    } else if (error instanceof NetworkError) {
      toast.error('Network error. Check your connection.');
    } else if (error instanceof ApiError) {
      toast.error(error.message);
    } else {
      toast.error('Something went wrong');
      console.error(error);
    }
  }, []);
}
```
