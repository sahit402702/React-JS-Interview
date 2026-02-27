import React from 'react';

export function App() {
  return (
    <div style={{ 
      maxWidth: 800, 
      margin: '0 auto', 
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: 8 }}>
        ⚛️ React Interview Prep
      </h1>
      <p style={{ color: '#6b7280', fontSize: '1.1rem', marginBottom: 32 }}>
        A comprehensive guide covering everything you need for React &amp; Frontend interviews.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {sections.map((section) => (
          <div
            key={section.number}
            style={{
              padding: 20,
              border: '1px solid #e5e7eb',
              borderRadius: 12,
              backgroundColor: '#fafafa',
            }}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{section.emoji}</div>
            <h3 style={{ margin: '4px 0', fontSize: '1rem' }}>
              {section.number}. {section.title}
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: 0 }}>
              {section.description}
            </p>
          </div>
        ))}
      </div>

      <footer style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid #e5e7eb', color: '#9ca3af', fontSize: '0.85rem' }}>
        <p>Open the source files in each numbered folder to study the concepts, patterns, and code examples.</p>
        <p>Run <code style={{ background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>npm test</code> to run the test examples.</p>
      </footer>
    </div>
  );
}

const sections = [
  { number: '01', emoji: '📜', title: 'JavaScript Fundamentals', description: 'Closures, prototypes, event loop, promises, this keyword' },
  { number: '02', emoji: '🔷', title: 'TypeScript Essentials', description: 'Type system, generics, utility types, advanced patterns' },
  { number: '03', emoji: '⚛️', title: 'React Core Concepts', description: 'JSX, components, reconciliation, Fiber architecture' },
  { number: '04', emoji: '🪝', title: 'React Hooks Deep Dive', description: 'useState, useEffect, useRef, useMemo, useReducer, custom hooks' },
  { number: '05', emoji: '📦', title: 'State Management', description: 'Context API, Zustand, state management patterns' },
  { number: '06', emoji: '🧩', title: 'React Patterns', description: 'Compound components, HOCs, render props' },
  { number: '07', emoji: '⚡', title: 'Performance Optimization', description: 'Memoization, code splitting, virtualization' },
  { number: '08', emoji: '🧪', title: 'Testing', description: 'Unit tests, integration tests, Testing Library' },
  { number: '09', emoji: '🏗️', title: 'System Design', description: 'Frontend architecture, design challenges' },
  { number: '10', emoji: '🎨', title: 'CSS & Styling', description: 'CSS approaches, responsive design, Grid, Flexbox' },
  { number: '11', emoji: '🧭', title: 'Routing & Navigation', description: 'React Router, protected routes, lazy loading' },
  { number: '12', emoji: '🌐', title: 'API & Data Fetching', description: 'React Query, fetch patterns, caching, infinite scroll' },
  { number: '13', emoji: '🔒', title: 'Security', description: 'XSS prevention, auth patterns, CSRF protection' },
  { number: '14', emoji: '🔧', title: 'Build Tools & DevOps', description: 'Vite, CI/CD, Core Web Vitals, Docker' },
  { number: '15', emoji: '💻', title: 'Coding Challenges', description: 'Todo app, autocomplete, JS utilities' },
  { number: '16', emoji: '🎙️', title: 'Mock Interviews', description: 'Top 50 questions, system design framework' },
];
