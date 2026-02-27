# System Design: Social Media Feed (Facebook/Twitter/LinkedIn)

## 1. Requirements

### Functional
- Display a scrollable feed of posts
- Each post: author, content, images, likes, comments, share
- Infinite scrolling
- Like/unlike, comment, share actions
- New post creation
- Real-time updates for new posts

### Non-Functional
- Smooth scrolling (60fps)
- Handle 10,000+ posts
- Optimistic updates (instant feedback)
- Offline support (read cached)
- Accessible (keyboard nav, screen readers)

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        Feed Page                             │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  CreatePostWidget                                      │  │
│  │  [Avatar] [What's on your mind?]  [Photo] [Post]      │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  VirtualizedFeedList                                   │  │
│  │  ┌──────────────────────────────────────────────────┐  │  │
│  │  │  FeedPost                                        │  │  │
│  │  │  ┌──────────┐                                    │  │  │
│  │  │  │PostHeader │ (avatar, name, timestamp)         │  │  │
│  │  │  ├──────────┤                                    │  │  │
│  │  │  │PostContent│ (text, images, video)             │  │  │
│  │  │  ├──────────┤                                    │  │  │
│  │  │  │PostStats  │ (likes count, comments count)     │  │  │
│  │  │  ├──────────┤                                    │  │  │
│  │  │  │PostActions│ (like, comment, share buttons)    │  │  │
│  │  │  ├──────────┤                                    │  │  │
│  │  │  │CommentList│ (expandable comments)             │  │  │
│  │  │  └──────────┘                                    │  │  │
│  │  └──────────────────────────────────────────────────┘  │  │
│  │  ┌──────────────────────┐                              │  │
│  │  │  FeedPost (next)     │                              │  │
│  │  └──────────────────────┘                              │  │
│  │  ...                                                   │  │
│  │  ┌──────────────────────┐                              │  │
│  │  │  InfiniteScrollTrigger│ ← Intersection Observer     │  │
│  │  └──────────────────────┘                              │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## 3. Data Flow

```typescript
// Types
interface Post {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  content: string;
  images: string[];
  likes: number;
  isLiked: boolean;
  comments: Comment[];
  commentCount: number;
  createdAt: string;
}

interface FeedResponse {
  posts: Post[];
  nextCursor: string | null;
  hasMore: boolean;
}
```

## 4. Key Technical Decisions

### Infinite Scroll with React Query
```typescript
function useFeed() {
  return useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: ({ pageParam }) => fetchFeed(pageParam),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 2 * 60 * 1000,
  });
}
```

### Virtualization for Performance
- Only render visible posts (react-window or @tanstack/virtual)
- Each post has variable height → use `VariableSizeList`
- Measure actual rendered height and cache it

### Optimistic Updates
```typescript
// When user likes a post, update UI immediately
// then sync with server in background
const likeMutation = useMutation({
  mutationFn: (postId) => api.likePost(postId),
  onMutate: async (postId) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries(['feed']);
    
    // Snapshot previous value
    const prev = queryClient.getQueryData(['feed']);
    
    // Optimistically update
    queryClient.setQueryData(['feed'], (old) => ({
      ...old,
      posts: old.posts.map(p => 
        p.id === postId ? { ...p, isLiked: true, likes: p.likes + 1 } : p
      ),
    }));
    
    return { prev };
  },
  onError: (err, postId, context) => {
    // Rollback on error
    queryClient.setQueryData(['feed'], context.prev);
  },
});
```

### Real-time Updates
- WebSocket connection for new posts
- Prepend new posts to feed or show "X new posts" button
- Don't auto-scroll — let user decide when to see new content

## 5. Performance Optimizations

- Virtualized list (only render ~10 posts at a time)
- Image lazy loading (`loading="lazy"`)
- Debounced scroll handler
- Memoize post components (`React.memo`)
- Prefetch next page when user is near bottom
- Skeleton loading states
- Progressive image loading (blur → full)
