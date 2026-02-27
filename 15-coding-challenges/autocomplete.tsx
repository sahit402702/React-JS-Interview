/**
 * ============================================================
 *  15B — Autocomplete / Typeahead Component
 * ============================================================
 *
 * Features:
 * - Debounced API search
 * - Keyboard navigation (↑↓ Enter Escape)
 * - Highlighting matched text
 * - Loading & error states
 * - Accessible (ARIA attributes)
 * - Click-outside to close
 */

import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';

// ─── Types ──────────────────────────────────────────────────

interface AutocompleteProps<T> {
  /** Async function that returns search results */
  fetchSuggestions: (query: string) => Promise<T[]>;
  /** How to display each item */
  renderItem?: (item: T, query: string) => React.ReactNode;
  /** Extract display text from item */
  getLabel: (item: T) => string;
  /** Called when user selects an item */
  onSelect: (item: T) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Debounce delay in ms */
  debounceMs?: number;
  /** Minimum query length to trigger search */
  minQueryLength?: number;
}

// ─── Hooks ──────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

function useOnClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  handler: () => void
) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      handler();
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

// ─── Highlight Component ────────────────────────────────────

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} style={{ backgroundColor: '#fef08a', fontWeight: 'bold' }}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// ─── Main Component ─────────────────────────────────────────

export function Autocomplete<T>({
  fetchSuggestions,
  renderItem,
  getLabel,
  onSelect,
  placeholder = 'Search...',
  debounceMs = 300,
  minQueryLength = 2,
}: AutocompleteProps<T>) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<T[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useMemo(() => `autocomplete-list-${Math.random().toString(36).slice(2)}`, []);

  const debouncedQuery = useDebounce(query, debounceMs);

  // Close dropdown when clicking outside
  useOnClickOutside(containerRef, () => setIsOpen(false));

  // Fetch suggestions when debounced query changes
  useEffect(() => {
    if (debouncedQuery.length < minQueryLength) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchSuggestions(debouncedQuery)
      .then(results => {
        if (!cancelled) {
          setSuggestions(results);
          setIsOpen(results.length > 0);
          setActiveIndex(-1);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message || 'Search failed');
          setSuggestions([]);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => { cancelled = true; };
  }, [debouncedQuery, minQueryLength, fetchSuggestions]);

  // Scroll active item into view
  useEffect(() => {
    if (activeIndex >= 0 && listRef.current) {
      const activeElement = listRef.current.children[activeIndex] as HTMLElement;
      activeElement?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const handleSelect = useCallback((item: T) => {
    setQuery(getLabel(item));
    setIsOpen(false);
    setSuggestions([]);
    onSelect(item);
    inputRef.current?.blur();
  }, [getLabel, onSelect]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => 
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && suggestions[activeIndex]) {
          handleSelect(suggestions[activeIndex]);
        }
        break;
      
      case 'Escape':
        setIsOpen(false);
        setActiveIndex(-1);
        inputRef.current?.blur();
        break;
    }
  }, [suggestions, activeIndex, handleSelect]);

  const defaultRenderItem = (item: T, q: string) => (
    <HighlightMatch text={getLabel(item)} query={q} />
  );

  return (
    <div 
      ref={containerRef} 
      className="autocomplete" 
      style={{ position: 'relative' }}
    >
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => suggestions.length > 0 && setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
        aria-autocomplete="list"
        aria-haspopup="listbox"
      />

      {isLoading && (
        <div className="autocomplete-loading" aria-live="polite">
          Searching...
        </div>
      )}

      {error && (
        <div className="autocomplete-error" role="alert">
          {error}
        </div>
      )}

      {isOpen && suggestions.length > 0 && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="autocomplete-list"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            maxHeight: 300,
            overflowY: 'auto',
            listStyle: 'none',
            margin: 0,
            padding: 0,
            border: '1px solid #e5e7eb',
            borderRadius: '0 0 8px 8px',
            backgroundColor: 'white',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            zIndex: 1000,
          }}
        >
          {suggestions.map((item, index) => (
            <li
              key={index}
              id={`${listId}-option-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => handleSelect(item)}
              onMouseEnter={() => setActiveIndex(index)}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                backgroundColor: index === activeIndex ? '#f3f4f6' : 'white',
              }}
            >
              {(renderItem || defaultRenderItem)(item, query)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Usage Example ──────────────────────────────────────────

interface City {
  name: string;
  country: string;
  population: number;
}

const MOCK_CITIES: City[] = [
  { name: 'New York', country: 'USA', population: 8336817 },
  { name: 'London', country: 'UK', population: 8982000 },
  { name: 'Tokyo', country: 'Japan', population: 13960000 },
  { name: 'Paris', country: 'France', population: 2161000 },
  { name: 'Berlin', country: 'Germany', population: 3645000 },
  { name: 'New Delhi', country: 'India', population: 16787941 },
  { name: 'New Orleans', country: 'USA', population: 390144 },
];

async function searchCities(query: string): Promise<City[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return MOCK_CITIES.filter(city =>
    city.name.toLowerCase().includes(query.toLowerCase())
  );
}

export function CitySearch() {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  return (
    <div>
      <h2>City Search</h2>
      <Autocomplete<City>
        fetchSuggestions={searchCities}
        getLabel={city => city.name}
        onSelect={setSelectedCity}
        placeholder="Search cities..."
        renderItem={(city, query) => (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <HighlightMatch text={city.name} query={query} />
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              {city.country}
            </span>
          </div>
        )}
      />
      
      {selectedCity && (
        <div style={{ marginTop: 16, padding: 12, background: '#f9fafb', borderRadius: 8 }}>
          <h3>{selectedCity.name}</h3>
          <p>Country: {selectedCity.country}</p>
          <p>Population: {selectedCity.population.toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
