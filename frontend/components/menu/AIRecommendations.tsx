'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles, Flame } from 'lucide-react';
import Image from 'next/image';
import { useGetAIRecommendationsQuery } from '@/store/slices/menuApiSlice';
import { useDispatch } from 'react-redux';
import { addItem } from '@/store/slices/cartSlice';
import Button from '../ui/Button';
import { getImageUrl } from '@/utils/format';

const AIRecommendations = ({ items }: { items?: any[] }) => {
  const { data: recommendationsData, isLoading } = useGetAIRecommendationsQuery(undefined);
  const dispatch = useDispatch();

  const recommendations = items || recommendationsData || [];

  if (isLoading && !items) {
    return (
      <div className="flex space-x-6 overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {[1, 2, 3].map((i) => (
          <div key={i} className="min-w-[300px] h-64 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-3xl" />
        ))}
      </div>
    );
  }

  if (recommendations.length === 0) return null;

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-orange-100 dark:bg-orange-500/20 rounded-lg text-orange-500">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white uppercase tracking-tight">Picked for You</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">AI-powered recommendations based on your taste</p>
          </div>
        </div>
      </div>

      <div className="flex space-x-6 overflow-x-auto pb-6 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
        {recommendations.map((item: any, idx: number) => {
          const imageUrl = getImageUrl(item.images?.[0]);

          return (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="min-w-[300px] group bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-sm border border-orange-100 dark:border-orange-500/10 flex flex-col relative"
            >
              <div className="absolute top-3 left-3 z-10">
                <div className="bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded-full flex items-center shadow-lg">
                  <Star size={10} className="mr-1 fill-white" /> BEST MATCH
                </div>
              </div>
              
              <div className="relative h-40 w-full overflow-hidden">
                <Image
                  src={imageUrl}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                  onError={(e: any) => {
                    e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <div className="p-5">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight uppercase tracking-tighter">{item.name}</h3>
                  <span className="text-orange-500 font-bold">₹{item.price.toFixed(0)}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">
                  {item.description}
                </p>
                <Button 
                  size="sm" 
                  className="w-full rounded-xl py-2.5 text-xs font-bold shadow-lg shadow-orange-500/20"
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
                  Quick Add
                </Button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AIRecommendations;
