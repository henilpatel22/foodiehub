'use client';

import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  FiTrendingUp, FiShoppingBag, FiUsers, FiDollarSign, 
  FiAlertCircle, FiArrowUpRight, FiArrowDownRight, FiCalendar
} from 'react-icons/fi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useGetAnalyticsQuery } from '@/store/slices/adminApiSlice';
import { Loader2 } from 'lucide-react';

const COLORS = ['#f97316', '#3b82f6', '#10b981', '#f43f5e', '#8b5cf6'];

const AdminAnalytics = () => {
  const { data, isLoading, error } = useGetAnalyticsQuery(undefined);

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/20">
        <FiAlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-red-900 dark:text-red-400">Error Loading Analytics</h3>
        <p className="text-red-600 dark:text-red-500/70 mt-2">Please check your connection and try again.</p>
      </div>
    );
  }

  const { summary, salesByCategory, lowStockItems } = data;

  return (
    <div className="space-y-8 p-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Revenue', value: `$${summary.totalRevenue.toLocaleString()}`, icon: FiDollarSign, color: 'text-green-500', bg: 'bg-green-500/10' },
          { label: 'Total Orders', value: summary.totalOrders, icon: FiShoppingBag, color: 'text-orange-500', bg: 'bg-orange-500/10' },
          { label: 'Total Customers', value: summary.totalCustomers, icon: FiUsers, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Reservations', value: summary.totalReservations, icon: FiCalendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        ].map((item, idx) => (
          <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{item.label}</p>
                  <h3 className="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{item.value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                  <item.icon size={24} />
                </div>
              </div>
              <div className="flex items-center mt-4 text-xs">
                <span className="flex items-center text-green-500 font-bold bg-green-500/10 px-2 py-1 rounded-lg">
                  <FiArrowUpRight className="mr-1" /> 12%
                </span>
                <span className="ml-2 text-gray-400">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales by Category Chart */}
        <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-gray-800/50 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-100 dark:border-gray-800">
            <CardTitle className="text-lg font-bold flex items-center">
              <FiTrendingUp className="mr-2 text-orange-500" /> Top Selling Items
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByCategory}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f97316" stopOpacity={0.8}/>
                      <stop offset="100%" stopColor="#f97316" stopOpacity={0.2}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{fill: 'rgba(249, 115, 22, 0.05)'}}
                  />
                  <Bar dataKey="revenue" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Distribution (Pie Chart) */}
        <Card className="border-none shadow-sm bg-white dark:bg-gray-800/50 backdrop-blur-sm">
          <CardHeader className="border-b border-gray-100 dark:border-gray-800">
            <CardTitle className="text-lg font-bold">Revenue Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={salesByCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="revenue"
                    nameKey="_id"
                  >
                    {salesByCategory.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      <Card className="border-none shadow-sm bg-white dark:bg-gray-800/50 backdrop-blur-sm">
        <CardHeader className="border-b border-gray-100 dark:border-gray-800 flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center">
            <FiAlertCircle className="mr-2 text-red-500" /> Low Stock Alerts
          </CardTitle>
          <span className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            {lowStockItems.length} items low
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 text-[10px] uppercase tracking-widest text-gray-400">
                  <th className="px-6 py-4">Item Name</th>
                  <th className="px-6 py-4">Current Stock</th>
                  <th className="px-6 py-4">Threshold</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {lowStockItems.length > 0 ? lowStockItems.map((item: any) => (
                  <tr key={item._id} className="text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900 dark:text-white uppercase tracking-tight">{item.name}</td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{item.quantity} {item.unit}</td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{item.minThreshold} {item.unit}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] font-bold rounded-lg uppercase">Critical</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">All stock levels are healthy!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminAnalytics;
