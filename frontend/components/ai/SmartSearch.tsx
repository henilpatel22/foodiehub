'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Sparkles, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

const SmartSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (val: string) => {
    setQuery(val);
    if (val.length < 2) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    setShowResults(true);

    try {
      const response = await fetch(`http://localhost:5000/api/ai/search?q=${encodeURIComponent(val)}`);
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Smart search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto" ref={searchRef}>
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          {isSearching ? (
            <Loader2 className="h-5 w-5 text-orange-500 animate-spin" />
          ) : (
            <Search className="h-5 w-5 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query.length >= 2 && setShowResults(true)}
          placeholder="Try 'something spicy without nuts' or 'vegan pasta'..."
          className="block w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all dark:text-white"
        />
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
          <div className="flex items-center space-x-1 px-2 py-1 bg-orange-50 dark:bg-orange-500/10 rounded-lg border border-orange-100 dark:border-orange-500/20">
            <Sparkles className="h-3 w-3 text-orange-500" />
            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-tighter">AI Powered</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showResults && (query.length >= 2) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute z-40 w-full mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="max-h-[400px] overflow-y-auto p-2">
              {results.length > 0 ? (
                <div className="grid gap-2">
                  {results.map((item: any) => (
                    <div
                      key={item._id}
                      className="flex items-center space-x-4 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl cursor-pointer transition-colors group"
                    >
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <Image
                          src={item.images?.[0]?.startsWith('http') ? item.images[0] : `http://localhost:5000/uploads/${item.images?.[0] || 'no-photo.jpg'}`}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors uppercase text-xs tracking-tight">
                          {item.name}
                        </h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">
                          {item.description}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs font-bold text-orange-500">${item.price}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-500">
                            {item.category?.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !isSearching ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">No items found matching your request.</p>
                  <p className="text-xs text-gray-400 mt-1">Try phrasing it differently!</p>
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center space-y-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                  </div>
                  <span className="text-xs text-gray-500 animate-pulse">Consulting the AI Chef...</span>
                </div>
              )}
            </div>
            <div className="p-3 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400 uppercase tracking-widest font-medium">
              <span>{results.length} smart matches</span>
              <span className="flex items-center group cursor-pointer hover:text-orange-500 transition-colors" onClick={() => setShowResults(false)}>
                Close <X size={12} className="ml-1" />
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SmartSearch;
