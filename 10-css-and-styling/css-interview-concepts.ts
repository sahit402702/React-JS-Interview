/**
 * ============================================
 * CSS & STYLING — Interview Concepts Deep Dive
 * ============================================
 *
 * Covers every CSS topic asked in senior React/JS
 * interviews at top UK MNCs (Sky, Barclays, HSBC,
 * Revolut, Monzo, BBC, etc.)
 */

// ─────────────────────────────────────────────
// 1. CSS SPECIFICITY
// ─────────────────────────────────────────────
/**
 * Specificity is how the browser decides which CSS rule
 * applies when multiple rules target the same element.
 *
 * Format: (Inline, ID, Class, Element)
 *
 * ┌──────────────────────┬───────────────────┬──────────┐
 * │ Selector             │ Specificity       │ Score    │
 * ├──────────────────────┼───────────────────┼──────────┤
 * │ *                    │ (0, 0, 0, 0)      │ 0        │
 * │ div                  │ (0, 0, 0, 1)      │ 1        │
 * │ div p                │ (0, 0, 0, 2)      │ 2        │
 * │ .class               │ (0, 0, 1, 0)      │ 10       │
 * │ div.class            │ (0, 0, 1, 1)      │ 11       │
 * │ #id                  │ (0, 1, 0, 0)      │ 100      │
 * │ #id .class           │ (0, 1, 1, 0)      │ 110      │
 * │ style=""             │ (1, 0, 0, 0)      │ 1000     │
 * │ !important           │ Overrides all      │ ∞        │
 * └──────────────────────┴───────────────────┴──────────┘
 *
 * INTERVIEW QUESTION: "How does CSS specificity work?"
 * ANSWER: Specificity is a weight system. Inline > ID > Class > Element.
 * When specificity is equal, the LAST rule wins (source order).
 * !important overrides all but should be avoided.
 *
 * ⚠️ Common gotcha:
 * `.card .title` (0,0,2,0) beats `div.title` (0,0,1,1)
 * Class selectors always beat element selectors.
 *
 * Modern CSS: :where() has 0 specificity, :is() takes highest.
 */

// ─────────────────────────────────────────────
// 2. BOX MODEL
// ─────────────────────────────────────────────
/**
 * Every element is a rectangular box:
 *
 * ┌───────────────────────────────────────────┐
 * │                 MARGIN                     │
 * │  ┌─────────────────────────────────────┐  │
 * │  │             BORDER                  │  │
 * │  │  ┌───────────────────────────────┐  │  │
 * │  │  │          PADDING              │  │  │
 * │  │  │  ┌─────────────────────────┐  │  │  │
 * │  │  │  │       CONTENT           │  │  │  │
 * │  │  │  │   width × height        │  │  │  │
 * │  │  │  └─────────────────────────┘  │  │  │
 * │  │  └───────────────────────────────┘  │  │
 * │  └─────────────────────────────────────┘  │
 * └───────────────────────────────────────────┘
 *
 * CRITICAL: box-sizing
 * - content-box (default): width = content only
 * - border-box: width = content + padding + border
 *
 * ALWAYS use:
 *   *, *::before, *::after { box-sizing: border-box; }
 *
 * INTERVIEW QUESTION: "Explain the CSS box model"
 * ANSWER: Every element has content, padding, border, and margin.
 * By default (content-box), width only applies to content.
 * With border-box, width includes content + padding + border.
 * Margins collapse vertically (larger margin wins).
 *
 * MARGIN COLLAPSE rules:
 * - Adjacent siblings: larger margin wins
 * - Parent-child: parent's margin collapses with first/last child
 * - Empty blocks: top + bottom margins collapse
 * - DOES NOT collapse with: flexbox, grid, overflow:hidden, floats
 */

