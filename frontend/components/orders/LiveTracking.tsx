'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Package, ChefHat, Bike, CheckCircle2, Clock } from 'lucide-react';

interface TrackingProps {
  status: 'placed' | 'preparing' | 'out_for_delivery' | 'delivered';
  orderId: string;
}

const steps = [
  { id: 'placed', label: 'Order Placed', icon: Package },
  { id: 'preparing', label: 'Preparing', icon: ChefHat },
  { id: 'out_for_delivery', label: 'Out for Delivery', icon: Bike },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

const LiveTracking: React.FC<TrackingProps> = ({ status, orderId }) => {
  const currentStepIndex = steps.findIndex((step) => step.id === status);

  return (
    <Card className="border-none shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-3xl overflow-hidden">
      <div className="p-8">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Track Order</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">ID: #{orderId.substring(0, 8)}</p>
          </div>
          <div className="flex items-center space-x-2 px-4 py-2 bg-orange-100 dark:bg-orange-500/10 rounded-2xl border border-orange-200 dark:border-orange-500/20">
            <Clock size={16} className="text-orange-500 animate-pulse" />
            <span className="text-xs font-bold text-orange-500">Arriving in 25-30 mins</span>
          </div>
        </div>

        <div className="relative">
          {/* Progress Bar Background */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 dark:bg-gray-800 -translate-y-1/2 rounded-full" />
          
          {/* Active Progress Bar */}
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
            className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-orange-500 to-orange-400 -translate-y-1/2 rounded-full z-10 shadow-lg shadow-orange-500/20"
          />

          <div className="relative flex justify-between items-center z-20">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;

              return (
                <div key={step.id} className="flex flex-col items-center">
                  <motion.div
                    animate={isCurrent ? { scale: [1, 1.2, 1], boxShadow: ["0 0 0px rgba(249, 115, 22, 0)", "0 0 20px rgba(249, 115, 22, 0.4)", "0 0 0px rgba(249, 115, 22, 0)"] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      isActive 
                        ? 'bg-orange-500 text-white shadow-lg' 
                        : 'bg-white dark:bg-gray-800 text-gray-400 border border-gray-100 dark:border-gray-700'
                    }`}
                  >
                    <Icon size={24} />
                  </motion.div>
                  <span className={`mt-4 text-[10px] font-black uppercase tracking-widest ${
                    isActive ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="bg-gray-50 dark:bg-gray-800/50 p-6 flex items-center justify-between border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center text-orange-500">
            <Bike size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-900 dark:text-white">Alex Johnson</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">Your Delivery Partner</p>
          </div>
        </div>
        <button className="px-6 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-xs font-bold hover:shadow-md transition-all">
          Contact
        </button>
      </div>
    </Card>
  );
};

import { Card } from '../ui/Card';

export default LiveTracking;
