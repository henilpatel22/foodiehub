'use client';

import React, { useState } from 'react';
import {
  useGetReservationsQuery,
  useUpdateReservationStatusMutation,
  useDeleteReservationMutation,
} from '@/store/slices/reservationApiSlice';
import { FiLoader, FiSearch, FiTrash2 } from 'react-icons/fi';

type Reservation = {
  _id: string;
  user: { name: string; email: string } | null;
  table: { tableNumber: number; capacity: number } | null;
  date: string;
  time: string;
  guestCount: number;
  status: string;
  specialRequests?: string;
  createdAt: string;
};

const STATUS_OPTIONS = ['pending', 'confirmed', 'cancelled'];

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
};

export default function AdminReservationsPage() {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const { data: reservations = [], isLoading, isError } = useGetReservationsQuery(undefined);
  const [updateReservationStatus] = useUpdateReservationStatusMutation();
  const [deleteReservation] = useDeleteReservationMutation();

  const filtered = (reservations as Reservation[]).filter((r) => {
    const matchSearch =
      (r.user?.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (r.user?.email || '').toLowerCase().includes(search.toLowerCase()) ||
      r._id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatusChange = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await updateReservationStatus({ id, status }).unwrap();
    } catch { /* silent */ }
    setUpdatingId(null);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteReservation(id).unwrap();
    } catch { /* silent */ }
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reservation Management</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View, confirm, or cancel all table reservations.</p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            placeholder="Search by customer name or email..."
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
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <FiLoader className="animate-spin text-orange-500" size={32} />
        </div>
      ) : isError ? (
        <div className="p-8 text-center text-red-500 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          Failed to load reservations. Please ensure you are logged in as admin.
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500">
                  <th className="p-4 font-semibold">Customer</th>
                  <th className="p-4 font-semibold">Date & Time</th>
                  <th className="p-4 font-semibold text-center">Guests</th>
                  <th className="p-4 font-semibold">Table</th>
                  <th className="p-4 font-semibold">Special Requests</th>
                  <th className="p-4 font-semibold text-center">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((r) => (
                  <tr key={r._id} className="hover:bg-orange-50/30 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-sm text-gray-900 dark:text-white">{r.user?.name || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{r.user?.email}</div>
                    </td>
                    <td className="p-4 text-sm text-gray-700 dark:text-gray-300">
                      <div>{new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                      <div className="text-xs text-gray-500">{r.time}</div>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {r.guestCount}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                      {r.table ? `Table ${r.table.tableNumber} (cap. ${r.table.capacity})` : '—'}
                    </td>
                    <td className="p-4 text-sm text-gray-500 dark:text-gray-400 max-w-[180px]">
                      <span className="line-clamp-2">{r.specialRequests || '—'}</span>
                    </td>
                    <td className="p-4 text-center">
                      {updatingId === r._id ? (
                        <FiLoader className="animate-spin text-orange-500 mx-auto" size={18} />
                      ) : (
                        <select
                          value={r.status}
                          onChange={(e) => handleStatusChange(r._id, e.target.value)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-xl border-0 focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer ${STATUS_STYLES[r.status] || 'bg-gray-100 text-gray-700'}`}
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {confirmDeleteId === r._id ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs px-2 py-1 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleDelete(r._id)}
                            disabled={deletingId === r._id}
                            className="text-xs px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg transition flex items-center gap-1"
                          >
                            {deletingId === r._id ? <FiLoader className="animate-spin" size={12} /> : null}
                            Confirm
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(r._id)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                          title="Delete"
                        >
                          <FiTrash2 size={17} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-gray-400">No reservations found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