// ─────────────────────────────────────────────
// 3. POSITIONING
// ─────────────────────────────────────────────
/**
 * ┌──────────────┬───────────────────────────────────────────────┐
 * │ Position     │ Behavior                                      │
 * ├──────────────┼───────────────────────────────────────────────┤
 * │ static       │ Default. Normal document flow.                │
 * │ relative     │ Offset from normal position. Space preserved. │
 * │ absolute     │ Removed from flow. Relative to nearest        │
 * │              │ positioned ancestor (not static).             │
 * │ fixed        │ Removed from flow. Relative to viewport.      │
 * │ sticky       │ Hybrid: relative until scroll threshold,      │
 * │              │ then fixed. Great for sticky headers.          │
 * └──────────────┴───────────────────────────────────────────────┘
 *
 * INTERVIEW QUESTION: "What's the difference between absolute and fixed?"
 * ANSWER: Absolute positions relative to the nearest positioned ancestor.
 * Fixed positions relative to the viewport and stays put during scroll.
 *
 * INTERVIEW QUESTION: "How does z-index work?"
 * ANSWER: z-index only works on positioned elements (not static).
 * Creates stacking contexts. A child's z-index is scoped to its
 * parent's stacking context — a z-index:9999 inside a z-index:1
 * parent will still be behind a z-index:2 sibling of that parent.
 *
 * Stacking context is created by:
 * - position + z-index (not auto)
 * - opacity < 1
 * - transform, filter, perspective
 * - will-change: transform
 * - isolation: isolate (modern way to create stacking context)
 */

// ─────────────────────────────────────────────
// 4. FLEXBOX — Complete Guide
// ─────────────────────────────────────────────
/**
 * CONTAINER properties (parent):
 * ┌──────────────────────┬──────────────────────────────────┐
 * │ display: flex        │ Creates flex container            │
 * │ flex-direction       │ row | column | row-reverse        │
 * │ flex-wrap            │ nowrap | wrap | wrap-reverse      │
 * │ justify-content      │ Main axis alignment               │
 * │                      │ flex-start|center|flex-end        │
 * │                      │ space-between|space-around        │
 * │                      │ space-evenly                      │
 * │ align-items          │ Cross axis alignment              │
 * │                      │ stretch|center|flex-start         │
 * │                      │ flex-end|baseline                 │
 * │ align-content        │ Multi-line cross alignment        │
 * │ gap                  │ Space between items (modern!)     │
 * └──────────────────────┴──────────────────────────────────┘
 *
 * ITEM properties (children):
 * ┌──────────────────────┬──────────────────────────────────┐
 * │ flex-grow            │ How much item grows (0=don't)     │
 * │ flex-shrink          │ How much item shrinks (1=default) │
 * │ flex-basis           │ Initial size before grow/shrink   │
 * │ flex: 1              │ Shorthand: grow:1 shrink:1 0%    │
 * │ align-self           │ Override align-items for one item │
 * │ order                │ Visual order (default: 0)         │
 * └──────────────────────┴──────────────────────────────────┘
 *
 * INTERVIEW QUESTION: "What does flex: 1 mean?"
 * ANSWER: flex: 1 is shorthand for flex-grow:1, flex-shrink:1,
 * flex-basis:0%. It means "take up all available space equally
 * with siblings that also have flex:1".
 *
 * Common Patterns:
 *
 * // Center anything:
 * display: flex; justify-content: center; align-items: center;
 *
 * // Sticky footer:
 * body { display: flex; flex-direction: column; min-height: 100vh; }
 * main { flex: 1; }
 *
 * // Space between with gap:
 * display: flex; gap: 1rem;
 *
 * // Last item pushed right:
 * .last-item { margin-left: auto; }
 */

