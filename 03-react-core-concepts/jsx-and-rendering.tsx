/**
 * ============================================
 * JSX & RENDERING — Deep Dive
 * ============================================
 *
 * JSX is syntactic sugar for React.createElement() calls.
 * It produces React Elements (plain objects describing the UI).
 */

import React from "react";

// ─────────────────────────────────────────────
// 1. JSX IS SYNTACTIC SUGAR
// ─────────────────────────────────────────────

/**
 * This JSX:
 *   <div className="container">
 *     <h1>Hello</h1>
 *     <p>World</p>
 *   </div>
 *
 * Compiles to:
 *   React.createElement('div', { className: 'container' },
 *     React.createElement('h1', null, 'Hello'),
 *     React.createElement('p', null, 'World')
 *   )
 *
 * Which produces this object (React Element):
 *   {
 *     type: 'div',
 *     props: {
 *       className: 'container',
 *       children: [
 *         { type: 'h1', props: { children: 'Hello' } },
 *         { type: 'p',  props: { children: 'World' } }
 *       ]
 *     }
 *   }
 */

// ─────────────────────────────────────────────
// 2. CONDITIONAL RENDERING
// ─────────────────────────────────────────────

interface AlertProps {
  type: "success" | "error" | "warning";
  message: string;
  onDismiss?: () => void;
}

function Alert({ type, message, onDismiss }: AlertProps) {
  // Pattern 1: Ternary
  const icon = type === "error" ? "❌" : type === "warning" ? "⚠️" : "✅";

  // Pattern 2: Short-circuit (&&)
  // Only renders dismiss button if onDismiss is provided
  return (
    <div className={`alert alert-${type}`}>
      <span>{icon}</span>
      <p>{message}</p>
      {onDismiss && <button onClick={onDismiss}>Dismiss</button>}
    </div>
  );
}

// Pattern 3: Early return
interface ProtectedContentProps {
  isAuthenticated: boolean;
  user?: { name: string };
  children: React.ReactNode;
}

function ProtectedContent({
  isAuthenticated,
  user,
  children,
}: ProtectedContentProps) {
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  if (!user) {
    return <div>Loading user...</div>;
  }

  return (
    <div>
      <p>Welcome, {user.name}</p>
      {children}
    </div>
  );
}

// Pattern 4: Map object for rendering
const STATUS_CONFIG = {
  idle: { label: "Ready", color: "gray" },
  loading: { label: "Loading...", color: "blue" },
  success: { label: "Done!", color: "green" },
  error: { label: "Failed", color: "red" },
} as const;

type Status = keyof typeof STATUS_CONFIG;

function StatusBadge({ status }: { status: Status }) {
  const config = STATUS_CONFIG[status];
  return <span style={{ color: config.color }}>{config.label}</span>;
}

// ─────────────────────────────────────────────
// 3. LIST RENDERING & KEYS
// ─────────────────────────────────────────────

/**
 * Keys help React identify which items have changed, been added,
 * or been removed. They should be:
 * - Stable (don't change between renders)
 * - Unique (among siblings)
 * - NOT array indices (unless list is static)
 *
 * ❌ BAD: Using index as key
 *   items.map((item, index) => <Item key={index} {...item} />)
 *   Problem: If items are reordered/filtered, React reuses wrong components
 *
 * ✅ GOOD: Using unique ID
 *   items.map(item => <Item key={item.id} {...item} />)
 */

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

function TodoList({ todos }: { todos: TodoItem[] }) {
  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id} className={todo.completed ? "done" : ""}>
          {todo.text}
        </li>
      ))}
    </ul>
  );
}

// ─────────────────────────────────────────────
// 4. CHILDREN PATTERNS
// ─────────────────────────────────────────────

// Composition with children
interface CardProps {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

function Card({ title, children, footer }: CardProps) {
  return (
    <div className="card">
      <div className="card-header">
        <h2>{title}</h2>
      </div>
      <div className="card-body">{children}</div>
      {footer && <div className="card-footer">{footer}</div>}
    </div>
  );
}

// React.Children utilities
interface TabsProps {
  children: React.ReactElement[];
  activeIndex: number;
}

function Tabs({ children, activeIndex }: TabsProps) {
  return (
    <div>
      <div className="tab-headers">
        {React.Children.map(children, (child, index) => (
          <button className={index === activeIndex ? "active" : ""}>
            {child.props.label}
          </button>
        ))}
      </div>
      <div className="tab-content">
        {React.Children.toArray(children)[activeIndex]}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// 5. FRAGMENTS & PORTALS
// ─────────────────────────────────────────────

/**
 * Fragment — renders children without extra DOM node
 *
 * ```tsx
 * // Short syntax
 * <>
 *   <h1>Title</h1>
 *   <p>Content</p>
 * </>
 *
 * // With key (in lists)
 * {items.map(item => (
 *   <React.Fragment key={item.id}>
 *     <dt>{item.term}</dt>
 *     <dd>{item.definition}</dd>
 *   </React.Fragment>
 * ))}
 * ```
 *
 * Portal — renders children into different DOM node
 *
 * ```tsx
 * import { createPortal } from 'react-dom';
 *
 * function Modal({ children, isOpen }) {
 *   if (!isOpen) return null;
 *   return createPortal(
 *     <div className="modal-overlay">
 *       <div className="modal-content">{children}</div>
 *     </div>,
 *     document.getElementById('modal-root')!
 *   );
 * }
 * ```
 *
 * Events still bubble through React's tree, not DOM tree!
 */

export { Alert, ProtectedContent, StatusBadge, TodoList, Card, Tabs };
