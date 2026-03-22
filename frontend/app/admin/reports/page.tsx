'use client';

import React from 'react';
import { useGetReportsQuery } from '@/store/slices/adminApiSlice';
import { FiLoader, FiTrendingUp, FiShoppingBag, FiUsers, FiCalendar, FiDollarSign } from 'react-icons/fi';

type DayData = { date: string; revenue: number; orders: number };
type TopItem = { name: string; qty: number; revenue: number };
type StatusBreakdown = { _id: string; count: number };

const ORDER_STATUS_COLORS: Record<string, string> = {
  placed: '#f59e0b',
  preparing: '#3b82f6',
  out_for_delivery: '#a855f7',
  delivered: '#22c55e',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  placed: 'Placed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

const RESERVATION_STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#22c55e',
  cancelled: '#ef4444',
};

export default function AdminReportsPage() {
  const { data, isLoading, isError } = useGetReportsQuery(undefined);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <FiLoader className="animate-spin text-orange-500 mx-auto" size={36} />
          <p className="text-gray-500 dark:text-gray-400">Loading reports...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center text-red-500 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        Failed to load reports. Please ensure you are logged in as admin.
      </div>
    );
  }

  const { last7Days = [], topItems = [], orderStatusBreakdown = [], reservationStatusBreakdown = [], summary } = data || {};

  const maxRevenue = Math.max(...last7Days.map((d: DayData) => d.revenue), 1);
  const maxOrders = Math.max(...last7Days.map((d: DayData) => d.orders), 1);
  const maxQty = Math.max(...topItems.map((i: TopItem) => i.qty), 1);

  const totalOrderCount = orderStatusBreakdown.reduce((acc: number, s: StatusBreakdown) => acc + s.count, 0) || 1;
  const totalReservationCount = reservationStatusBreakdown.reduce((acc: number, s: StatusBreakdown) => acc + s.count, 0) || 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports & Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your restaurant&apos;s performance.</p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `$${summary?.totalRevenue?.toFixed(2) || '0.00'}`, icon: FiDollarSign, color: 'orange' },
          { label: 'Total Orders', value: summary?.totalOrders ?? 0, icon: FiShoppingBag, color: 'blue' },
          { label: 'Total Customers', value: summary?.totalCustomers ?? 0, icon: FiUsers, color: 'purple' },
          { label: 'Total Reservations', value: summary?.totalReservations ?? 0, icon: FiCalendar, color: 'green' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          const colorMap: Record<string, string> = {
            orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
            blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
            purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
            green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
          };
          return (
            <div key={kpi.label} className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className={`inline-flex p-2.5 rounded-xl ${colorMap[kpi.color]} mb-3`}>
                <Icon size={20} />
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{kpi.value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{kpi.label}</div>
            </div>
          );
        })}
      </div>

      {/* Revenue chart (last 7 days) */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center gap-2 mb-6">
          <FiTrendingUp className="text-orange-500" size={20} />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Revenue — Last 7 Days</h2>
        </div>
        <div className="flex items-end gap-3 h-48">
          {last7Days.map((day: DayData, i: number) => {
            const heightPct = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  ${day.revenue.toFixed(0)}
                </div>
                <div className="w-full relative flex flex-col justify-end" style={{ height: '160px' }}>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500 transition-all cursor-pointer shadow-sm"
                    style={{ height: `${Math.max(heightPct, 2)}%`, minHeight: '4px' }}
                    title={`$${day.revenue.toFixed(2)}`}
                  />
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center whitespace-nowrap overflow-hidden max-w-full" style={{ fontSize: '10px' }}>
                  {day.date.split(',')[0]}
                </div>
              </div>
            );
          })}
        </div>
        {last7Days.every((d: DayData) => d.revenue === 0) && (
          <p className="text-center text-gray-400 text-sm mt-2">No delivered orders in the last 7 days.</p>
        )}
      </div>

      {/* Orders per day + Top items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders per day */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Orders Per Day</h2>
          <div className="space-y-3">
            {last7Days.map((day: DayData, i: number) => {
              const pct = maxOrders > 0 ? (day.orders / maxOrders) * 100 : 0;
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-20 shrink-0">
                    {day.date.split(',')[0]}
                  </span>
                  <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{ width: `${Math.max(pct, day.orders > 0 ? 2 : 0)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-6 text-right">{day.orders}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top selling items */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Top Selling Items</h2>
          {topItems.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No sales data yet.</p>
          ) : (
            <div className="space-y-4">
              {topItems.map((item: TopItem, i: number) => {
                const pct = maxQty > 0 ? (item.qty / maxQty) * 100 : 0;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-800 dark:text-gray-200 truncate max-w-[60%]">{item.name}</span>
                      <span className="text-gray-500 shrink-0">{item.qty} sold · <span className="font-semibold text-gray-700 dark:text-gray-300">${item.revenue.toFixed(2)}</span></span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.max(pct, 2)}%`,
                          background: `hsl(${25 + i * 30}, 80%, 55%)`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Order Status + Reservation Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Order Status Breakdown</h2>
          {orderStatusBreakdown.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {orderStatusBreakdown.map((s: StatusBreakdown) => {
                const pct = (s.count / totalOrderCount) * 100;
                const color = ORDER_STATUS_COLORS[s._id] || '#6b7280';
                return (
                  <div key={s._id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{ORDER_STATUS_LABELS[s._id] || s._id}</span>
                      <span className="text-gray-500">{s.count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4">
            {orderStatusBreakdown.map((s: StatusBreakdown) => (
              <div key={s._id} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ORDER_STATUS_COLORS[s._id] || '#6b7280' }} />
                <span className="text-xs text-gray-500">{ORDER_STATUS_LABELS[s._id] || s._id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reservation Status Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Reservation Status Breakdown</h2>
          {reservationStatusBreakdown.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No reservations yet.</p>
          ) : (
            <div className="space-y-3">
              {reservationStatusBreakdown.map((s: StatusBreakdown) => {
                const pct = (s.count / totalReservationCount) * 100;
                const color = RESERVATION_STATUS_COLORS[s._id] || '#6b7280';
                return (
                  <div key={s._id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700 dark:text-gray-300 capitalize">{s._id}</span>
                      <span className="text-gray-500">{s.count} ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${Math.max(pct, 2)}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          {/* Legend */}
          <div className="flex flex-wrap gap-3 mt-4">
            {reservationStatusBreakdown.map((s: StatusBreakdown) => (
              <div key={s._id} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RESERVATION_STATUS_COLORS[s._id] || '#6b7280' }} />
                <span className="text-xs text-gray-500 capitalize">{s._id}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