// ─────────────────────────────────────────────
// 5. CSS GRID — Complete Guide
// ─────────────────────────────────────────────
/**
 * CONTAINER properties:
 * ┌────────────────────────────┬────────────────────────────────────┐
 * │ display: grid              │ Creates grid container             │
 * │ grid-template-columns      │ Define column sizes                │
 * │ grid-template-rows         │ Define row sizes                   │
 * │ grid-template-areas        │ Named areas (semantic layout)      │
 * │ gap / grid-gap             │ Space between cells                │
 * │ justify-items / align-items│ Align items within cells           │
 * │ justify-content /          │ Align the whole grid within        │
 * │   align-content            │   its container                    │
 * └────────────────────────────┴────────────────────────────────────┘
 *
 * ITEM properties:
 * ┌────────────────────────────┬────────────────────────────────────┐
 * │ grid-column: 1 / 3         │ Span columns 1-2                  │
 * │ grid-row: 1 / span 2       │ Span 2 rows from row 1            │
 * │ grid-area: header           │ Place in named area               │
 * │ justify-self / align-self   │ Align single item in cell         │
 * └────────────────────────────┴────────────────────────────────────┘
 *
 * Key Functions:
 * - repeat(3, 1fr)                    → 3 equal columns
 * - repeat(auto-fit, minmax(250px, 1fr)) → responsive grid!
 * - minmax(200px, 1fr)                → min 200px, max 1fr
 * - auto-fit vs auto-fill:
 *   auto-fit: collapses empty tracks (stretches items)
 *   auto-fill: keeps empty tracks (maintains grid structure)
 *
 * INTERVIEW QUESTION: "When to use Flexbox vs Grid?"
 * ANSWER:
 * - Flexbox: 1-dimensional (row OR column). Best for component layout,
 *   navbars, centering, distributing space along one axis.
 * - Grid: 2-dimensional (rows AND columns). Best for page layout,
 *   card grids, complex layouts with named areas.
 * - They work great TOGETHER: Grid for page layout, Flexbox within components.
 *
 * // Responsive card grid (no media queries!):
 * .grid {
 *   display: grid;
 *   grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
 *   gap: 1.5rem;
 * }
 *
 * // Dashboard layout with named areas:
 * .dashboard {
 *   display: grid;
 *   grid-template:
 *     "header header header" 60px
 *     "nav    main   aside" 1fr
 *     "footer footer footer" 40px
 *     / 200px 1fr    250px;
 * }
 */

// ─────────────────────────────────────────────
// 6. CSS VARIABLES (Custom Properties)
// ─────────────────────────────────────────────
/**
 * :root {
 *   --color-primary: #3b82f6;
 *   --color-secondary: #8b5cf6;
 *   --spacing-sm: 0.5rem;
 *   --spacing-md: 1rem;
 *   --spacing-lg: 2rem;
 *   --radius: 8px;
 *   --shadow: 0 2px 8px rgba(0,0,0,0.1);
 *   --transition: 200ms ease;
 *   --font-sans: 'Inter', system-ui, sans-serif;
 * }
 *
 * // Dark theme override:
 * [data-theme="dark"] {
 *   --color-primary: #60a5fa;
 *   --bg: #0f172a;
 *   --text: #f8fafc;
 * }
 *
 * // Usage:
 * .card {
 *   padding: var(--spacing-md);
 *   border-radius: var(--radius);
 *   box-shadow: var(--shadow);
 *   color: var(--text, #000);  // fallback value
 * }
 *
 * INTERVIEW QUESTION: "CSS variables vs Sass variables?"
 * ANSWER:
 * - CSS variables are RUNTIME → can be changed with JS, inherited,
 *   scoped to elements, work with media queries, enable theming
 * - Sass variables are COMPILE-TIME → replaced during build,
 *   no runtime overhead but can't change dynamically
 * - Modern best practice: CSS variables for theming/runtime values,
 *   Sass for mixins, functions, and complex calculations
 *
 * // Changing CSS variable from React:
 * document.documentElement.style.setProperty('--color-primary', newColor);
 *
 * // Or with React state:
 * <div style={{ '--card-width': `${width}px` } as React.CSSProperties}>
 */

