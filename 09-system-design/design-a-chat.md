# System Design: Real-Time Chat Application (WhatsApp/Slack)

## 1. Requirements

### Functional
- 1:1 and group messaging
- Real-time message delivery
- Message status (sent, delivered, read)
- Typing indicators
- Online/offline status
- File/image sharing
- Message search
- Emoji reactions

### Non-Functional
- < 100ms message delivery (real-time feel)
- Handle 1000s of messages per conversation
- Offline support (read cached messages)
- End-to-end encryption (privacy)
- Responsive (mobile + desktop)

## 2. High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Chat Application                        │
│                                                              │
│  ┌─────────────────┐  ┌────────────────────────────────────┐ │
│  │   Sidebar       │  │         Chat Area                  │ │
│  │  ┌───────────┐  │  │  ┌──────────────────────────────┐  │ │
│  │  │ SearchBar │  │  │  │ ChatHeader                   │  │ │
│  │  └───────────┘  │  │  │ (name, status, avatar)       │  │ │
│  │                 │  │  └──────────────────────────────┘  │ │
│  │  ┌───────────┐  │  │                                    │ │
│  │  │ ChatList  │  │  │  ┌──────────────────────────────┐  │ │
│  │  │ ┌───────┐ │  │  │  │ MessageList (virtualized)    │  │ │
│  │  │ │ Chat1 │ │  │  │  │  ┌────────────────────────┐  │  │ │
│  │  │ │ Chat2 │ │  │  │  │  │ Message (sent/received)│  │  │ │
│  │  │ │ Chat3 │ │  │  │  │  │ - text content         │  │  │ │
│  │  │ │  ...  │ │  │  │  │  │ - timestamp            │  │  │ │
│  │  │ └───────┘ │  │  │  │  │ - status (✓✓)          │  │  │ │
│  │  └───────────┘  │  │  │  └────────────────────────┘  │  │ │
│  │                 │  │  │  ... (more messages)          │  │ │
│  │  ┌───────────┐  │  │  │                               │  │ │
│  │  │ UserInfo  │  │  │  │  ┌────────────────────────┐  │  │ │
│  │  └───────────┘  │  │  │  │ TypingIndicator        │  │  │ │
│  │                 │  │  │  └────────────────────────┘  │  │ │
│  └─────────────────┘  │  └──────────────────────────────┘  │ │
│                       │                                    │ │
│                       │  ┌──────────────────────────────┐  │ │
│                       │  │ MessageInput                 │  │ │
│                       │  │ [📎] [😊] [ Type a message ] │  │ │
│                       │  └──────────────────────────────┘  │ │
│                       └────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

## 3. State Management

```typescript
// Types
interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  timestamp: number;
  replyTo?: string;
  reactions: Record<string, string[]>; // emoji → userIds
}

interface Chat {
  id: string;
  type: 'direct' | 'group';
  name: string;
  participants: string[];
  lastMessage: Message | null;
  unreadCount: number;
  typing: string[]; // userIds currently typing
}

// State shape
interface ChatState {
  chats: Record<string, Chat>;
  messages: Record<string, Message[]>; // chatId → messages
  activeChat: string | null;
  connectionStatus: 'connected' | 'connecting' | 'disconnected';
}
```

## 4. WebSocket Architecture

```typescript
// WebSocket connection manager
class ChatWebSocket {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private listeners = new Map<string, Set<Function>>();
  
  connect(token: string) {
    this.ws = new WebSocket(`wss://api.example.com/ws?token=${token}`);
    
    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.emit('connection', { status: 'connected' });
    };
    
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.emit(data.type, data.payload);
      // Types: 'new_message', 'typing', 'message_status', 'presence'
    };
    
    this.ws.onclose = () => {
      this.emit('connection', { status: 'disconnected' });
      this.reconnect(token);
    };
  }
  
  private reconnect(token: string) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;
    
    setTimeout(() => this.connect(token), delay);
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 30s (capped)
  }
  
  send(type: string, payload: unknown) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }
  
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }
  
  private emit(event: string, data: unknown) {
    this.listeners.get(event)?.forEach(cb => cb(data));
  }
}
```

## 5. Key Technical Decisions

### Message Virtualization
- Chat can have 100K+ messages
- Use `@tanstack/react-virtual` for virtualized list
- Load messages in pages (50 per page)
- Scroll to bottom on new message (if at bottom)
- "Jump to latest" button when scrolled up
- Preserve scroll position when loading older messages

### Optimistic Messages
```typescript
// When user sends a message:
// 1. Add message locally with status: 'sending'
// 2. Send via WebSocket
// 3. On ACK, update status to 'sent'
// 4. On delivery, update to 'delivered'
// 5. On read, update to 'read'

