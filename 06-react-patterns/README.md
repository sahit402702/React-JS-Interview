# 📖 React Patterns & Architecture

> Advanced component patterns used in production-grade React applications.

## Pattern Overview

```
┌──────────────────────────────────────────────────────────────┐
│                   React Design Patterns                      │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │     HOC      │  │ Render Props │  │ Compound Pattern │  │
│  │  Wraps comp  │  │  Passes fn   │  │  Implicit state  │  │
│  │  Adds logic  │  │  as child    │  │  via Context     │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   Provider   │  │  Container/  │  │   Controlled vs  │  │
│  │   Pattern    │  │  Presenter   │  │   Uncontrolled   │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

## Topics

| File | Pattern |
|------|---------|
| [higher-order-components.tsx](./higher-order-components.tsx) | HOC pattern |
| [render-props.tsx](./render-props.tsx) | Render props & function-as-child |
| [compound-components.tsx](./compound-components.tsx) | Compound component pattern |
| [controlled-uncontrolled.tsx](./controlled-uncontrolled.tsx) | Controlled vs Uncontrolled |