// ─────────────────────────────────────────────
// 7. CSS ANIMATIONS & TRANSITIONS
// ─────────────────────────────────────────────
/**
 * TRANSITIONS (between two states):
 * .button {
 *   transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
 *   // or individual properties (better for performance):
 *   transition: transform 200ms ease, opacity 200ms ease;
 * }
 *
 * ⚠️ PERFORMANCE: Only animate these properties cheaply:
 * ✅ transform (translate, scale, rotate)
 * ✅ opacity
 * ❌ width, height (triggers layout)
 * ❌ top, left (triggers layout)
 * ❌ margin, padding (triggers layout)
 * ❌ background-color (triggers paint)
 *
 * Why? transform and opacity use the COMPOSITOR layer (GPU).
 * Layout/paint properties force the browser to recalculate
 * the entire layout or repaint.
 *
 * KEYFRAME ANIMATIONS:
 * @keyframes slideIn {
 *   from { transform: translateX(-100%); opacity: 0; }
 *   to   { transform: translateX(0); opacity: 1; }
 * }
 *
 * .element {
 *   animation: slideIn 300ms ease-out forwards;
 *   // forwards = keep final state after animation ends
 * }
 *
 * will-change: Use sparingly to hint browser about upcoming animations
 * .element:hover { will-change: transform; }
 * ⚠️ Don't apply will-change to everything — it creates compositor layers
 * that consume memory.
 *
 * INTERVIEW QUESTION: "How do you create performant animations?"
 * ANSWER: Only animate transform and opacity (GPU-composited).
 * Use will-change sparingly. Use requestAnimationFrame for JS animations.
 * Prefer CSS animations over JS for simple transitions.
 * Use transform: translateZ(0) or will-change to promote to GPU layer.
 */

// ─────────────────────────────────────────────
// 8. RESPONSIVE DESIGN
// ─────────────────────────────────────────────
/**
 * Mobile-First Approach (start small, add complexity):
 *
 * // Base styles (mobile):
 * .container { padding: 1rem; }
 *
 * // Tablet (min-width: 768px):
 * @media (min-width: 768px) {
 *   .container { padding: 2rem; max-width: 720px; }
 * }
 *
 * // Desktop (min-width: 1024px):
 * @media (min-width: 1024px) {
 *   .container { max-width: 960px; }
 * }
 *
 * Common Breakpoints:
 * ┌─────────────────┬──────────────┐
 * │ Device          │ Breakpoint   │
 * ├─────────────────┼──────────────┤
 * │ Mobile          │ < 640px      │
 * │ Tablet          │ 640-1024px   │
 * │ Desktop         │ 1024-1280px  │
 * │ Large Desktop   │ > 1280px     │
 * └─────────────────┴──────────────┘
 *
 * Modern Responsive Techniques:
 *
 * 1. Fluid Typography:
 *    font-size: clamp(1rem, 2.5vw, 2rem);
 *    // min: 1rem, preferred: 2.5vw, max: 2rem
 *
 * 2. Container Queries (CSS Containment):
 *    .card-container { container-type: inline-size; }
 *    @container (min-width: 400px) {
 *      .card { display: grid; grid-template-columns: 1fr 2fr; }
 *    }
 *    → Responds to PARENT size, not viewport. Game-changer for components.
 *
 * 3. Logical Properties:
 *    margin-inline-start: 1rem;   // instead of margin-left
 *    padding-block: 1rem;         // top + bottom
 *    → Better for RTL/internationalization
 *
 * 4. Aspect Ratio:
 *    .video { aspect-ratio: 16/9; width: 100%; }
 *
 * 5. dvh/svh/lvh units:
 *    height: 100dvh;  // dynamic viewport height (accounts for mobile toolbar)
 *
 * INTERVIEW QUESTION: "What are Container Queries?"
 * ANSWER: Container Queries let components respond to their parent
 * container's size instead of the viewport. This makes truly reusable
 * components that adapt regardless of where they're placed.
 */

