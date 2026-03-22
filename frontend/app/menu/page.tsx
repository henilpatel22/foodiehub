'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FiSearch, FiPlus } from 'react-icons/fi';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useGetCategoriesQuery, useGetMenuItemsQuery, usePerformAISearchQuery, useTrackInteractionMutation, useGetTrendingItemsQuery } from '@/store/slices/menuApiSlice';
import { useDispatch } from 'react-redux';
import { addItem } from '@/store/slices/cartSlice';
import AIRecommendations from '@/components/menu/AIRecommendations';
import AIChatbot from '@/components/ai/AIChatbot';
import { Sparkles, Flame, Info, Clock, Thermometer } from 'lucide-react';
import { getImageUrl } from '@/utils/format';

export default function MenuPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState('All');
  const dispatch = useDispatch();

  const { data: catData, isLoading: catLoading } = useGetCategoriesQuery(undefined);

  // Use AI search if there is a term, otherwise normal filter
  const { data: aiSearchData, isFetching: aiSearchLoading } = usePerformAISearchQuery(searchTerm, { skip: !searchTerm || searchTerm.length < 3 });
  const { data: menuData, isLoading: menuLoading } = useGetMenuItemsQuery({
    category: activeCategoryId !== 'All' ? activeCategoryId : '',
    pageSize: 'all'
  }, { skip: !!searchTerm && searchTerm.length >= 3 });

  const { data: trendingData } = useGetTrendingItemsQuery(undefined);
  const [trackInteraction] = useTrackInteractionMutation();

  const categories = [{ _id: 'All', name: 'All' }, ...(catData || [])];
  const menuItems = (searchTerm && searchTerm.length >= 3 ? aiSearchData : menuData?.menuItems) || [];
  const isLoading = catLoading || (searchTerm && searchTerm.length >= 3 ? aiSearchLoading : menuLoading);

  const handleItemInteraction = (itemId: string, type: 'click' | 'view') => {
    trackInteraction({ menuItemId: itemId, type });
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row min-h-screen">

        {/* Sidebar - Categories */}
        <aside className="w-full lg:w-72 lg:sticky lg:top-24 lg:h-[calc(100vh-6rem)] bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-r border-gray-100 dark:border-gray-700/50 p-8 z-30 overflow-y-auto">
          <div className="mb-12">
            <h1 className="text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-2">
              Our <span className="text-orange-500">Menu</span>
            </h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
              Find your perfect match
            </p>
          </div>

          <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-4 lg:pb-0 scrollbar-hide">
            {categories.map((cat: any) => (
              <button
                key={cat._id}
                onClick={() => setActiveCategoryId(cat._id)}
                className={`px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all text-left whitespace-nowrap lg:whitespace-normal group ${activeCategoryId === cat._id
                    ? 'bg-orange-500 text-white shadow-xl shadow-orange-500/30 -translate-y-1 lg:translate-x-2'
                    : 'bg-transparent text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                  }`}
              >
                <div className="flex items-center space-x-3">
                  <span className={`w-1.5 h-1.5 rounded-full transition-all ${activeCategoryId === cat._id ? 'bg-white scale-150' : 'bg-gray-300 dark:bg-gray-600 group-hover:scale-125'}`} />
                  <span>{cat.name}</span>
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-6 lg:p-12">

          {/* Top Sticky Header for AI Search & Health Filters */}
          <header className="sticky top-4 z-40 mb-12">
            <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl border border-white/20 dark:border-gray-700/30 p-3 rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.08)] flex flex-col md:flex-row items-center gap-4">

              {/* AI Natural Language Search */}
              <div className="w-full md:w-72 lg:w-96 relative group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none transition-transform group-focus-within:scale-110 z-10">
                  <FiSearch className="h-4 w-4 text-orange-500" />
                </div>
                <input
                  type="text"
                  placeholder="AI Smart Search..."
                  className="w-full pl-11 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-none rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500 outline-none text-gray-900 dark:text-white transition-all shadow-inner relative z-0"
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                />

                {/* Clear Button */}
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors z-10"
                  >
                    <FiSearch className="h-3 w-3 rotate-45" /> {/* Using rotated search as a close icon fallback */}
                  </button>
                )}

                {/* Search Suggestions Dropdown */}
                <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 opacity-0 group-focus-within:opacity-100 pointer-events-none group-focus-within:pointer-events-auto transition-all translate-y-2 group-focus-within:translate-y-0 z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-50 dark:border-gray-700/50">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">AI Suggestions</span>
                  </div>
                  <div className="p-2 space-y-1">
                    {[
                      "Something Spicy 🌶️",
                      "Healthy & Low Calorie",
                      "Cheap food under ₹500",
                      "High Protein for gym",
                      "Best for Kids"
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setSearchTerm(suggestion)}
                        className="w-full text-left px-4 py-3 text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:bg-orange-500 hover:text-white rounded-xl transition-all"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="hidden md:block w-px h-8 bg-gray-100 dark:bg-gray-800 mx-2" />
            </div>
          </header>

          <AIRecommendations />

          {/* Grid Content */}
          {isLoading ? (
            <div className="flex justify-center items-center py-24">
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-500/20 border-b-orange-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[10px] font-bold text-orange-500 uppercase tracking-tighter">AI</span>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {menuItems.map((item: any) => {
                  const imageUrl = getImageUrl(item.images?.[0]);

                  return (
                    <div key={item._id} className="group bg-white dark:bg-gray-800 rounded-[32px] overflow-hidden shadow-sm hover:shadow-[0_40px_80px_rgba(0,0,0,0.12)] transition-all duration-700 border border-gray-100 dark:border-gray-700/50 flex flex-col relative translate-y-0 hover:-translate-y-3">

                      {/* Popularity Tags */}
                      <div className="absolute top-5 left-5 flex flex-col gap-2 z-10 transition-transform duration-500 group-hover:translate-x-2">
                        {trendingData?.some((t: any) => t._id === item._id) && (
                          <div className="bg-orange-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full flex items-center shadow-2xl uppercase tracking-tighter">
                            <Flame size={12} className="mr-1.5 fill-white" /> Trending
                          </div>
                        )}
                        {item.orderCount > 10 && (
                          <div className="bg-amber-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full flex items-center shadow-2xl uppercase tracking-tighter">
                            <Sparkles size={12} className="mr-1.5 fill-white" /> Most Ordered
                          </div>
                        )}
                      </div>

                      <div className="absolute top-5 right-5 z-10 transition-transform duration-500 group-hover:scale-110">
                        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm text-gray-900 dark:text-white font-black px-4 py-2 rounded-2xl shadow-lg border border-white/20 text-sm">
                          ₹{item.price.toFixed(0)}
                        </div>
                      </div>

                      <div className="relative h-64 w-full overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                          onError={(e: any) => {
                            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>

                      <div className="p-8 flex-grow flex flex-col" onClick={() => handleItemInteraction(item._id, 'click')}>
                        <div className="mb-3">
                          <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none group-hover:text-orange-500 transition-colors">
                            {item.name}
                          </h3>
                        </div>

                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-8 flex-grow line-clamp-2 leading-relaxed italic">
                          "{item.description}"
                        </p>

                        {/* AI Nutrition / Health Score */}
                        {item.nutrition && (
                          <div className="flex items-center justify-between mb-8 p-4 bg-gray-50 dark:bg-gray-900/30 rounded-[20px] border border-gray-100 dark:border-gray-800/50">
                            <div className="flex space-x-6">
                              <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest">Kcal</span>
                                <span className="text-sm font-black text-gray-900 dark:text-white">{item.nutrition.calories || 0}</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-black tracking-widest">Protein</span>
                                <span className="text-sm font-black text-gray-900 dark:text-white">{item.nutrition.protein || 0}g</span>
                              </div>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                              <span className="text-[10px] font-black text-green-500">A+</span>
                            </div>
                          </div>
                        )}

                        <div className="mt-auto pt-4">
                          <Button
                            className="w-full rounded-[20px] flex items-center justify-center space-x-3 py-4 bg-orange-500 hover:bg-orange-600 shadow-[0_15px_30px_rgba(249,115,22,0.25)] border-none"
                            onClick={() => {
                              dispatch(addItem({
                                _id: item._id,
                                name: item.name,
                                price: item.price,
                                image: imageUrl,
                                quantity: 1
                              }));
                            }}
                          >
                            <FiPlus className="h-5 w-5" />
                            <span className="text-xs font-black uppercase tracking-widest">Add to cart</span>
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {menuItems.length === 0 && (
                <div className="flex flex-col items-center justify-center py-32 text-center">
                  <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-8 border border-gray-200 dark:border-gray-700">
                    <Info size={40} className="text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-4">No Matches Found</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-12">
                    Try adjusting your search term or selecting a different category.
                  </p>
                  <Button
                    variant="outline"
                    className="rounded-2xl px-12 py-4 text-xs font-black uppercase tracking-widest border-2"
                    onClick={() => { setSearchTerm(''); setActiveCategoryId('All'); }}
                  >
                    Reset All Filters
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
      <AIChatbot />
    </div>
  );
}
