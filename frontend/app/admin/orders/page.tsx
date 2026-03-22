'use client';

import React, { useState } from 'react';
import { useGetOrdersQuery, useUpdateOrderStatusMutation } from '@/store/slices/orderApiSlice';
import { FiLoader, FiSearch, FiChevronDown } from 'react-icons/fi';

type OrderItem = { name: string; qty: number; price: number };
type Order = {
  _id: string;
  user: { name: string; email: string } | null;
  orderItems: OrderItem[];
  totalPrice: number;
  status: string;
  isPaid: boolean;
  paymentMethod: string;
  createdAt: string;
  shippingAddress: { street: string; city: string; state: string };
};

const STATUS_OPTIONS = ['placed', 'preparing', 'out_for_delivery', 'delivered'];

const STATUS_STYLES: Record<string, string> = {
  placed: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  preparing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  out_for_delivery: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
};

const STATUS_LABELS: Record<string, string> = {
  placed: 'Placed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

export default function AdminOrdersPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const { data: orders = [], isLoading, isError } = useGetOrdersQuery(undefined);
  const [updateOrderStatus] = useUpdateOrderStatusMutation();

  const filtered = (orders as Order[]).filter((o) => {
    const matchSearch =
      o._id.toLowerCase().includes(search.toLowerCase()) ||
      (o.user?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (o.user?.email || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus({ id: orderId, status }).unwrap();
    } catch { /* silent */ }
    setUpdatingId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Order Management</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View and update the status of all customer orders.</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search by order ID, customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
      </div>

      {/* Orders list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <FiLoader className="animate-spin text-orange-500" size={32} />
        </div>
      ) : isError ? (
        <div className="p-8 text-center text-red-500 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          Failed to load orders. Please ensure you are logged in as admin.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="p-10 text-center text-gray-400 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
              No orders found.
            </div>
          )}
          {filtered.map((order) => (
            <div key={order._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              {/* Order row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 gap-4">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-gray-500 dark:text-gray-400">#{order._id.slice(-8).toUpperCase()}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-800'}`}>
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                    {order.isPaid ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400">Paid</span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400">Unpaid</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-sm">
                    <span className="font-semibold text-gray-900 dark:text-white">{order.user?.name || 'Guest'}</span>
                    <span className="text-gray-500">{order.user?.email}</span>
                    <span className="text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {order.orderItems.length} item(s) · <span className="font-bold text-gray-900 dark:text-white">₹{order.totalPrice.toFixed(0)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {/* Status Dropdown */}
                  <div className="relative">
                    {updatingId === order._id ? (
                      <div className="px-4 py-2"><FiLoader className="animate-spin text-orange-500" size={18} /></div>
                    ) : (
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="pl-3 pr-8 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 appearance-none cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    )}
                  </div>
                  <button
                    onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                    className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                  >
                    <FiChevronDown
                      size={18}
                      className={`transition-transform ${expandedOrder === order._id ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {expandedOrder === order._id && (
                <div className="border-t border-gray-100 dark:border-gray-700 p-5 bg-gray-50 dark:bg-gray-900/30 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Delivery Address</p>
                      <p className="text-gray-700 dark:text-gray-300">
                        {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.state}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gray-400 mb-1">Payment</p>
                      <p className="text-gray-700 dark:text-gray-300 capitalize">{order.paymentMethod}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Order Items</p>
                    <div className="space-y-1.5">
                      {order.orderItems.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700">
                          <span>{item.name} × {item.qty}</span>
                          <span className="font-semibold">₹{(item.qty * item.price).toFixed(0)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