// ─────────────────────────────────────────────
// 9. CSS METHODOLOGIES & ARCHITECTURE
// ─────────────────────────────────────────────
/**
 * BEM (Block Element Modifier):
 * .card {}              // Block
 * .card__title {}       // Element (part of block)
 * .card__title--large {}// Modifier (variant)
 *
 * Benefits: Predictable, scalable, no specificity wars
 * Drawback: Verbose class names
 *
 * In React, CSS Modules solve scoping without BEM:
 * import styles from './Card.module.css';
 * <div className={styles.card}>
 *   <h2 className={styles.title}>...</h2>
 * </div>
 *
 * CSS Modules: Scoped by default, compiled to unique class names
 * .card → .Card_card__x7k2s (unique hash)
 *
 * CSS-in-JS Comparison:
 * ┌───────────────────┬──────────┬──────────┬───────────┐
 * │ Library           │ Runtime  │ SSR      │ Trending  │
 * ├───────────────────┼──────────┼──────────┼───────────┤
 * │ styled-components │ Yes      │ Yes      │ Declining │
 * │ Emotion           │ Yes      │ Yes      │ Stable    │
 * │ Vanilla Extract   │ Zero     │ Yes      │ Growing   │
 * │ Panda CSS         │ Zero     │ Yes      │ Growing   │
 * │ Tailwind CSS      │ Zero     │ N/A      │ Dominant  │
 * │ CSS Modules       │ Zero     │ Yes      │ Stable    │
 * └───────────────────┴──────────┴──────────┴───────────┘
 *
 * INTERVIEW QUESTION: "Why is Tailwind CSS popular?"
 * ANSWER: Utility-first approach means no context switching between
 * CSS and JSX, zero runtime cost, consistent design system via config,
 * tiny production bundles (purges unused classes), great DX with
 * VS Code IntelliSense. Trade-off: verbose markup, learning curve.
 *
 * INTERVIEW QUESTION: "CSS Modules vs styled-components?"
 * ANSWER: CSS Modules have zero runtime cost and work with SSR
 * out of the box. styled-components adds ~12KB and has runtime
 * overhead for style generation. For new projects, CSS Modules
 * or Tailwind are preferred. styled-components is good when you
 * need heavily dynamic styles based on props.
 */

// ─────────────────────────────────────────────
// 10. CSS SELECTORS — Advanced
// ─────────────────────────────────────────────
/**
 * Pseudo-classes:
 * :hover, :focus, :active, :visited
 * :first-child, :last-child, :nth-child(odd)
 * :nth-of-type(3n+1)
 * :not(.class)        — negation
 * :is(.a, .b, .c)     — matches any (takes highest specificity)
 * :where(.a, .b, .c)  — same as :is but 0 specificity
 * :has(.child)         — parent selector! (game-changer)
 * :focus-visible       — only show focus ring for keyboard navigation
 * :focus-within        — parent has a focused child
 *
 * Pseudo-elements:
 * ::before, ::after    — generated content
 * ::placeholder        — input placeholder text
 * ::selection           — highlighted text
 * ::first-line, ::first-letter
 *
 * INTERVIEW QUESTION: "What is :has() and why is it important?"
 * ANSWER: :has() is the "parent selector" CSS lacked for 20 years.
 * It lets you style a parent based on its children.
 * Example: .card:has(img) { grid-template-columns: 1fr 2fr; }
 * Only style cards that contain images differently.
 *
 * INTERVIEW QUESTION: "Difference between :focus and :focus-visible?"
 * ANSWER: :focus applies on ANY focus (click or keyboard).
 * :focus-visible only applies when focus ring is useful (keyboard).
 * Modern pattern:
 *   button:focus { outline: none; }            // remove for clicks
 *   button:focus-visible { outline: 2px solid blue; } // keep for keyboard
 */

