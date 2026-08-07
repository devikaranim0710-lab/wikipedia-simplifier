import React, { useState, useEffect, useRef } from 'react';
import { Search, Link as LinkIcon, Loader2, Sparkles, X } from 'lucide-react';
import { SearchResult } from '../types';
import { api } from '../services/api';

interface SearchBarProps {
  onSearch: (queryOrUrl: string) => void;
  isLoading: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearchingWiki, setIsSearchingWiki] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Debounced auto-complete suggestion search
  useEffect(() => {
    if (!query.trim() || query.startsWith('http')) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingWiki(true);
      try {
        const results = await api.searchWikipedia(query);
        setSuggestions(results);
        setShowDropdown(results.length > 0);
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      } finally {
        setIsSearchingWiki(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowDropdown(false);
      onSearch(query);
    }
  };

  const handleSelectSuggestion = (title: string) => {
    setQuery(title);
    setShowDropdown(false);
    onSearch(title);
  };

  const quickTopics = [
    'Quantum Computing',
    'Black Hole',
    'Artificial Intelligence',
    'Photosynthesis',
    'Renaissance'
  ];

  return (
    <div className="w-full max-w-4xl mx-auto mb-8" ref={searchRef}>
      
      {/* Search Input Box */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center shadow-xl rounded-2xl overflow-hidden glass-panel border border-slate-200 dark:border-slate-700 transition-all focus-within:ring-2 focus-within:ring-sky-500">
          
          <div className="pl-4 text-slate-400">
            {query.startsWith('http') ? (
              <LinkIcon className="w-5 h-5 text-indigo-500" />
            ) : (
              <Search className="w-5 h-5 text-sky-500" />
            )}
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any Wikipedia topic or paste a Wikipedia URL (e.g. 'Albert Einstein')..."
            className="w-full py-4 px-3 bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none text-base"
          />

          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setSuggestions([]); }}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="m-1.5 px-6 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all shadow-md shadow-sky-500/25 disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Fetching...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Simplify</span>
              </>
            )}
          </button>
        </div>

        {/* Live Wikipedia Search Auto-Complete Dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden max-h-80 overflow-y-auto">
            {isSearchingWiki && (
              <div className="p-3 text-xs text-slate-400 flex items-center gap-2 border-b dark:border-slate-700">
                <Loader2 className="w-3 h-3 animate-spin" /> Searching Wikipedia...
              </div>
            )}
            {suggestions.map((item, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectSuggestion(item.title)}
                className="p-3 hover:bg-sky-50 dark:hover:bg-slate-700/50 cursor-pointer border-b border-slate-100 dark:border-slate-700/50 last:border-0 transition-colors"
              >
                <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                  {item.title}
                </div>
                {item.snippet && (
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.snippet}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Quick Suggestion Pills */}
      <div className="mt-3 flex items-center flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium">Try searching:</span>
        {quickTopics.map((topic) => (
          <button
            key={topic}
            onClick={() => handleSelectSuggestion(topic)}
            className="px-2.5 py-1 rounded-full bg-slate-200/60 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors border border-slate-300/40 dark:border-slate-700"
          >
            {topic}
          </button>
        ))}
      </div>

    </div>
  );
};
