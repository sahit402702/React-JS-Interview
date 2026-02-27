/**
 * ============================================
 * COMPONENTS — Deep Dive
 * ============================================
 *
 * Components are the building blocks of React applications.
 * They accept props and return React elements.
 */

import React, { Component } from "react";

// ─────────────────────────────────────────────
// 1. FUNCTIONAL COMPONENTS (Modern Standard)
// ─────────────────────────────────────────────

// Simple component
function Greeting({ name }: { name: string }) {
  return <h1>Hello, {name}!</h1>;
}

// With full props interface
interface ButtonProps {
  label: string;
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

function Button({
  label,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  children,
}: ButtonProps) {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children || label}
    </button>
  );
}

// ─────────────────────────────────────────────
// 2. CLASS COMPONENTS (Legacy but important for interviews)
// ─────────────────────────────────────────────

interface CounterProps {
  initialCount?: number;
  step?: number;
}

interface CounterState {
  count: number;
}

class Counter extends Component<CounterProps, CounterState> {
  // Default props
  static defaultProps: Partial<CounterProps> = {
    initialCount: 0,
    step: 1,
  };

  constructor(props: CounterProps) {
    super(props);
    this.state = { count: props.initialCount ?? 0 };
    // Must bind in constructor for class methods
    this.handleDecrement = this.handleDecrement.bind(this);
  }

  // Arrow function auto-binds `this`
  handleIncrement = () => {
    this.setState((prev) => ({
      count: prev.count + (this.props.step ?? 1),
    }));
  };

  // Regular method — needs bind
  handleDecrement() {
    this.setState((prev) => ({
      count: prev.count - (this.props.step ?? 1),
    }));
  }

  render() {
    return (
      <div>
        <span>Count: {this.state.count}</span>
        <button onClick={this.handleDecrement}>-</button>
        <button onClick={this.handleIncrement}>+</button>
      </div>
    );
  }
}

// ─────────────────────────────────────────────
// 3. COMPOSITION PATTERNS
// ─────────────────────────────────────────────

/**
 * Composition > Inheritance in React
 *
 * ┌───────────────────────────────────────┐
 * │              Page Layout              │
 * │  ┌─────────┐  ┌───────────────────┐  │
 * │  │ Sidebar  │  │   Main Content    │  │
 * │  │          │  │  ┌─────────────┐  │  │
 * │  │ NavItem  │  │  │   Card      │  │  │
 * │  │ NavItem  │  │  │  ┌───────┐  │  │  │
 * │  │ NavItem  │  │  │  │Avatar │  │  │  │
 * │  │          │  │  │  └───────┘  │  │  │
 * │  │          │  │  └─────────────┘  │  │
 * │  └─────────┘  └───────────────────┘  │
 * └───────────────────────────────────────┘
 */

// Slot pattern (named children)
interface LayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function Layout({ header, sidebar, children, footer }: LayoutProps) {
  return (
    <div className="layout">
      <header>{header}</header>
      <div className="layout-body">
        <aside>{sidebar}</aside>
        <main>{children}</main>
      </div>
      {footer && <footer>{footer}</footer>}
    </div>
  );
}

// Specialization pattern
interface DialogProps {
  title: string;
  message: string;
  children?: React.ReactNode;
}

function Dialog({ title, message, children }: DialogProps) {
  return (
    <div className="dialog">
      <h2>{title}</h2>
      <p>{message}</p>
      {children}
    </div>
  );
}

function ConfirmDialog({
  onConfirm,
  onCancel,
  ...props
}: DialogProps & { onConfirm: () => void; onCancel: () => void }) {
  return (
    <Dialog {...props}>
      <div className="dialog-actions">
        <button onClick={onCancel}>Cancel</button>
        <button onClick={onConfirm}>Confirm</button>
      </div>
    </Dialog>
  );
}

// ─────────────────────────────────────────────
// 4. forwardRef — Expose DOM nodes to parent
// ─────────────────────────────────────────────

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const TextInput = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, ...inputProps }, ref) => {
    return (
      <div className="form-field">
        <label>{label}</label>
        <input ref={ref} {...inputProps} />
        {error && <span className="error">{error}</span>}
      </div>
    );
  }
);

TextInput.displayName = "TextInput";

/**
 * Usage:
 * ```tsx
 * function Form() {
 *   const inputRef = useRef<HTMLInputElement>(null);
 *
 *   useEffect(() => {
 *     inputRef.current?.focus(); // Can access the actual DOM node
 *   }, []);
 *
 *   return <TextInput ref={inputRef} label="Name" />;
 * }
 * ```
 */

// ─────────────────────────────────────────────
// 5. ERROR BOUNDARIES (Class component only)
// ─────────────────────────────────────────────

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error reporting service
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Usage:
 * ```tsx
 * <ErrorBoundary fallback={<div>Something went wrong</div>}>
 *   <App />
 * </ErrorBoundary>
 * ```
 *
 * Note: Error boundaries only catch errors in:
 * - Rendering
 * - Lifecycle methods
 * - Constructors
 *
 * They do NOT catch:
 * - Event handlers (use try/catch)
 * - Async code (use .catch())
 * - Server-side rendering
 * - Errors in the boundary itself
 */

export {
  Greeting,
  Button,
  Counter,
  Layout,
  Dialog,
  ConfirmDialog,
  TextInput,
  ErrorBoundary,
};
