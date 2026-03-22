'use client';

import React from 'react';
import { FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign } from 'react-icons/fi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { useGetDashboardStatsQuery, useGetRecentOrdersQuery } from '@/store/slices/adminApiSlice';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const { data: statsData, isLoading: statsLoading } = useGetDashboardStatsQuery(undefined);
  const { data: recentOrders, isLoading: ordersLoading } = useGetRecentOrdersQuery(undefined);

  const stats = [
    { 
      name: 'Total Revenue', 
      value: statsData ? `₹${statsData.totalRevenue.toFixed(0)}` : '₹0', 
      change: '+0.0%', 
      icon: FiTrendingUp, 
      trend: 'up' 
    },
    { 
      name: 'Active Orders', 
      value: statsData ? statsData.activeOrdersCount.toString() : '0', 
      change: '+0.0%', 
      icon: FiShoppingBag, 
      trend: 'up' 
    },
    { 
      name: 'Total Customers', 
      value: statsData ? statsData.customersCount.toString() : '0', 
      change: '+0.0%', 
      icon: FiUsers, 
      trend: 'up' 
    },
    { 
      name: 'Reservations Today', 
      value: statsData ? statsData.reservationsTodayCount.toString() : '0', 
      change: '+0.0%', 
      icon: FiTrendingUp, 
      trend: 'up' 
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
         <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Here's what's happening with your restaurant today.</p>
         </div>
         <div className="text-sm text-gray-500 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
         </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name} className="border-0 shadow-sm transition-all hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    {stat.name}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
                    {statsLoading ? '...' : stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-xl ${
                  stat.trend === 'up' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : 'bg-red-100 text-red-600 dark:bg-red-900/30'
                }`}>
                  <stat.icon className="h-6 w-6" aria-hidden="true" />
                </div>
              </div>
              <div className="mt-4">
                <span className={`text-sm font-medium ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">from last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* Recent Orders Table */}
         <Card className="border-0 shadow-sm">
           <CardHeader className="bg-transparent pb-0 border-none">
             <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Orders</h2>
                <Link href="/admin/orders" className="text-orange-500 hover:text-orange-600 text-sm font-medium">View All</Link>
             </div>
           </CardHeader>
           <CardContent className="pt-4">
              <div className="overflow-x-auto">
                 <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead>
                       <tr>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                       {ordersLoading ? (
                         <tr>
                           <td colSpan={4} className="px-3 py-4 text-center text-gray-500 text-sm">Loading orders...</td>
                         </tr>
                       ) : recentOrders?.length === 0 ? (
                         <tr>
                            <td colSpan={4} className="px-3 py-4 text-center text-gray-500 text-sm">No recent orders.</td>
                         </tr>
                       ) : (
                         recentOrders?.map((order: any) => (
                          <tr key={order._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                             <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{order._id.substring(0, 8)}...</td>
                             <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{(order.user as any)?.name || 'Guest'}</td>
                             <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-medium">₹{order.totalPrice.toFixed(0)}</td>
                             <td className="px-3 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                  order.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {order.status.replace('_', ' ')}
                                </span>
                             </td>
                          </tr>
                         ))
                       )}
                    </tbody>
                 </table>
              </div>
           </CardContent>
         </Card>

         {/* Analytics Widget */}
         <Card className="border-0 shadow-sm bg-gradient-to-br from-orange-500 to-orange-600 text-white border-transparent overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <FiTrendingUp size={120} />
            </div>
            <CardContent className="p-8 h-full flex flex-col justify-center relative z-10">
               <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">AI Powerhouse</h3>
               <p className="text-orange-100 mb-8 max-w-sm text-sm">
                 Access advanced AI demand prediction, smart inventory management, and deep behavioral analytics.
               </p>
               <div className="flex gap-4">
                 <Link href="/admin/analytics" className="bg-white text-orange-600 px-6 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-sm">
                    View Analytics
                 </Link>
                 <Link href="/admin/inventory" className="bg-orange-400 text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-sm">
                    Manage Inventory
                 </Link>
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
