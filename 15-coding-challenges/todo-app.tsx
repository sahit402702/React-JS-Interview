/**
 * ============================================================
 *  15A — Todo App (Classic Interview Challenge)
 * ============================================================
 *
 * Features:
 * - Add, toggle, delete todos
 * - Filter (all, active, completed)
 * - Persist to localStorage
 * - Keyboard accessible
 * - TypeScript throughout
 */

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';

// ─── Types ──────────────────────────────────────────────────

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

// ─── Custom Hook: useLocalStorage ───────────────────────────

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [stored, setStored] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(stored));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }, [key, stored]);

  return [stored, setStored];
}

// ─── Custom Hook: useTodos ─────────────────────────────────

function useTodos() {
  const [todos, setTodos] = useLocalStorage<Todo[]>('todos', []);
  const [filter, setFilter] = useState<FilterType>('all');

  const addTodo = useCallback((text: string) => {
    if (!text.trim()) return;
    
    setTodos(prev => [
      {
        id: crypto.randomUUID(),
        text: text.trim(),
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
  }, [setTodos]);

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, [setTodos]);

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, [setTodos]);

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed));
  }, [setTodos]);

  const editTodo = useCallback((id: string, text: string) => {
    setTodos(prev => 
      prev.map(todo => 
        todo.id === id ? { ...todo, text } : todo
      )
    );
  }, [setTodos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(t => !t.completed);
      case 'completed':
        return todos.filter(t => t.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const stats = useMemo(() => ({
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  }), [todos]);

  return {
    todos: filteredTodos,
    filter,
    stats,
    setFilter,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    clearCompleted,
  };
}

// ─── Components ────────────────────────────────────────────

function TodoInput({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd(text);
    setText('');
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleSubmit} className="todo-input">
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="What needs to be done?"
        aria-label="New todo text"
        autoFocus
      />
      <button type="submit" disabled={!text.trim()}>
        Add
      </button>
    </form>
  );
}

function TodoItem({ 
  todo, 
  onToggle, 
  onDelete, 
  onEdit 
}: { 
  todo: Todo; 
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) editInputRef.current?.focus();
  }, [isEditing]);

  const handleEdit = () => {
    if (editText.trim()) {
      onEdit(todo.id, editText.trim());
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <li className="todo-item editing">
        <input
          ref={editInputRef}
          type="text"
          value={editText}
          onChange={e => setEditText(e.target.value)}
          onBlur={handleEdit}
          onKeyDown={e => {
            if (e.key === 'Enter') handleEdit();
            if (e.key === 'Escape') {
              setEditText(todo.text);
              setIsEditing(false);
            }
          }}
        />
      </li>
    );
  }

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`Mark "${todo.text}" as ${todo.completed ? 'active' : 'completed'}`}
      />
      <span 
        onDoubleClick={() => setIsEditing(true)}
        style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}
      >
        {todo.text}
      </span>
      <button 
        onClick={() => onDelete(todo.id)}
        aria-label={`Delete "${todo.text}"`}
        className="delete-btn"
      >
        ✕
      </button>
    </li>
  );
}

function TodoFilters({ 
  filter, 
  stats, 
  onFilterChange, 
  onClearCompleted 
}: {
  filter: FilterType;
  stats: { total: number; active: number; completed: number };
  onFilterChange: (filter: FilterType) => void;
  onClearCompleted: () => void;
}) {
  const filters: FilterType[] = ['all', 'active', 'completed'];

  return (
    <footer className="todo-filters">
      <span>{stats.active} item{stats.active !== 1 ? 's' : ''} left</span>
      
      <div className="filter-buttons" role="radiogroup" aria-label="Filter todos">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            className={filter === f ? 'active' : ''}
            aria-pressed={filter === f}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      
      {stats.completed > 0 && (
        <button onClick={onClearCompleted} className="clear-btn">
          Clear completed ({stats.completed})
        </button>
      )}
    </footer>
  );
}

// ─── Main App ──────────────────────────────────────────────

export function TodoApp() {
  const { 
    todos, filter, stats,
    setFilter, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted 
  } = useTodos();

  return (
    <section className="todo-app" aria-label="Todo application">
      <h1>Todos</h1>
      
      <TodoInput onAdd={addTodo} />
      
      <ul className="todo-list" aria-label="Todo list">
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={toggleTodo}
            onDelete={deleteTodo}
            onEdit={editTodo}
          />
        ))}
      </ul>
      
      {stats.total > 0 && (
        <TodoFilters
          filter={filter}
          stats={stats}
          onFilterChange={setFilter}
          onClearCompleted={clearCompleted}
        />
      )}
      
      {todos.length === 0 && stats.total > 0 && (
        <p className="empty-state">No {filter} todos</p>
      )}
      
      {stats.total === 0 && (
        <p className="empty-state">No todos yet. Add one above!</p>
      )}
    </section>
  );
}
