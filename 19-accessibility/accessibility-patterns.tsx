/**
 * ============================================================
 *  19A — Accessible React Component Patterns
 * ============================================================
 *
 * Real-world accessible components that demonstrate WCAG 2.1 AA
 * compliance. These patterns are tested in senior interviews
 * at UK banks, fintechs, and big tech.
 */

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  createContext,
  useContext,
} from 'react';

// ═══════════════════════════════════════════════════════════
// 1. FOCUS TRAP — Modal Dialog
// ═══════════════════════════════════════════════════════════

/**
 * Focus must be trapped inside modals.
 * Tab and Shift+Tab cycle through focusable elements.
 * Escape closes the modal.
 * Focus returns to trigger element on close.
 */

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

function AccessibleModal({ isOpen, onClose, title, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (isOpen) {
      // Save the element that triggered the modal
      triggerRef.current = document.activeElement as HTMLElement;

      // Focus the modal
      modalRef.current?.focus();

      // Prevent background scroll
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.body.style.overflow = '';
      // Return focus to trigger element
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  // Trap focus inside modal
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key !== 'Tab') return;

      const modal = modalRef.current;
      if (!modal) return;

      const focusableElements = modal.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  return React.createElement(React.Fragment, null,
    // Backdrop
    React.createElement('div', {
      className: 'modal-backdrop',
      'aria-hidden': 'true',
      onClick: onClose,
    }),
    // Modal
    React.createElement('div', {
      ref: modalRef,
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId,
      tabIndex: -1,
      onKeyDown: handleKeyDown,
      className: 'modal',
    },
      React.createElement('h2', { id: titleId }, title),
      children,
      React.createElement('button', {
        onClick: onClose,
        'aria-label': 'Close dialog',
      }, '×')
    )
  );
}

// ═══════════════════════════════════════════════════════════
// 2. ACCESSIBLE TABS
// ═══════════════════════════════════════════════════════════

/**
 * ARIA roles: tablist, tab, tabpanel
 * Keyboard: Arrow keys to navigate tabs, Enter/Space to activate
 * Only selected tab panel is in the tab order
 */

interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
}

function AccessibleTabs({ tabs, defaultTab }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const currentIndex = tabs.findIndex((t) => t.id === activeTab);
      let newIndex = currentIndex;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          newIndex = (currentIndex + 1) % tabs.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          newIndex = (currentIndex - 1 + tabs.length) % tabs.length;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      const newTab = tabs[newIndex];
      setActiveTab(newTab.id);
      tabRefs.current.get(newTab.id)?.focus();
    },
    [activeTab, tabs]
  );

  return React.createElement('div', null,
    // Tab list
    React.createElement('div', {
      role: 'tablist',
      'aria-label': 'Content tabs',
      onKeyDown: handleKeyDown,
    },
      tabs.map((tab) =>
        React.createElement('button', {
          key: tab.id,
          ref: (el: HTMLButtonElement | null): void => {
            if (el) tabRefs.current.set(tab.id, el);
          },
          role: 'tab',
          id: `tab-${tab.id}`,
          'aria-selected': activeTab === tab.id,
          'aria-controls': `panel-${tab.id}`,
          tabIndex: activeTab === tab.id ? 0 : -1,
          onClick: () => setActiveTab(tab.id),
        }, tab.label)
      )
    ),
    // Tab panels
    tabs.map((tab) =>
      React.createElement('div', {
        key: tab.id,
        role: 'tabpanel',
        id: `panel-${tab.id}`,
        'aria-labelledby': `tab-${tab.id}`,
        hidden: activeTab !== tab.id,
        tabIndex: 0,
      }, tab.content)
    )
  );
}

// ═══════════════════════════════════════════════════════════
// 3. ACCESSIBLE FORM WITH LIVE VALIDATION
// ═══════════════════════════════════════════════════════════

/**
 * - Labels associated with inputs (htmlFor / aria-labelledby)
 * - Error messages linked with aria-describedby
 * - aria-invalid for invalid fields
 * - aria-live regions for dynamic error announcements
 * - Required fields marked with aria-required
 */

interface FormFieldConfig {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  validate?: (value: string) => string | null;
}

