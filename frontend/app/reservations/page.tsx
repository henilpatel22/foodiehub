'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiCalendar, FiClock, FiUsers, FiCheckCircle, FiAlertCircle, FiLoader } from 'react-icons/fi';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useCreateReservationMutation } from '@/store/slices/reservationApiSlice';
import { useSelector } from 'react-redux';

export default function ReservationsPage() {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState('2');
  const [isBooked, setIsBooked] = useState(false);
  const [specialRequests, setSpecialRequests] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { userInfo } = useSelector((state: any) => state.auth);
  const [createReservation, { isLoading }] = useCreateReservationMutation();

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (!userInfo) {
      router.push('/login?redirect=/reservations');
      return;
    }

    if (!date || !time || !guests) return;

    try {
      await createReservation({
        date,
        time,
        guestCount: parseInt(guests) || 2,
        specialRequests,
      }).unwrap();
      setIsBooked(true);
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      setBookingError(error?.data?.message || 'Failed to create reservation. Please try again.');
    }
  };

  if (!isMounted) return null;


  if (isBooked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 p-10 rounded-3xl shadow-xl text-center border border-gray-100 dark:border-gray-700">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">Reservation Confirmed!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Thank you for booking with FoodieHub. We've sent a confirmation email with the details.
          </p>
          <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-2xl mb-8 text-left space-y-3">
             <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-3">
               <span className="text-gray-500 dark:text-gray-400">Date</span>
               <span className="font-semibold text-gray-900 dark:text-white">{date}</span>
             </div>
             <div className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-3">
               <span className="text-gray-500 dark:text-gray-400">Time</span>
               <span className="font-semibold text-gray-900 dark:text-white">{time}</span>
             </div>
             <div className="flex justify-between">
               <span className="text-gray-500 dark:text-gray-400">Guests</span>
               <span className="font-semibold text-gray-900 dark:text-white">{guests} People</span>
             </div>
          </div>
          <Button onClick={() => window.location.href = '/'} className="w-full">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl tracking-tight mb-4">
              Book a <span className="text-orange-500">Table</span>
            </h1>
            <p className="max-w-xl mx-auto text-xl text-gray-500 dark:text-gray-400">
               Reserve your spot for an unforgettable dining experience.
            </p>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Booking Form */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Reservation Details</h2>
              <form onSubmit={handleBooking} className="space-y-6">
                 
                 {/* Row 1: Date & Time */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                         <FiCalendar className="mr-2 text-orange-500" />
                         Date
                      </label>
                      <Input
                        type="date"
                        required
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full"
                        min={new Date().toISOString().split('T')[0]} // prevent past dates
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                         <FiClock className="mr-2 text-orange-500" />
                         Time
                      </label>
                      <Input
                        type="time"
                        required
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full"
                      />
                    </div>
                 </div>

                 {/* Row 2: Guests */}
                 <div className="space-y-2">
                    <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                       <FiUsers className="mr-2 text-orange-500" />
                       Number of Guests
                    </label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white transition-colors"
                      required
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, '9+'].map((num) => (
                        <option key={num} value={num}>{num} {num === 1 ? 'Person' : 'People'}</option>
                      ))}
                    </select>
                 </div>

                 {/* Row 3: Special Requests */}
                 <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                       Special Requests (Optional)
                    </label>
                    <textarea
                      rows={4}
                      className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-orange-500 focus:border-orange-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white transition-colors resize-none"
                      placeholder="e.g., Anniversary dinner, window seat preferred..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                    ></textarea>
                 </div>

                 {/* Error message */}
                 {bookingError && (
                   <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                     <FiAlertCircle size={16} className="shrink-0" />
                     {bookingError}
                   </div>
                 )}

                 {/* Login prompt if not logged in */}
                 {!userInfo && (
                   <p className="text-sm text-center text-gray-500 dark:text-gray-400">
                     You must be <a href="/login?redirect=/reservations" className="text-orange-500 font-medium hover:underline">logged in</a> to make a reservation.
                   </p>
                 )}

                 <Button type="submit" size="lg" className="w-full shadow-lg shadow-orange-500/20" isLoading={isLoading}>
                   {isLoading ? (
                     <span className="flex items-center gap-2"><FiLoader className="animate-spin" size={18} /> Booking...</span>
                   ) : 'Confirm Reservation'}
                 </Button>
              </form>
            </div>

            {/* Illustration / Info */}
            <div className="hidden lg:flex flex-col justify-center space-y-8 rounded-3xl overflow-hidden relative min-h-[500px]">
               <Image
                 src="https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=1000&auto=format&fit=crop"
                 alt="Restaurant Interior"
                 fill
                 className="object-cover"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
               <div className="absolute bottom-0 left-0 p-10 text-white z-10 w-full">
                  <h3 className="text-3xl font-bold mb-4">The Perfect Atmosphere</h3>
                  <p className="text-gray-300 leading-relaxed mb-6">
                    Enjoy our carefully curated ambient lighting, comfortable seating, and attentive service that makes every meal special.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                       <p className="text-orange-400 font-bold mb-1">Opening Hours</p>
                       <p className="text-sm text-gray-300">Mon-Sun: 11AM - 11PM</p>
                     </div>
                     <div>
                       <p className="text-orange-400 font-bold mb-1">Contact</p>
                       <p className="text-sm text-gray-300">+1 (555) 123-4567</p>
                     </div>
                  </div>
               </div>
            </div>

         </div>
      </div>
    </div>
  );
}