// ─────────────────────────────────────────────
// 11. CSS FOR REACT — Practical Patterns
// ─────────────────────────────────────────────

/**
 * Pattern 1: Conditional Classes
 */
export function conditionalClassExamples() {
  // Manual (simple cases):
  // className={`btn ${isActive ? 'btn--active' : ''}`}

  // With clsx/classnames library (recommended):
  // className={clsx('btn', { 'btn--active': isActive, 'btn--disabled': disabled })}

  // CSS Modules + clsx:
  // className={clsx(styles.btn, { [styles.active]: isActive })}
}

/**
 * Pattern 2: CSS-in-JS Theme with React Context
 */
export const themeTokens = {
  light: {
    colors: {
      bg: '#ffffff',
      surface: '#f8fafc',
      text: '#0f172a',
      textMuted: '#64748b',
      primary: '#3b82f6',
      error: '#ef4444',
      success: '#22c55e',
      border: '#e2e8f0',
    },
    spacing: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem' },
    borderRadius: { sm: '4px', md: '8px', lg: '16px', full: '9999px' },
    shadows: {
      sm: '0 1px 2px rgba(0,0,0,0.05)',
      md: '0 4px 6px rgba(0,0,0,0.07)',
      lg: '0 10px 15px rgba(0,0,0,0.1)',
    },
    fontSizes: { xs: '0.75rem', sm: '0.875rem', base: '1rem', lg: '1.25rem', xl: '1.5rem' },
  },
  dark: {
    colors: {
      bg: '#0f172a',
      surface: '#1e293b',
      text: '#f8fafc',
      textMuted: '#94a3b8',
      primary: '#60a5fa',
      error: '#f87171',
      success: '#4ade80',
      border: '#334155',
    },
    // spacing, borderRadius, shadows, fontSizes same as light
  },
} as const;

/**
 * Pattern 3: Responsive Hook
 */
export function useMediaQuery(query: string): boolean {
  // Implementation in 04-react-hooks-deep-dive/custom-hooks.tsx
  // Usage: const isMobile = useMediaQuery('(max-width: 640px)');
  if (typeof window === 'undefined') return false;
  return window.matchMedia(query).matches;
}

/**
 * Pattern 4: CSS Reset (Modern)
 */
export const modernCSSReset = `
/* Modern CSS Reset — Include in your global styles */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  -moz-text-size-adjust: none;
  -webkit-text-size-adjust: none;
  text-size-adjust: none;
}

body {
  min-height: 100vh;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

img, picture, video, canvas, svg {
  display: block;
  max-width: 100%;
}

input, button, textarea, select {
  font: inherit;
}

p, h1, h2, h3, h4, h5, h6 {
  overflow-wrap: break-word;
}

#root {
  isolation: isolate; /* Creates stacking context */
}
`;

// ─────────────────────────────────────────────
// 12. LAYOUT PATTERNS — Real Interview Problems
// ─────────────────────────────────────────────
/**
 * INTERVIEW CHALLENGE: "Build a responsive sidebar layout"
 *
 * .layout {
 *   display: grid;
 *   grid-template-columns: clamp(200px, 20%, 300px) 1fr;
 *   min-height: 100vh;
 * }
 *
 * @media (max-width: 768px) {
 *   .layout {
 *     grid-template-columns: 1fr;
 *   }
 *   .sidebar {
 *     position: fixed;
 *     inset: 0;
 *     transform: translateX(-100%);
 *     transition: transform 300ms ease;
 *   }
 *   .sidebar.open { transform: translateX(0); }
 * }
 *
 * INTERVIEW CHALLENGE: "Vertically & horizontally center a div"
 * Method 1: display: grid; place-items: center;
 * Method 2: display: flex; justify-content: center; align-items: center;
 * Method 3: position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
 *
 * INTERVIEW CHALLENGE: "Equal height cards in a row"
 * .cards { display: grid; grid-template-columns: repeat(3, 1fr); }
 * or
 * .cards { display: flex; }
 * .card { flex: 1; display: flex; flex-direction: column; }
 * .card-body { flex: 1; }  // pushes footer down
 *
 * INTERVIEW CHALLENGE: "Truncate text with ellipsis"
 * // Single line:
 * .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
 *
 * // Multi-line (n lines):
 * .line-clamp {
 *   display: -webkit-box;
 *   -webkit-line-clamp: 3;
 *   -webkit-box-orient: vertical;
 *   overflow: hidden;
 * }
 *
 * INTERVIEW CHALLENGE: "Create a responsive image that maintains aspect ratio"
 * .image-container { aspect-ratio: 16/9; overflow: hidden; }
 * .image-container img { width: 100%; height: 100%; object-fit: cover; }
 */

