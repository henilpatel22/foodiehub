'use client';

import React from 'react';
import Link from 'next/link';
import { FiCheckCircle, FiClock, FiTruck, FiPackage, FiSearch } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

// Mock Data
const mockOrders = [
  {
    _id: 'ORD-58392',
    date: 'Oct 24, 2023',
    time: '6:45 PM',
    status: 'delivered', // placed, preparing, out_for_delivery, delivered
    total: 850,
    items: [
      { name: 'Spicy Garlic Noodles', quantity: 2 },
      { name: 'Crispy Calamari', quantity: 1 },
    ],
  },
  {
    _id: 'ORD-92741',
    date: 'Oct 28, 2023',
    time: '7:30 PM',
    status: 'out_for_delivery',
    total: 650,
    items: [
      { name: 'Classic Cheeseburger', quantity: 1 },
      { name: 'Mango Mojito', quantity: 2 },
    ],
  },
  {
    _id: 'ORD-10485',
    date: 'Nov 02, 2023',
    time: '1:15 PM',
    status: 'preparing',
    total: 350,
    items: [
      { name: 'Grilled Salmon', quantity: 1 },
    ],
  }
];

export default function OrdersPage() {
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'placed': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      case 'preparing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500';
      case 'out_for_delivery': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500';
      case 'delivered': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'placed': return <FiPackage className="mr-1.5" />;
      case 'preparing': return <FiClock className="mr-1.5" />;
      case 'out_for_delivery': return <FiTruck className="mr-1.5" />;
      case 'delivered': return <FiCheckCircle className="mr-1.5" />;
      default: return null;
    }
  };

  const formatStatus = (status: string) => {
     return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
           <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Order History</h1>
           <div className="w-full md:w-72 relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <FiSearch className="h-5 w-5 text-gray-400" />
               </div>
               <Input
                 type="text"
                 placeholder="Search by Order ID..."
                 className="pl-10 rounded-full"
               />
            </div>
        </div>

        <div className="space-y-6">
          {mockOrders.map((order) => (
             <div key={order._id} className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-all hover:shadow-md">
                {/* Order Header */}
                <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                   <div>
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Order ID</p>
                     <p className="font-mono font-bold text-gray-900 dark:text-white text-lg">{order._id}</p>
                   </div>
                   <div className="flex flex-col sm:items-end">
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Placed On</p>
                     <p className="font-medium text-gray-900 dark:text-white">{order.date} at {order.time}</p>
                   </div>
                   <div className="flex flex-col sm:items-end">
                     <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Amount</p>
                     <p className="font-bold text-orange-500 text-lg">₹{order.total.toFixed(0)}</p>
                   </div>
                </div>

                {/* Order Body */}
                <div className="p-6">
                   <div className="flex flex-col md:flex-row justify-between gap-6">
                      {/* Items */}
                      <div className="flex-1">
                         <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                            <FiPackage className="mr-2 text-gray-400" /> Items List
                         </h4>
                         <ul className="space-y-2">
                           {order.items.map((item, idx) => (
                              <li key={idx} className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                 <span className="font-medium text-gray-900 dark:text-white bg-gray-100 dark:bg-gray-700 w-6 h-6 rounded-full flex items-center justify-center mr-3">
                                   {item.quantity}
                                 </span>
                                 {item.name}
                              </li>
                           ))}
                         </ul>
                      </div>

                      {/* Status Tracker */}
                      <div className="flex-1 md:border-l md:border-gray-100 dark:md:border-gray-700 md:pl-6">
                         <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Live Status</h4>
                         <div className={`inline-flex items-center px-4 py-2 rounded-full font-medium text-sm ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)} {formatStatus(order.status)}
                         </div>

                         <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                           {order.status === 'delivered' ? (
                             <Button variant="outline" size="sm" className="w-full sm:w-auto">
                               Order Again
                             </Button>
                           ) : (
                             <Button size="sm" className="w-full sm:w-auto">
                               Track Driver
                             </Button>
                           )}
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          ))}
        </div>

      </div>
    </div>
  );
}
