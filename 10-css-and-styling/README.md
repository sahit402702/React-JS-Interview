# 📖 CSS & Styling

> Modern CSS approaches for React applications.

## Approaches Comparison

| Approach | Pros | Cons | Use When |
|----------|------|------|----------|
| CSS Modules | Scoped, no runtime cost | Requires build step | Medium projects |
| Tailwind CSS | Fast dev, consistent | Verbose HTML, learning curve | Most projects |
| CSS-in-JS (styled-components) | Dynamic, colocated | Runtime cost, bundle size | Theme-heavy apps |
| Vanilla CSS | Simple, no deps | Global scope, naming | Small projects |

## CSS-in-JS Example (styled-components pattern)

```tsx
// Theme-aware component
const Button = styled.button<{ variant: 'primary' | 'secondary' }>`
  padding: ${({ theme }) => theme.spacing.md};
  background: ${({ variant, theme }) =>
    variant === 'primary' ? theme.colors.primary : 'transparent'};
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  color: ${({ variant, theme }) =>
    variant === 'primary' ? '#fff' : theme.colors.primary};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.8;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
```

## Responsive Design Patterns

```css
/* Mobile-first approach */
.container {
  padding: 1rem;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 2rem;
    max-width: 720px;
    margin: 0 auto;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    max-width: 960px;
  }
}

/* Modern: Container Queries */
@container (min-width: 400px) {
  .card {
    display: grid;
    grid-template-columns: 1fr 2fr;
  }
}
```

## CSS Grid & Flexbox Cheatsheet

```css
/* Common layouts */

/* Holy grail layout */
.layout {
  display: grid;
  grid-template:
    "header  header  header" auto
    "sidebar content aside"  1fr
    "footer  footer  footer" auto
    / 200px  1fr     200px;
  min-height: 100vh;
}

/* Center anything */
.center {
  display: grid;
  place-items: center;
}

/* Equal columns */
.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}
```
