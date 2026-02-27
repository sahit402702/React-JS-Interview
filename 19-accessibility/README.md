# 19 — Accessibility (a11y) for Frontend Engineers

> WCAG compliance is a **legal requirement** in the UK under the
> Equality Act 2010. Every UK company will ask about accessibility.

## Why Accessibility Is Critical for UK Roles

- **Legal requirement**: UK public sector websites must meet WCAG 2.1 AA
- **Equality Act 2010**: Private companies can face lawsuits
- **Business impact**: ~20% of the UK population has a disability
- **Senior expectation**: You're expected to champion a11y on the team

## WCAG 2.1 — The Four Principles (POUR)

| Principle | Meaning | Example |
|-----------|---------|---------|
| **Perceivable** | Users can perceive content | Alt text, captions, contrast |
| **Operable** | Users can operate UI | Keyboard nav, skip links, timing |
| **Understandable** | Users can understand content | Clear labels, error messages |
| **Robust** | Content works across tech | Semantic HTML, valid ARIA |

## WCAG Conformance Levels

| Level | Meaning | Requirement |
|-------|---------|-------------|
| **A** | Minimum | Must meet (basic) |
| **AA** | Standard | UK/EU legal requirement |
| **AAA** | Enhanced | Aspirational, not a blanket requirement |

## Key ARIA Attributes

```html
<!-- Roles -->
<div role="navigation">
<div role="dialog" aria-modal="true">
<div role="alert">
<div role="status">
<div role="tablist">

<!-- States -->
<button aria-expanded="true/false">
<input aria-invalid="true">
<div aria-hidden="true">
<li aria-selected="true">
<button aria-pressed="true">

<!-- Properties -->
<input aria-label="Search">
<input aria-labelledby="label-id">
<input aria-describedby="help-text-id">
<div aria-live="polite/assertive">
<nav aria-label="Main navigation">
```

## Keyboard Navigation Patterns

| Key | Expected Behavior |
|-----|-------------------|
| `Tab` | Move to next focusable element |
| `Shift+Tab` | Move to previous focusable element |
| `Enter` / `Space` | Activate button/link |
| `Escape` | Close modal/popover |
| `Arrow keys` | Navigate within widget (tabs, menus, lists) |
| `Home` / `End` | Jump to first/last item |

## Colour Contrast Requirements

| Level | Normal Text | Large Text |
|-------|------------|------------|
| **AA** | 4.5:1 | 3:1 |
| **AAA** | 7:1 | 4.5:1 |

Large text = 18pt (24px) or 14pt (18.67px) bold

## Common Interview Questions

1. **"How do you handle focus management in a SPA?"**
   - Focus the main content area after route changes
   - Use `aria-live` regions for dynamic updates
   - Trap focus inside modals

2. **"How do you make a custom dropdown accessible?"**
   - `role="listbox"` + `role="option"`
   - Keyboard navigation with arrow keys
   - `aria-expanded`, `aria-activedescendant`
   - Screen reader announcements

3. **"How do you test for accessibility?"**
   - Automated: axe-core, Lighthouse, eslint-plugin-jsx-a11y
   - Manual: Keyboard-only navigation, screen reader testing
   - User testing with disabled users

4. **"What's the difference between `aria-label`, `aria-labelledby`, and `aria-describedby`?"**
   - `aria-label`: Provides a label string directly
   - `aria-labelledby`: References another element's ID for the label
   - `aria-describedby`: References supplementary description (help text, errors)

## Semantic HTML Cheat Sheet

```
❌ <div onclick="...">Click me</div>
✅ <button>Click me</button>

❌ <div class="header">
✅ <header>

❌ <span class="link">
✅ <a href="...">

❌ <div class="list"><div class="item">
✅ <ul><li>

❌ <div class="table">
✅ <table>

❌ <b>Important</b>
✅ <strong>Important</strong>
```

## Files in This Section

| File | Content |
|------|---------|
| `accessibility-patterns.tsx` | React components with proper a11y |
| `README.md` | This overview |