function AccessibleForm({
  fields,
  onSubmit,
}: {
  fields: FormFieldConfig[];
  onSubmit: (values: Record<string, string>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const formId = useId();

  const handleChange = (name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (field: FormFieldConfig) => {
    if (field.validate) {
      const error = field.validate(values[field.name] || '');
      setErrors((prev) => ({ ...prev, [field.name]: error }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string | null> = {};
    let hasErrors = false;

    fields.forEach((field) => {
      if (field.required && !values[field.name]?.trim()) {
        newErrors[field.name] = `${field.label} is required`;
        hasErrors = true;
      } else if (field.validate) {
        const error = field.validate(values[field.name] || '');
        newErrors[field.name] = error;
        if (error) hasErrors = true;
      }
    });

    setErrors(newErrors);
    if (!hasErrors) onSubmit(values);
  };

  return React.createElement('form', {
    onSubmit: handleSubmit,
    noValidate: true,
    'aria-label': 'Registration form',
  },
    fields.map((field) => {
      const inputId = `${formId}-${field.name}`;
      const errorId = `${formId}-${field.name}-error`;
      const error = errors[field.name];

      return React.createElement('div', { key: field.name, className: 'form-field' },
        // Label
        React.createElement('label', { htmlFor: inputId }, field.label),
        // Input
        React.createElement('input', {
          id: inputId,
          name: field.name,
          type: field.type,
          value: values[field.name] || '',
          onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
            handleChange(field.name, e.target.value),
          onBlur: () => handleBlur(field),
          'aria-required': field.required || undefined,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': error ? errorId : undefined,
        }),
        // Error message (live region)
        React.createElement('div', {
          id: errorId,
          role: 'alert',
          'aria-live': 'polite',
          className: 'error-message',
        }, error || '')
      );
    }),
    React.createElement('button', { type: 'submit' }, 'Submit')
  );
}

// ═══════════════════════════════════════════════════════════
// 4. SKIP NAVIGATION LINK
// ═══════════════════════════════════════════════════════════

/**
 * First focusable element on the page.
 * Allows keyboard users to skip past navigation.
 * Hidden visually until focused.
 */

function SkipLink({ targetId = 'main-content' }: { targetId?: string }) {
  return React.createElement('a', {
    href: `#${targetId}`,
    className: 'skip-link',
    // CSS: position absolute, top -40px, on focus: top 0
    style: {
      position: 'absolute',
      top: '-40px',
      left: 0,
      background: '#000',
      color: '#fff',
      padding: '8px',
      zIndex: 100,
      transition: 'top 0.2s',
    },
    onFocus: (e: React.FocusEvent<HTMLAnchorElement>) => {
      e.currentTarget.style.top = '0';
    },
    onBlur: (e: React.FocusEvent<HTMLAnchorElement>) => {
      e.currentTarget.style.top = '-40px';
    },
  }, 'Skip to main content');
}

// ═══════════════════════════════════════════════════════════
// 5. LIVE REGION — Toast Notifications
// ═══════════════════════════════════════════════════════════

/**
 * aria-live regions announce dynamic content changes
 * to screen readers.
 *
 * polite  → announces when user is idle
 * assertive → announces immediately (interrupts)
 */

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

const ToastContext = createContext<{
  addToast: (message: string, type: Toast['type']) => void;
} | null>(null);

function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: Toast['type']) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  return React.createElement(ToastContext.Provider, { value: { addToast } },
    children,
    // Toast container with aria-live
    React.createElement('div', {
      'aria-live': 'polite',
      'aria-atomic': 'true',
      role: 'status',
      className: 'toast-container',
    },
      toasts.map((toast) =>
        React.createElement('div', {
          key: toast.id,
          className: `toast toast-${toast.type}`,
          role: toast.type === 'error' ? 'alert' : 'status',
        },
          React.createElement('span', null, toast.message),
          React.createElement('button', {
            onClick: () => setToasts((prev) => prev.filter((t) => t.id !== toast.id)),
            'aria-label': 'Dismiss notification',
          }, '×')
        )
      )
    )
  );
}

// ═══════════════════════════════════════════════════════════
// 6. ACCESSIBLE DROPDOWN / COMBOBOX
// ═══════════════════════════════════════════════════════════

interface ComboboxOption {
  value: string;
  label: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  label: string;
  onSelect: (option: ComboboxOption) => void;
  placeholder?: string;
}

function AccessibleCombobox({ options, label, onSelect, placeholder }: ComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex((prev) => Math.min(prev + 1, filtered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && filtered[activeIndex]) {
          selectOption(filtered[activeIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setActiveIndex(-1);
        inputRef.current?.focus();
        break;
    }
  };

  const selectOption = (option: ComboboxOption) => {
    setQuery(option.label);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelect(option);
  };

  const activeDescendant =
    activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined;

  return React.createElement('div', { className: 'combobox-wrapper' },
    React.createElement('label', { id: `${id}-label`, htmlFor: `${id}-input` }, label),
    React.createElement('input', {
      ref: inputRef,
      id: `${id}-input`,
      role: 'combobox',
      'aria-expanded': isOpen,
      'aria-autocomplete': 'list' as const,
      'aria-controls': `${id}-listbox`,
      'aria-activedescendant': activeDescendant,
      'aria-labelledby': `${id}-label`,
      value: query,
      placeholder,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        setIsOpen(true);
        setActiveIndex(-1);
      },
      onFocus: () => setIsOpen(true),
      onBlur: () => setTimeout(() => setIsOpen(false), 200),
      onKeyDown: handleKeyDown,
    }),
    isOpen && filtered.length > 0 &&
      React.createElement('ul', {
        ref: listboxRef,
        id: `${id}-listbox`,
        role: 'listbox',
        'aria-labelledby': `${id}-label`,
      },
        filtered.map((option, index) =>
          React.createElement('li', {
            key: option.value,
            id: `${id}-option-${index}`,
            role: 'option',
            'aria-selected': index === activeIndex,
            onClick: () => selectOption(option),
            onMouseEnter: () => setActiveIndex(index),
          }, option.label)
        )
      )
  );
}

export {
  AccessibleModal,
  AccessibleTabs,
  AccessibleForm,
  SkipLink,
  ToastProvider,
  useToast,
  AccessibleCombobox,
};
