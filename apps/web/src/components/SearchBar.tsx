import { useEffect, useRef, useState } from 'react';
import * as api from '../api/endpoints.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

interface SearchBarProps {
  initialQuery?: string;
  onSearch: (query: string) => void;
  onClear?: () => void;
  debounceMs?: number;
}

export function SearchBar({
  initialQuery = '',
  onSearch,
  onClear,
  debounceMs = 300,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Store the last query value that was actually submitted/searched
  const lastSearchedRef = useRef(initialQuery.trim());

  // Debounce the input text by `debounceMs`
  const debouncedQuery = useDebouncedValue(query, debounceMs);

  // Fetch Trie Autocomplete Suggestions whenever debounced query changes
  useEffect(() => {
    const prefix = debouncedQuery.trim().split(/\s+/).pop() ?? '';
    if (prefix.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    api
      .suggestions(prefix)
      .then((response) => {
        if (!cancelled) {
          setSuggestions(response.suggestions.map((s) => s.term));
        }
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  // Execute debounced search when user stops typing
  useEffect(() => {
    const trimmed = debouncedQuery.trim();

    // Prevent duplicate searches for the same query
    if (trimmed === lastSearchedRef.current) return;

    if (trimmed.length > 0) {
      lastSearchedRef.current = trimmed;
      onSearch(trimmed);
    } else {
      lastSearchedRef.current = '';
      if (onClear) onClear();
    }
  }, [debouncedQuery, onSearch, onClear]);

  // Direct manual submit (Enter key or button click)
  function executeManualSearch(value: string): void {
    const trimmed = value.trim();
    setQuery(value);
    setShowSuggestions(false);
    lastSearchedRef.current = trimmed;

    if (trimmed.length > 0) {
      onSearch(trimmed);
    } else if (onClear) {
      onClear();
    }
  }

  return (
    <div className="search-container">
      <form
        className="search-form"
        onSubmit={(e) => {
          e.preventDefault();
          executeManualSearch(query);
        }}
      >
        <div className="search-input-wrap">
          <input
            type="text"
            className="search-input"
            value={query}
            placeholder="Search documents live... (e.g. kubernetes, scheduler, boolean terms)"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          />
        </div>
        <button type="submit" className="btn-primary search-button">
          Search
        </button>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="suggestions-dropdown">
          {suggestions.map((term) => (
            <li key={term}>
              <button type="button" onMouseDown={() => executeManualSearch(term)}>
                <span>{term}</span>
                <span className="suggestion-type">Trie Prefix</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
