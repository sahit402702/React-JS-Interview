/**
 * ============================================================
 *  04E — useReducer Deep Dive
 * ============================================================
 *
 * useReducer is the "power mode" for state management.
 * It's useState under the hood — both trigger re-renders.
 *
 * Use useReducer when:
 * - State has complex logic (multiple sub-values)
 * - Next state depends on previous state
 * - State transitions should be explicit and testable
 * - You want to separate "what happened" from "how state changes"
 */

import React, { useReducer, createContext, useContext } from 'react';

// ═══════════════════════════════════════════════════════════
// 1. BASIC useReducer
// ═══════════════════════════════════════════════════════════

/**
 * Simple counter — useReducer version
 * Compare with useState version in use-state.tsx
 */
type CounterAction = 
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'RESET' }
  | { type: 'SET'; payload: number };

function counterReducer(state: number, action: CounterAction): number {
  switch (action.type) {
    case 'INCREMENT': return state + 1;
    case 'DECREMENT': return state - 1;
    case 'RESET':     return 0;
    case 'SET':       return action.payload;
  }
}

export function Counter() {
  const [count, dispatch] = useReducer(counterReducer, 0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => dispatch({ type: 'INCREMENT' })}>+</button>
      <button onClick={() => dispatch({ type: 'DECREMENT' })}>-</button>
      <button onClick={() => dispatch({ type: 'RESET' })}>Reset</button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// 2. COMPLEX STATE — FORM MANAGEMENT
// ═══════════════════════════════════════════════════════════

/**
 * Real-world example: Multi-step form with validation
 */
interface FormState {
  values: {
    name: string;
    email: string;
    password: string;
  };
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isSubmitting: boolean;
  step: number;
}

type FormAction =
  | { type: 'SET_FIELD'; field: string; value: string }
  | { type: 'SET_ERROR'; field: string; error: string }
  | { type: 'CLEAR_ERROR'; field: string }
  | { type: 'TOUCH_FIELD'; field: string }
  | { type: 'NEXT_STEP' }
  | { type: 'PREV_STEP' }
  | { type: 'SUBMIT_START' }
  | { type: 'SUBMIT_SUCCESS' }
  | { type: 'SUBMIT_ERROR'; errors: Record<string, string> }
  | { type: 'RESET' };

const initialFormState: FormState = {
  values: { name: '', email: '', password: '' },
  errors: {},
  touched: {},
  isSubmitting: false,
  step: 1,
};

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
        // Clear error when user types
        errors: { ...state.errors, [action.field]: '' },
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.error },
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.field]: '' },
      };
    
    case 'TOUCH_FIELD':
      return {
        ...state,
        touched: { ...state.touched, [action.field]: true },
      };
    
    case 'NEXT_STEP':
      return { ...state, step: Math.min(state.step + 1, 3) };
    
    case 'PREV_STEP':
      return { ...state, step: Math.max(state.step - 1, 1) };
    
    case 'SUBMIT_START':
      return { ...state, isSubmitting: true };
    
    case 'SUBMIT_SUCCESS':
      return initialFormState;
    
    case 'SUBMIT_ERROR':
      return { ...state, isSubmitting: false, errors: action.errors };
    
    case 'RESET':
      return initialFormState;
    
    default:
      return state;
  }
}