// ─────────────────────────────────────────────
// 13. CSS PERFORMANCE
// ─────────────────────────────────────────────
/**
 * Browser Rendering Pipeline:
 * Parse HTML → Build DOM
 * Parse CSS → Build CSSOM
 * Combine → Render Tree
 * Layout (reflow) → Paint → Composite
 *
 * Performance Tips:
 * 1. Minimize layout thrashing (batch DOM reads/writes)
 * 2. Use transform/opacity for animations (compositor only)
 * 3. Use contain: layout paint to isolate components
 * 4. Avoid * and deep selectors (slower matching)
 * 5. Use content-visibility: auto for off-screen content
 *    → Skips rendering of off-screen elements entirely
 *
 * content-visibility: auto;   // ← Most impactful CSS performance property
 * contain-intrinsic-size: 0 500px; // Estimated height for scrollbar
 *
 * INTERVIEW QUESTION: "What causes a reflow/repaint?"
 * ANSWER:
 * - Reflow (expensive): changing width, height, margin, padding,
 *   font-size, display, adding/removing DOM elements, reading
 *   offsetWidth/offsetHeight (forces synchronous layout)
 * - Repaint (less expensive): changing color, background, visibility,
 *   box-shadow, outline
 * - Composite only (cheapest): transform, opacity
 */

// ─────────────────────────────────────────────
// 14. MODERN CSS FEATURES (2024)
// ─────────────────────────────────────────────
/**
 * Features commonly asked about in interviews:
 *
 * 1. CSS Nesting (native!):
 *    .card {
 *      padding: 1rem;
 *      & .title { font-size: 1.5rem; }
 *      &:hover { box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
 *      @media (width >= 768px) { padding: 2rem; }
 *    }
 *
 * 2. :has() selector (parent selector):
 *    form:has(:invalid) { border-color: red; }
 *    .card:has(> img) { padding-top: 0; }
 *
 * 3. Container Queries:
 *    .wrapper { container-type: inline-size; container-name: card; }
 *    @container card (width > 400px) { .card { flex-direction: row; } }
 *
 * 4. CSS Layers (@layer):
 *    @layer reset, base, components, utilities;
 *    @layer components { .btn { ... } }
 *    → Controls cascade order. Later layers override earlier ones.
 *    → Utilities always win regardless of specificity.
 *
 * 5. Subgrid:
 *    .parent { display: grid; grid-template-columns: 1fr 1fr; }
 *    .child { display: grid; grid-template-columns: subgrid; }
 *    → Child aligns to parent's grid tracks.
 *
 * 6. Color Functions:
 *    color: oklch(70% 0.15 240);  // perceptually uniform
 *    color: color-mix(in oklch, blue 70%, white);  // mix colors
 *
 * 7. Scroll-driven Animations:
 *    .progress-bar {
 *      animation: grow linear;
 *      animation-timeline: scroll();
 *    }
 *
 * 8. View Transitions API:
 *    document.startViewTransition(() => { /* update DOM */ /* });
 *    // Automatic crossfade between states. Great for SPAs.
 */

export {};
