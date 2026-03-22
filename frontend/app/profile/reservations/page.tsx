'use client';

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { 
  useGetMyReservationsQuery, 
  useDeleteReservationMutation,
  useUpdateReservationMutation 
} from '@/store/slices/reservationApiSlice';
import { useGetTableStatusQuery } from '@/store/slices/adminApiSlice';
import { RootState } from '@/store/store';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import TableLayout from '@/components/reservations/TableLayout';
import { 
  FiCalendar, FiClock, FiUsers, FiMapPin, FiTrash2, FiEdit2, 
  FiCheckCircle, FiXCircle, FiClock as FiClockIcon, FiChevronLeft,
  FiInfo, FiAlertCircle
} from 'react-icons/fi';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function MyReservationsPage() {
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  
  const { data: reservations, isLoading, refetch } = useGetMyReservationsQuery(undefined, {
    skip: !userInfo,
  });
  
  const [deleteReservation] = useDeleteReservationMutation();
  const [updateReservation, { isLoading: isUpdating }] = useUpdateReservationMutation();
  
  const [editingReservation, setEditingReservation] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    date: '',
    time: '',
    guestCount: 2,
    table: ''
  });
  const [tables, setTables] = useState<any[]>([]);
  const [showTableSelector, setShowTableSelector] = useState(false);

  const { data: tableStatus } = useGetTableStatusQuery(
    { date: editFormData.date, time: editFormData.time },
    { skip: !showTableSelector }
  );

  useEffect(() => {
    if (!userInfo) {
      router.push('/login');
    }
  }, [userInfo, router]);

  useEffect(() => {
    if (showTableSelector) {
      const fetchTables = async () => {
        const res = await fetch('http://localhost:5000/api/tables');
        const data = await res.json();
        setTables(data);
      };
      fetchTables();
    }
  }, [showTableSelector]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to cancel this reservation?')) {
      try {
        await deleteReservation(id).unwrap();
        refetch();
      } catch (err) {
        console.error('Failed to delete reservation:', err);
      }
    }
  };

  const handleEditClick = (res: any) => {
    setEditingReservation(res);
    setEditFormData({
      date: res.date.split('T')[0],
      time: res.time,
      guestCount: res.guestCount,
      table: res.table?._id || ''
    });
    setShowTableSelector(false);
  };

  const handleUpdate = async () => {
    try {
      await updateReservation({
        id: editingReservation._id,
        ...editFormData
      }).unwrap();
      setEditingReservation(null);
      refetch();
    } catch (err: any) {
      console.error('Update reservation failed:', err);
      const message = err?.data?.message || err?.message || 'Failed to update reservation. Please check your connection and try again.';
      alert(message);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'pending': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400';
      case 'cancelled': return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      case 'completed': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link href="/profile" className="text-orange-500 flex items-center space-x-2 text-sm font-medium mb-2 hover:underline">
            <FiChevronLeft />
            <span>Back to Profile</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Reservations</h1>
          <p className="text-gray-600 dark:text-gray-400">View and manage your upcoming table bookings</p>
        </div>
        <Button onClick={() => router.push('/booking')} className="hidden sm:flex items-center space-x-2">
          <FiCalendar />
          <span>New Booking</span>
        </Button>
      </div>

      <div className="space-y-6">
        {reservations?.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 p-12 rounded-3xl text-center border border-gray-100 dark:border-gray-700">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiCalendar className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Reservations Found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">You haven't made any table reservations yet.</p>
            <Button onClick={() => router.push('/booking')}>Book a Table Now</Button>
          </div>
        ) : (
          reservations?.map((res: any) => (
            <motion.div 
              key={res._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center shrink-0">
                  <FiCalendar className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {new Date(res.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </h3>
                    <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded-full ${getStatusColor(res.status)}`}>
                      {res.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <FiClock className="h-4 w-4 text-orange-500" />
                      <span>{res.time}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FiUsers className="h-4 w-4 text-orange-500" />
                      <span>{res.guestCount} Guests</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FiMapPin className="h-4 w-4 text-orange-500" />
                      <span>Table {res.table?.tableNumber || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3 md:ml-auto">
                {res.status === 'pending' || res.status === 'confirmed' ? (
                  <>
                    <button 
                      onClick={() => handleEditClick(res)}
                      className="p-3 text-gray-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-xl transition-all border border-gray-100 dark:border-gray-700"
                      title="Edit Booking"
                    >
                      <FiEdit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(res._id)}
                      className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all border border-gray-100 dark:border-gray-700"
                      title="Cancel Booking"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </>
                ) : (
                   <span className="text-xs text-gray-400 italic">This reservation is {res.status}</span>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingReservation && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setEditingReservation(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white dark:bg-gray-900 rounded-[40px] shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800"
            >
              <div className="p-8 sm:p-10">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Modify Reservation</h2>
                  <button onClick={() => setEditingReservation(null)} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <FiXCircle size={24} />
                  </button>
                </div>

                {!showTableSelector ? (
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <Input 
                        label="Date" 
                        type="date" 
                        value={editFormData.date}
                        onChange={(e) => setEditFormData({...editFormData, date: e.target.value})}
                        icon={<FiCalendar />}
                      />
                      <Input 
                        label="Time" 
                        type="time" 
                        value={editFormData.time}
                        onChange={(e) => setEditFormData({...editFormData, time: e.target.value})}
                        icon={<FiClock />}
                      />
                    </div>
                    <Input 
                      label="Guests" 
                      type="number" 
                      value={editFormData.guestCount}
                      onChange={(e) => setEditFormData({...editFormData, guestCount: Number(e.target.value)})}
                      icon={<FiUsers />}
                    />
                    
                    <div className="bg-amber-50 dark:bg-amber-900/10 p-4 rounded-2xl flex items-start space-x-3 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
                      <FiAlertCircle className="mt-1 shrink-0" />
                      <p className="text-sm">Changing your booking details may require selecting a new table based on availability.</p>
                    </div>

                    <div className="flex space-x-4 pt-4">
                      <Button variant="outline" className="flex-1 rounded-2xl" onClick={() => setEditingReservation(null)}>
                        Cancel
                      </Button>
                      <Button className="flex-1 rounded-2xl" onClick={() => setShowTableSelector(true)}>
                        Next: Pick Table
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
                      <TableLayout 
                        tables={tables} 
                        selectedTableId={editFormData.table} 
                        onSelectTable={(id) => setEditFormData({...editFormData, table: id})}
                        recommendations={[]}
                        reservedTableIds={tableStatus?.reservedTableIds || []}
                      />
                    </div>
                    
                    <div className="flex space-x-4 pt-4">
                      <Button variant="outline" className="flex-1 rounded-2xl" onClick={() => setShowTableSelector(false)}>
                        Back to Details
                      </Button>
                      <Button 
                        className="flex-1 rounded-2xl" 
                        onClick={handleUpdate}
                        disabled={!editFormData.table || isUpdating}
                        isLoading={isUpdating}
                      >
                        Complete Modification
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