export function MultiStepForm() {
  const [state, dispatch] = useReducer(formReducer, initialFormState);

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch({ type: 'SET_FIELD', field, value: e.target.value });
  };

  const handleBlur = (field: string) => () => {
    dispatch({ type: 'TOUCH_FIELD', field });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({ type: 'SUBMIT_START' });
    
    try {
      await fetch('/api/register', {
        method: 'POST',
        body: JSON.stringify(state.values),
      });
      dispatch({ type: 'SUBMIT_SUCCESS' });
    } catch {
      dispatch({ 
        type: 'SUBMIT_ERROR', 
        errors: { form: 'Registration failed' },
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>Step {state.step} of 3</div>
      
      {state.step === 1 && (
        <div>
          <input
            value={state.values.name}
            onChange={handleChange('name')}
            onBlur={handleBlur('name')}
            placeholder="Name"
          />
          {state.touched.name && state.errors.name && (
            <span className="error">{state.errors.name}</span>
          )}
          <button type="button" onClick={() => dispatch({ type: 'NEXT_STEP' })}>
            Next
          </button>
        </div>
      )}
      
      {state.step === 2 && (
        <div>
          <input
            value={state.values.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            placeholder="Email"
            type="email"
          />
          <button type="button" onClick={() => dispatch({ type: 'PREV_STEP' })}>
            Back
          </button>
          <button type="button" onClick={() => dispatch({ type: 'NEXT_STEP' })}>
            Next
          </button>
        </div>
      )}
      
      {state.step === 3 && (
        <div>
          <input
            value={state.values.password}
            onChange={handleChange('password')}
            onBlur={handleBlur('password')}
            placeholder="Password"
            type="password"
          />
          <button type="button" onClick={() => dispatch({ type: 'PREV_STEP' })}>
            Back
          </button>
          <button type="submit" disabled={state.isSubmitting}>
            {state.isSubmitting ? 'Submitting...' : 'Register'}
          </button>
        </div>
      )}
    </form>
  );
}

// ═══════════════════════════════════════════════════════════
// 3. useReducer + Context (Mini Redux)
// ═══════════════════════════════════════════════════════════

/**
 * Pattern: Combine useReducer with Context for global state.
 * Dispatch goes through Context — any component can trigger actions.
 */

interface AppState {
  theme: 'light' | 'dark';
  notifications: Array<{ id: string; message: string }>;
  user: { name: string } | null;
}

type AppAction =
  | { type: 'TOGGLE_THEME' }
  | { type: 'ADD_NOTIFICATION'; payload: { id: string; message: string } }
  | { type: 'DISMISS_NOTIFICATION'; payload: string }
  | { type: 'SET_USER'; payload: { name: string } }
  | { type: 'LOGOUT' };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'DISMISS_NOTIFICATION':
      return { 
        ...state, 
        notifications: state.notifications.filter(n => n.id !== action.payload) 
      };
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'LOGOUT':
      return { ...state, user: null };
    default:
      return state;
  }
}

// Separate contexts for state vs dispatch (optimization)
const StateContext = createContext<AppState | null>(null);
const DispatchContext = createContext<React.Dispatch<AppAction> | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, {
    theme: 'light',
    notifications: [],
    user: null,
  });

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState() {
  const state = useContext(StateContext);
  if (!state) throw new Error('useAppState must be used within AppProvider');
  return state;
}

export function useAppDispatch() {
  const dispatch = useContext(DispatchContext);
  if (!dispatch) throw new Error('useAppDispatch must be used within AppProvider');
  return dispatch;
}

// ═══════════════════════════════════════════════════════════
// 4. useState vs useReducer — WHEN TO USE WHICH
// ═══════════════════════════════════════════════════════════

/**
 * ┌─────────────────────────┬──────────────────────────────────┐
 * │       useState          │         useReducer               │
 * ├─────────────────────────┼──────────────────────────────────┤
 * │ Simple values           │ Complex objects                  │
 * │ Independent updates     │ Related state transitions        │
 * │ Few state variables     │ Many state variables             │
 * │ UI-driven state         │ Event/action-driven state        │
 * │ Less boilerplate        │ More testable (pure reducer fn)  │
 * │ toggle, counter, input  │ forms, shopping cart, game state │
 * └─────────────────────────┴──────────────────────────────────┘
 * 
 * Interview tip: "useReducer is useState under the hood.
 * I choose useReducer when state transitions are complex,
 * need to be tested independently, or when the next state
 * depends on multiple pieces of the previous state."
 */
