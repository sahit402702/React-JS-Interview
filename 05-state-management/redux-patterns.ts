/**
 * ============================================
 * REDUX PATTERNS — State Management
 * ============================================
 *
 * Redux Toolkit patterns commonly asked in
 * senior interviews at UK MNCs (Barclays, HSBC,
 * Sky, Revolut, etc.)
 *
 * Note: This file uses Redux Toolkit patterns
 * conceptually. In a real project you'd install
 * @reduxjs/toolkit and react-redux.
 */

// ─────────────────────────────────────────────
// 1. REDUX CORE CONCEPTS
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "Explain the Redux data flow"
 *
 * ┌──────────┐     dispatch()     ┌──────────┐
 * │   View   │ ─────────────────▶ │  Action  │
 * │(Component│                    │ {type,    │
 * │          │                    │  payload} │
 * └──────────┘                    └────┬─────┘
 *      ▲                               │
 *      │                               ▼
 *      │                         ┌──────────┐
 *      │   useSelector()        │  Reducer  │
 *      │                         │ (state,   │
 *      │                         │  action)  │
 *      │                         │  => state │
 *      │                         └────┬─────┘
 *      │                               │
 *      │                               ▼
 *      │                         ┌──────────┐
 *      └─────────────────────────│   Store  │
 *                                │ (single  │
 *                                │  source) │
 *                                └──────────┘
 *
 * Three Principles:
 * 1. Single source of truth (one store)
 * 2. State is read-only (only change via actions)
 * 3. Changes are made with pure functions (reducers)
 */

// ─────────────────────────────────────────────
// 2. REDUX TOOLKIT — Modern Redux (Slice Pattern)
// ─────────────────────────────────────────────

/**
 * Redux Toolkit (RTK) is the official, recommended way
 * to use Redux. It eliminates boilerplate.
 *
 * createSlice auto-generates:
 * - Action creators
 * - Action types
 * - Reducer (with Immer for "mutable" syntax)
 */

// Simulating RTK types for this educational file
interface PayloadAction<T = void> {
  type: string;
  payload: T;
}

// ── Slice Example: Auth ──
interface AuthState {
  user: { id: string; name: string; email: string; role: string } | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

const authInitialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
};

/**
 * In real code:
 *
 * const authSlice = createSlice({
 *   name: 'auth',
 *   initialState: authInitialState,
 *   reducers: {
 *     // Immer lets you write "mutating" code that's actually immutable
 *     loginStart(state) {
 *       state.isLoading = true;
 *       state.error = null;
 *     },
 *     loginSuccess(state, action: PayloadAction<{ user: User; token: string }>) {
 *       state.isLoading = false;
 *       state.user = action.payload.user;
 *       state.token = action.payload.token;
 *     },
 *     loginFailure(state, action: PayloadAction<string>) {
 *       state.isLoading = false;
 *       state.error = action.payload;
 *     },
 *     logout(state) {
 *       state.user = null;
 *       state.token = null;
 *     },
 *   },
 * });
 *
 * export const { loginStart, loginSuccess, loginFailure, logout } = authSlice.actions;
 * export default authSlice.reducer;
 */

// ── Slice Example: Shopping Cart ──
interface CartState {
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  discount: number;
}

/**
 * const cartSlice = createSlice({
 *   name: 'cart',
 *   initialState: { items: [], discount: 0 } as CartState,
 *   reducers: {
 *     addItem(state, action: PayloadAction<{ id: string; name: string; price: number }>) {
 *       const existing = state.items.find(i => i.id === action.payload.id);
 *       if (existing) {
 *         existing.quantity += 1;  // Immer makes this safe!
 *       } else {
 *         state.items.push({ ...action.payload, quantity: 1 });
 *       }
 *     },
 *     removeItem(state, action: PayloadAction<string>) {
 *       state.items = state.items.filter(i => i.id !== action.payload);
 *     },
 *     updateQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
 *       const item = state.items.find(i => i.id === action.payload.id);
 *       if (item) {
 *         item.quantity = Math.max(0, action.payload.quantity);
 *       }
 *     },
 *     clearCart(state) {
 *       state.items = [];
 *       state.discount = 0;
 *     },
 *     applyDiscount(state, action: PayloadAction<number>) {
 *       state.discount = action.payload;
 *     },
 *   },
 * });
 */

// ─────────────────────────────────────────────
// 3. ASYNC ACTIONS — createAsyncThunk
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "How do you handle async operations in Redux?"
 *
 * createAsyncThunk generates three action types automatically:
 * - pending: 'auth/login/pending'
 * - fulfilled: 'auth/login/fulfilled'
 * - rejected: 'auth/login/rejected'
 *
 * const loginThunk = createAsyncThunk(
 *   'auth/login',
 *   async (credentials: { email: string; password: string }, { rejectWithValue }) => {
 *     try {
 *       const response = await fetch('/api/login', {
 *         method: 'POST',
 *         headers: { 'Content-Type': 'application/json' },
 *         body: JSON.stringify(credentials),
 *       });
 *
 *       if (!response.ok) {
 *         const error = await response.json();
 *         return rejectWithValue(error.message);
 *       }
 *
 *       return response.json(); // { user, token }
 *     } catch (err) {
 *       return rejectWithValue('Network error');
 *     }
 *   }
 * );
 *
 * // Handle in slice:
 * const authSlice = createSlice({
 *   name: 'auth',
 *   initialState: authInitialState,
 *   reducers: { ... },
 *   extraReducers: (builder) => {
 *     builder
 *       .addCase(loginThunk.pending, (state) => {
 *         state.isLoading = true;
 *         state.error = null;
 *       })
 *       .addCase(loginThunk.fulfilled, (state, action) => {
 *         state.isLoading = false;
 *         state.user = action.payload.user;
 *         state.token = action.payload.token;
 *       })
 *       .addCase(loginThunk.rejected, (state, action) => {
 *         state.isLoading = false;
 *         state.error = action.payload as string;
 *       });
 *   },
 * });
 *
 * // Dispatch in component:
 * const dispatch = useAppDispatch();
 * dispatch(loginThunk({ email, password }));
 */

// ─────────────────────────────────────────────
// 4. SELECTORS — Deriving State
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What are selectors and why are they important?"
 *
 * Selectors derive data from state. They prevent unnecessary
 * re-renders and centralize data transformation logic.
 *
 * const selectCartItems = (state: RootState) => state.cart.items;
 * const selectCartTotal = (state: RootState) =>
 *   state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
 *
 * // Memoized selector with createSelector (from Reselect)
 * const selectCartSummary = createSelector(
 *   [selectCartItems, (state: RootState) => state.cart.discount],
 *   (items, discount) => {
 *     const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
 *     const discountAmount = subtotal * (discount / 100);
 *     return {
 *       itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
 *       subtotal,
 *       discount: discountAmount,
 *       total: subtotal - discountAmount,
 *     };
 *   }
 * );
 *
 * // Usage in component:
 * function CartTotal() {
 *   const { subtotal, discount, total } = useSelector(selectCartSummary);
 *   // Only re-renders when items or discount ACTUALLY change
 * }
 *
 * INTERVIEW QUESTION: "Why use createSelector?"
 * ANSWER: createSelector memoizes the result. If input selectors
 * return the same values, the output function doesn't re-run.
 * This prevents re-renders caused by new object references.
 */

// ─────────────────────────────────────────────
// 5. STORE SETUP — configureStore
// ─────────────────────────────────────────────

/**
 * const store = configureStore({
 *   reducer: {
 *     auth: authReducer,
 *     cart: cartReducer,
 *     products: productsReducer,
 *   },
 *   middleware: (getDefaultMiddleware) =>
 *     getDefaultMiddleware({
 *       serializableCheck: {
 *         // Ignore non-serializable values in specific paths
 *         ignoredActions: ['persist/PERSIST'],
 *       },
 *     }).concat(logger, analyticsMiddleware),
 *   devTools: process.env.NODE_ENV !== 'production',
 * });
 *
 * // Infer types from store
 * export type RootState = ReturnType<typeof store.getState>;
 * export type AppDispatch = typeof store.dispatch;
 *
 * // Typed hooks (use these instead of plain useSelector/useDispatch)
 * export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
 * export const useAppDispatch = () => useDispatch<AppDispatch>();
 */

// ─────────────────────────────────────────────
// 6. RTK QUERY — Data Fetching & Caching
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "What is RTK Query?"
 *
 * RTK Query is Redux Toolkit's data fetching solution.
 * It's similar to React Query but built into Redux.
 *
 * const api = createApi({
 *   reducerPath: 'api',
 *   baseQuery: fetchBaseQuery({
 *     baseUrl: '/api',
 *     prepareHeaders: (headers, { getState }) => {
 *       const token = (getState() as RootState).auth.token;
 *       if (token) headers.set('Authorization', `Bearer ${token}`);
 *       return headers;
 *     },
 *   }),
 *   tagTypes: ['User', 'Product'],
 *   endpoints: (builder) => ({
 *     getUsers: builder.query<User[], void>({
 *       query: () => '/users',
 *       providesTags: ['User'],
 *     }),
 *     getUserById: builder.query<User, string>({
 *       query: (id) => `/users/${id}`,
 *       providesTags: (result, error, id) => [{ type: 'User', id }],
 *     }),
 *     createUser: builder.mutation<User, Partial<User>>({
 *       query: (body) => ({
 *         url: '/users',
 *         method: 'POST',
 *         body,
 *       }),
 *       invalidatesTags: ['User'], // Refetches getUsers
 *     }),
 *   }),
 * });
 *
 * // Auto-generated hooks:
 * export const {
 *   useGetUsersQuery,
 *   useGetUserByIdQuery,
 *   useCreateUserMutation,
 * } = api;
 *
 * // Usage:
 * function UserList() {
 *   const { data: users, isLoading, error } = useGetUsersQuery();
 *   const [createUser, { isLoading: isCreating }] = useCreateUserMutation();
 *
 *   if (isLoading) return <Spinner />;
 *   if (error) return <Error />;
 *
 *   return (
 *     <div>
 *       {users?.map(user => <UserCard key={user.id} user={user} />)}
 *       <button onClick={() => createUser({ name: 'New User' })}>Add</button>
 *     </div>
 *   );
 * }
 */

// ─────────────────────────────────────────────
// 7. REDUX vs CONTEXT vs ZUSTAND
// ─────────────────────────────────────────────

/**
 * INTERVIEW QUESTION: "When would you choose Redux vs Context vs Zustand?"
 *
 * ┌────────────────────┬─────────────────────────────────────────────┐
 * │ Context API        │ Simple shared state (theme, auth, locale)   │
 * │                    │ ❌ Re-renders all consumers on ANY change   │
 * │                    │ ❌ No devtools, no middleware                │
 * │                    │ ✅ Zero dependencies, built-in              │
 * ├────────────────────┼─────────────────────────────────────────────┤
 * │ Zustand            │ Most React apps. Simple, fast, tiny (1KB). │
 * │                    │ ✅ Selector-based (no unnecessary re-renders)│
 * │                    │ ✅ Simple API (no boilerplate)              │
 * │                    │ ✅ Devtools support                         │
 * │                    │ ✅ Works outside React (middleware, etc.)   │
 * │                    │ ❌ Smaller ecosystem than Redux             │
 * ├────────────────────┼─────────────────────────────────────────────┤
 * │ Redux Toolkit      │ Large apps, complex state, large teams.    │
 * │                    │ ✅ Mature ecosystem (middleware, devtools)  │
 * │                    │ ✅ RTK Query for data fetching              │
 * │                    │ ✅ Standardized patterns for teams          │
 * │                    │ ✅ Time-travel debugging                    │
 * │                    │ ❌ More boilerplate (even with RTK)         │
 * │                    │ ❌ Steeper learning curve                   │
 * └────────────────────┴─────────────────────────────────────────────┘
 *
 * Modern recommendation:
 * - Server state → React Query / SWR (not Redux!)
 * - Client state → Zustand (most projects) or Redux Toolkit (large enterprise)
 * - Very simple state → Context + useReducer
 *
 * INTERVIEW QUESTION: "What's wrong with putting everything in Redux?"
 * ANSWER: Server cache (API data) shouldn't be in Redux. It has
 * different concerns: caching, invalidation, background refetching,
 * pagination. React Query handles this far better than manually
 * managing loading/error/data states in Redux.
 */

// ─────────────────────────────────────────────
// 8. MIDDLEWARE PATTERNS
// ─────────────────────────────────────────────

/**
 * Middleware intercepts actions BEFORE they reach the reducer.
 *
 * // Logger middleware
 * const logger: Middleware = (store) => (next) => (action) => {
 *   console.group(action.type);
 *   console.log('Previous state:', store.getState());
 *   console.log('Action:', action);
 *   const result = next(action);
 *   console.log('Next state:', store.getState());
 *   console.groupEnd();
 *   return result;
 * };
 *
 * // Analytics middleware
 * const analytics: Middleware = (store) => (next) => (action) => {
 *   if (action.type.startsWith('cart/')) {
 *     trackEvent('cart_action', {
 *       action: action.type,
 *       payload: action.payload,
 *     });
 *   }
 *   return next(action);
 * };
 *
 * // Persist middleware (save state to localStorage)
 * const persist: Middleware = (store) => (next) => (action) => {
 *   const result = next(action);
 *   const state = store.getState();
 *   localStorage.setItem('redux-state', JSON.stringify({
 *     auth: state.auth,
 *     cart: state.cart,
 *   }));
 *   return result;
 * };
 */

// ─────────────────────────────────────────────
// 9. TESTING REDUX
// ─────────────────────────────────────────────

/**
 * Testing reducers (pure functions — easiest to test):
 *
 * describe('cartReducer', () => {
 *   it('should add item', () => {
 *     const state = cartReducer(initialState, addItem({ id: '1', name: 'Book', price: 10 }));
 *     expect(state.items).toHaveLength(1);
 *     expect(state.items[0].quantity).toBe(1);
 *   });
 * });
 *
 * Testing connected components:
 *
 * function renderWithRedux(
 *   ui: ReactElement,
 *   { preloadedState, store = configureStore({ reducer: rootReducer, preloadedState }) } = {}
 * ) {
 *   return render(
 *     <Provider store={store}>{ui}</Provider>
 *   );
 * }
 *
 * it('shows cart items', () => {
 *   renderWithRedux(<CartPage />, {
 *     preloadedState: {
 *       cart: { items: [{ id: '1', name: 'Book', price: 10, quantity: 2 }] },
 *     },
 *   });
 *   expect(screen.getByText('Book')).toBeInTheDocument();
 * });
 */

export {};