function sendMessage(chatId: string, content: string) {
  const tempId = `temp-${Date.now()}`;
  const message: Message = {
    id: tempId,
    chatId,
    senderId: currentUser.id,
    content,
    type: 'text',
    status: 'sending',
    timestamp: Date.now(),
    reactions: {},
  };
  
  // Show immediately (optimistic)
  dispatch({ type: 'ADD_MESSAGE', payload: message });
  
  // Send to server
  ws.send('new_message', {
    tempId, // Server returns this so we can match
    chatId,
    content,
  });
}

// On ACK from server:
ws.on('message_ack', ({ tempId, serverId }) => {
  dispatch({
    type: 'UPDATE_MESSAGE_ID',
    payload: { tempId, serverId, status: 'sent' },
  });
});
```

### Typing Indicators
```typescript
// Debounced typing events
function useTypingIndicator(chatId: string) {
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  const startTyping = useCallback(() => {
    ws.send('typing', { chatId, isTyping: true });
    
    // Auto-stop after 3 seconds of no input
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      ws.send('typing', { chatId, isTyping: false });
    }, 3000);
  }, [chatId]);
  
  const stopTyping = useCallback(() => {
    clearTimeout(timeoutRef.current);
    ws.send('typing', { chatId, isTyping: false });
  }, [chatId]);
  
  return { startTyping, stopTyping };
}
```

### Offline Support
```typescript
// 1. Cache messages in IndexedDB
// 2. Queue outgoing messages when offline
// 3. Sync when reconnected

const offlineQueue: Message[] = [];

function sendMessage(content: string) {
  const message = createMessage(content);
  
  if (navigator.onLine && ws.isConnected) {
    ws.send('new_message', message);
  } else {
    // Queue for later
    offlineQueue.push(message);
    // Save to IndexedDB
    db.messages.add(message);
  }
  
  // Show in UI regardless
  dispatch({ type: 'ADD_MESSAGE', payload: message });
}

// On reconnect:
ws.on('connection', ({ status }) => {
  if (status === 'connected') {
    // Flush offline queue
    offlineQueue.forEach(msg => ws.send('new_message', msg));
    offlineQueue.length = 0;
    
    // Fetch missed messages
    ws.send('sync', { since: lastSyncTimestamp });
  }
});
```

## 6. Component Breakdown

```
ChatApp
├── Sidebar
│   ├── SearchChats (with debounce)
│   ├── ChatList (virtualized for many chats)
│   │   └── ChatListItem (avatar, name, last message, unread badge, time)
│   └── UserSettings
│
├── ChatView
│   ├── ChatHeader (name, status, actions menu)
│   ├── MessageList (virtualized, infinite scroll UP)
│   │   ├── DateSeparator ("Today", "Yesterday")
│   │   ├── MessageBubble
│   │   │   ├── MessageContent (text/image/file)
│   │   │   ├── MessageMeta (time, status icons)
│   │   │   └── ReactionBar
│   │   └── SystemMessage ("User joined", "User left")
│   ├── TypingIndicator ("John is typing...")
│   └── MessageComposer
│       ├── AttachmentButton
│       ├── EmojiPicker
│       ├── TextInput (auto-resize textarea)
│       └── SendButton
│
└── Providers
    ├── WebSocketProvider (connection lifecycle)
    ├── AuthProvider
    └── ChatStateProvider (Zustand/Redux)
```

## 7. Performance Optimizations

- **Virtualized message list**: Only render visible messages (~20 at a time)
- **Image lazy loading**: Load images as they scroll into view
- **Debounced typing**: Don't send typing event on every keystroke
- **Memoized messages**: `React.memo` with message ID comparison
- **Windowed chat list**: Virtualize sidebar for users with 100+ chats
- **WebSocket heartbeat**: Keep connection alive, detect disconnects fast
- **Message batching**: Batch multiple status updates into one re-render
- **Service Worker**: Cache static assets, enable offline reading

## 8. Interview Follow-Up Questions

**Q: How do you handle message ordering?**
A: Use server-assigned timestamps + sequence numbers. Client shows messages in order. Handle clock skew with Lamport timestamps or server-authoritative ordering.

**Q: How do you handle message delivery in poor network?**
A: Queue messages locally with status 'sending'. Retry with exponential backoff. Show pending state in UI. On reconnect, sync missing messages. Use IndexedDB for persistence.

**Q: How do you scale WebSocket connections?**
A: Use a pub/sub system (Redis) behind WebSocket servers. Users connect to any server. Messages published to Redis, all servers receive and forward to relevant connected users. Sticky sessions optional.

**Q: How do you implement search across messages?**
A: Local search: IndexedDB with full-text search for cached messages. Global search: Elasticsearch on the backend, debounced search input, paginated results with message context.
