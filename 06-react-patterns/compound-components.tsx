/**
 * ============================================
 * COMPOUND COMPONENTS — Deep Dive
 * ============================================
 *
 * Compound components share implicit state through Context.
 * The parent manages state, children consume it.
 * Think: <select>/<option>, <table>/<tr>/<td>
 *
 * Benefits:
 * - Flexible composition
 * - Clean API
 * - Implicit state sharing
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  Children,
  cloneElement,
  isValidElement,
} from "react";

// ─────────────────────────────────────────────
// 1. ACCORDION (Compound Component)
// ─────────────────────────────────────────────

/**
 * Usage:
 * ```tsx
 * <Accordion>
 *   <Accordion.Item>
 *     <Accordion.Header>Section 1</Accordion.Header>
 *     <Accordion.Panel>Content 1</Accordion.Panel>
 *   </Accordion.Item>
 *   <Accordion.Item>
 *     <Accordion.Header>Section 2</Accordion.Header>
 *     <Accordion.Panel>Content 2</Accordion.Panel>
 *   </Accordion.Item>
 * </Accordion>
 * ```
 */

// Context for the whole Accordion
interface AccordionContextType {
  openItems: Set<number>;
  toggleItem: (index: number) => void;
}

const AccordionContext = createContext<AccordionContextType | null>(null);

// Context for each Item (knows its index)
interface AccordionItemContextType {
  index: number;
  isOpen: boolean;
}

const AccordionItemContext = createContext<AccordionItemContextType | null>(null);

function useAccordionContext() {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error("Must be inside Accordion");
  return ctx;
}

function useAccordionItemContext() {
  const ctx = useContext(AccordionItemContext);
  if (!ctx) throw new Error("Must be inside Accordion.Item");
  return ctx;
}

// Root component
interface AccordionProps {
  children: React.ReactNode;
  allowMultiple?: boolean;
  defaultOpen?: number[];
}

function Accordion({
  children,
  allowMultiple = false,
  defaultOpen = [],
}: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<number>>(
    new Set(defaultOpen)
  );

  const toggleItem = useCallback(
    (index: number) => {
      setOpenItems((prev) => {
        const next = new Set(prev);
        if (next.has(index)) {
          next.delete(index);
        } else {
          if (!allowMultiple) next.clear();
          next.add(index);
        }
        return next;
      });
    },
    [allowMultiple]
  );

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div className="accordion">{children}</div>
    </AccordionContext.Provider>
  );
}

// Item component
function AccordionItem({
  children,
  index,
}: {
  children: React.ReactNode;
  index: number;
}) {
  const { openItems } = useAccordionContext();
  const isOpen = openItems.has(index);

  return (
    <AccordionItemContext.Provider value={{ index, isOpen }}>
      <div className={`accordion-item ${isOpen ? "open" : ""}`}>
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

// Header component
function AccordionHeader({ children }: { children: React.ReactNode }) {
  const { toggleItem } = useAccordionContext();
  const { index, isOpen } = useAccordionItemContext();

  return (
    <button
      className="accordion-header"
      onClick={() => toggleItem(index)}
      aria-expanded={isOpen}
    >
      {children}
      <span>{isOpen ? "▲" : "▼"}</span>
    </button>
  );
}

// Panel component
function AccordionPanel({ children }: { children: React.ReactNode }) {
  const { isOpen } = useAccordionItemContext();

  if (!isOpen) return null;

  return <div className="accordion-panel">{children}</div>;
}

// Attach sub-components
Accordion.Item = AccordionItem;
Accordion.Header = AccordionHeader;
Accordion.Panel = AccordionPanel;

// ─────────────────────────────────────────────
// 2. TABS (Compound Component)
// ─────────────────────────────────────────────

interface TabsContextType {
  activeTab: string;
  setActiveTab: (id: string) => void;
}

const TabsContext = createContext<TabsContextType | null>(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Must be inside Tabs");
  return ctx;
}

function Tabs({
  children,
  defaultTab,
}: {
  children: React.ReactNode;
  defaultTab: string;
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

function TabList({ children }: { children: React.ReactNode }) {
  return (
    <div className="tab-list" role="tablist">
      {children}
    </div>
  );
}

function Tab({ id, children }: { id: string; children: React.ReactNode }) {
  const { activeTab, setActiveTab } = useTabsContext();

  return (
    <button
      role="tab"
      aria-selected={activeTab === id}
      className={`tab ${activeTab === id ? "active" : ""}`}
      onClick={() => setActiveTab(id)}
    >
      {children}
    </button>
  );
}

function TabPanel({ id, children }: { id: string; children: React.ReactNode }) {
  const { activeTab } = useTabsContext();

  if (activeTab !== id) return null;

  return (
    <div role="tabpanel" className="tab-panel">
      {children}
    </div>
  );
}

Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panel = TabPanel;

/**
 * Usage:
 * ```tsx
 * <Tabs defaultTab="tab1">
 *   <Tabs.List>
 *     <Tabs.Tab id="tab1">Overview</Tabs.Tab>
 *     <Tabs.Tab id="tab2">Details</Tabs.Tab>
 *     <Tabs.Tab id="tab3">Settings</Tabs.Tab>
 *   </Tabs.List>
 *   <Tabs.Panel id="tab1">Overview content...</Tabs.Panel>
 *   <Tabs.Panel id="tab2">Details content...</Tabs.Panel>
 *   <Tabs.Panel id="tab3">Settings content...</Tabs.Panel>
 * </Tabs>
 * ```
 */

export { Accordion, Tabs };
