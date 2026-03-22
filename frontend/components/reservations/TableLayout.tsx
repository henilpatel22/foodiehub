'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { FiUser } from 'react-icons/fi';
import { Sparkles } from 'lucide-react';

interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  zone: string;
  attributes: string[];
  coordinates: { x: number; y: number };
  aiReasoning?: string;
}

interface TableLayoutProps {
  tables: Table[];
  selectedTableId: string | null;
  onSelectTable: (id: string) => void;
  recommendations?: string[];
  reservedTableIds?: string[];
}

const TableLayout: React.FC<TableLayoutProps> = ({ tables, selectedTableId, onSelectTable, recommendations = [], reservedTableIds = [] }) => {
  return (
    <div className="relative w-full min-h-[600px] pb-32 bg-gray-50/50 dark:bg-white/5 backdrop-blur-3xl rounded-[40px] border border-gray-200 dark:border-white/10 p-8 shadow-2xl dark:shadow-none">
      {/* Floor Plan Texture/Grid */}
      <div className="absolute inset-0 opacity-10 dark:opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

      {/* Decorative SVG Elements for Zones */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-1000">
        <defs>
          <radialGradient id="vipGlow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="rgba(249, 115, 22, 0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        
        {/* Main Hall Area - Unified Layout */}
        <rect x="2%" y="2%" width="96%" height="96%" rx="40" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="10 10" className="opacity-10" />
        <text x="50%" y="15%" textAnchor="middle" className="text-[40px] font-black uppercase tracking-[20px] fill-current opacity-5">Dining Hall</text>
      </svg>

      {/* Floor Plan Header */}
      <div className="relative flex items-center justify-between mb-12 z-10">
        <div>
           <h3 className="text-2xl font-black uppercase tracking-tighter text-gray-900 dark:text-white">The Floor Plan</h3>
           <p className="text-gray-400 dark:text-white/40 text-[10px] font-bold uppercase tracking-widest">Select your perfect spot</p>
        </div>
        <div className="flex space-x-4">
          <div className="flex items-center space-x-2 bg-gray-100 dark:bg-white/10 px-4 py-2 rounded-2xl border border-gray-200 dark:border-white/5">
            <div className="w-2 h-2 rounded-full bg-amber-500 dark:bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-white/60">Available</span>
          </div>
        </div>
      </div>

      {/* Render Tables - Automatic Flow */}
      <div className="relative w-full min-h-[400px] flex flex-wrap gap-8 justify-center items-start pt-12 z-20">
        {tables.map((table) => {
          const tableIdStr = table._id.toString();
          const isSelected = selectedTableId?.toString() === tableIdStr;
          const isRecommended = recommendations.some(id => id.toString() === tableIdStr);
          const isReserved = reservedTableIds.includes(tableIdStr);

          return (
            <motion.button
              key={table._id}
              onClick={() => !isReserved && onSelectTable(table._id)}
              whileHover={isReserved ? {} : { scale: 1.1, rotate: isSelected ? 0 : 2 }}
              whileTap={isReserved ? {} : { scale: 0.9 }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ 
                opacity: 1, 
                scale: 1,
                boxShadow: isSelected 
                  ? '0 0 40px rgba(249, 115, 22, 0.4)' 
                  : (isRecommended ? '0 0 20px rgba(249, 115, 22, 0.2)' : 'none')
              }}
              className={`group flex flex-col items-center justify-center w-20 h-20 rounded-3xl transition-all duration-500 ${
                isReserved
                  ? 'bg-red-500/10 dark:bg-red-500/5 text-red-500/40 border border-red-500/20 cursor-not-allowed grayscale'
                  : isSelected 
                    ? 'bg-amber-500 dark:bg-orange-500 text-white border-4 border-white/20 z-30' 
                    : isRecommended
                      ? 'bg-amber-100/50 dark:bg-white/10 text-amber-600 dark:text-orange-500 border-2 border-amber-500/50 dark:border-orange-500/50 backdrop-blur-xl z-20'
                      : 'bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/40 border border-gray-200 dark:border-white/10 backdrop-blur-sm hover:bg-gray-200 dark:hover:bg-white/10 hover:border-gray-300 dark:hover:border-white/20'
              }`}
            >
              {isRecommended && (
                <motion.div 
                   animate={{ scale: [1, 1.2, 1] }}
                   transition={{ repeat: Infinity, duration: 2 }}
                   className="absolute -top-1 -right-1 bg-gradient-to-tr from-amber-400 to-amber-600 dark:from-orange-400 dark:to-orange-600 text-white p-1 rounded-full shadow-xl border border-white/20"
                >
                  <Sparkles size={10} />
                </motion.div>
              )}

              <div className="flex items-center space-x-1 mb-0.5">
                <FiUser size={10} className={isSelected ? 'text-white' : 'text-amber-500/50 dark:text-orange-500/50'} />
                <span className="text-[10px] font-black">{table.capacity}</span>
              </div>
              
              <span className="text-sm font-black tracking-tighter">
                {isReserved ? 'Reserved' : `#${table.tableNumber}`}
              </span>

              {/* Advanced Tooltip */}
              <div className="absolute top-full mt-4 invisible group-hover:visible group-focus:visible z-50 w-56 p-5 bg-white/95 dark:bg-gray-900/90 backdrop-blur-2xl rounded-[30px] shadow-2xl border border-gray-100 dark:border-white/10 transition-all transform scale-90 group-hover:scale-100 opacity-0 group-hover:opacity-100 pointer-events-none">
                <div className="flex items-center justify-between mb-3 border-b border-gray-100 dark:border-white/5 pb-2">
                   <span className="text-[10px] font-black uppercase text-amber-600 dark:text-orange-500 tracking-widest">{table.zone}</span>
                   <span className="text-gray-400 dark:text-white/40 text-[8px] font-bold">TABLE #{table.tableNumber}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {table.attributes.map(attr => (
                    <span key={attr} className="text-[8px] bg-gray-50 dark:bg-white/5 px-2 py-0.5 rounded-full uppercase font-bold text-gray-500 dark:text-white/60 border border-gray-100 dark:border-white/5">
                      {attr}
                    </span>
                  ))}
                </div>
                {table.aiReasoning && isRecommended && (
                  <div className="bg-amber-500/10 dark:bg-orange-500/10 p-2.5 rounded-2xl border border-amber-500/20 dark:border-orange-500/20">
                    <p className="text-[10px] text-amber-600 dark:text-orange-400 font-bold italic leading-relaxed">
                      " {table.aiReasoning} "
                    </p>
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Modern Legend */}
      <div className="absolute bottom-6 left-8 flex space-x-6">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-xl bg-amber-500 dark:bg-orange-500" />
          <span className="text-[10px] font-black uppercase text-gray-400 dark:text-white/40 tracking-widest">Selected</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-xl bg-gray-100 dark:bg-white/10 border-2 border-amber-500/50 dark:border-orange-500/50" />
          <span className="text-[10px] font-black uppercase text-gray-400 dark:text-white/40 tracking-widest">AI Top Pick</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 rounded-xl bg-red-500/20 border border-red-500/30" />
          <span className="text-[10px] font-black uppercase text-gray-400 dark:text-white/40 tracking-widest">Reserved</span>
        </div>
      </div>
    </div>
  );
};

export default TableLayout;
