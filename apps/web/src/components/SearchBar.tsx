import { useEffect, useState } from 'react';
import * as api from '../api/endpoints.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

interface SearchBarProps {
  initialQuery?: string;
  onSearch: (query: string) => void;
}

export function SearchBar({ initialQuery = '', onSearch }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 200);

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
        if (!cancelled) setSuggestions(response.suggestions.map((s) => s.term));
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  function submit(value: string): void {
    setQuery(value);
    setShowSuggestions(false);
    onSearch(value);
  }

  return (
    <div className="search-bar">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(query);
        }}
      >
        <input
          type="text"
          value={query}
          placeholder="Search documents..."
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        />
        <button type="submit">Search</button>
      </form>
      {showSuggestions && suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((term) => (
            <li key={term}>
              <button type="button" onClick={() => submit(term)}>
                {term}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
