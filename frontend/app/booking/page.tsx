'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Calendar, Clock, Sparkles, ArrowRight, ArrowLeft, 
  CheckCircle, ShieldCheck, Heart, Info, Loader2, MapPin
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import TableLayout from '@/components/reservations/TableLayout';
import { 
  useGetBookingRecommendationsMutation, 
  useParseMagicBookingMutation,
  useGetTableStatusQuery 
} from '@/store/slices/adminApiSlice';
import { useCreateReservationMutation } from '@/store/slices/reservationApiSlice';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { logout } from '@/store/slices/authSlice';

const SmartBooking = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    guestCount: 2,
    date: new Date().toISOString().split('T')[0],
    time: '19:00',
    preference: '',
  });
  const [magicCommand, setMagicCommand] = useState('');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [tables, setTables] = useState<any[]>([]);
  
  const [magicStatus, setMagicStatus] = useState<string | null>(null);
  const [magicError, setMagicError] = useState<string | null>(null);
  
  const { data: tableStatus } = useGetTableStatusQuery(
    { date: formData.date, time: formData.time },
    { pollingInterval: 5000 } // Poll every 5 seconds for real-time updates
  );
  
  const [getRecommendations, { data: recommendations, isLoading: isRecLoading }] = useGetBookingRecommendationsMutation();
  const [parseMagicBooking, { isLoading: isMagicParsing }] = useParseMagicBookingMutation();
  const [createReservation, { isLoading: isBooking }] = useCreateReservationMutation();
  
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  useEffect(() => {
    const fetchTables = async () => {
      const res = await fetch('http://localhost:5000/api/tables');
      const data = await res.json();
      setTables(data);
    };
    fetchTables();
  }, []);

  const handleMagicBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!magicCommand.trim()) return;

    setMagicStatus('Parsing your command...');
    setMagicError(null);

    try {
      // 1. Parse natural language to booking details
      const details = await parseMagicBooking({ command: magicCommand }).unwrap();
      
      if (!details || Object.keys(details).length === 0) {
        throw new Error('Could not understand booking command. Please try again.');
      }

      setMagicStatus(`Found details: ${details.guestCount} guests, ${details.time} on ${details.date}`);

      const newFormData = {
        ...formData,
        ...details,
        guestCount: details.guestCount || formData.guestCount,
        date: details.date || formData.date,
        time: details.time || formData.time,
      };
      setFormData(newFormData);

      // 2. Automatically get recommendations
      setMagicStatus('Searching for the perfect table...');
      const recs = await getRecommendations(newFormData).unwrap();
      
      if (Array.isArray(recs) && recs.length > 0) {
        const topTable = recs[0];
        setSelectedTableId(topTable._id);
        setMagicStatus(`Selected Table ${topTable.tableNumber} in ${topTable.zone}`);

        if (!userInfo || !userInfo.token) {
           if (userInfo) dispatch(logout());
           setMagicError('Please log in first to secure this table! Redirecting...');
           setMagicStatus(null);
           setTimeout(() => router.push('/login'), 2000);
           return;
        }

        // 3. Automatically create reservation
        setMagicStatus('Finalizing your booking...');
        await createReservation({
          ...newFormData,
          table: topTable._id
        }).unwrap();

        // 4. Jump straight to success
        setStep(4);
        setMagicCommand('');
        setMagicStatus(null);
      } else {
         // Fallback to step 1 with filled data if no tables found or AI fails
         setMagicError('No tables available for this time. Try another slot.');
         setStep(1);
         setMagicStatus(null);
      }
    } catch (err: any) {
      console.error('Magic booking failed:', err);
      const errorMessage = err?.data?.message || err?.message || 'Something went wrong. Please try manual booking.';
      setMagicError(errorMessage);
      setMagicStatus(null);
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      await getRecommendations({
        guestCount: formData.guestCount,
        date: formData.date,
        time: formData.time,
        preference: formData.preference
      });
      setStep(2);
    } else if (step === 2) {
      if (!selectedTableId) return;
      setStep(3);
    }
  };

  const handleConfirm = async () => {
    if (!userInfo || !userInfo.token) {
       if (userInfo) dispatch(logout());
       router.push('/login');
       return;
    }
    try {
      await createReservation({ ...formData, table: selectedTableId }).unwrap();
      setStep(4);
    } catch (err) {
      console.error('Booking failed:', err);
    }
  };

  const selectedTable = tables.find(t => t._id === selectedTableId);
  const bgImage = selectedTable?.zone === 'VIP' ? '/images/vip_zone.png' : '/images/premium_bg.png';
  const recommendedIds = Array.isArray(recommendations) 
    ? recommendations.map((r: any) => r._id?.toString()).filter(id => !!id) 
    : [];

  return (
    <div className="relative min-h-screen bg-white dark:bg-[#050505] transition-colors duration-500 overflow-hidden">
      {/* Immersive Background */}
      <AnimatePresence mode="wait">
        <motion.div
           key={bgImage}
           initial={{ opacity: 0 }}
           animate={{ opacity: 0.15 }} // Reduced opacity for light mode
           exit={{ opacity: 0 }}
           transition={{ duration: 1.5 }}
           className="absolute inset-0 z-0 dark:opacity-60"
        >
          <img src={bgImage} alt="Restaurant Atmosphere" className="w-full h-full object-cover scale-110" />
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent dark:from-[#050505] dark:via-[#050505]/80 dark:to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen">
        {/* Left Side: Brand & Atmosphere */}
        <div className="hidden lg:flex flex-col justify-center p-20">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center space-x-2 text-amber-600 dark:text-orange-500 mb-6">
               <Sparkles size={24} />
               <span className="text-sm font-black uppercase tracking-[0.3em] font-mono">Premium Dining</span>
            </div>
            <h1 className="text-7xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-[0.9] mb-8">
              Claim Your <br /> <span className="text-amber-500 dark:text-orange-500">Perfect Spot</span>
            </h1>
            <p className="text-gray-500 dark:text-white/40 text-lg max-w-md leading-relaxed mb-12">
              Experience dining redefined with our AI-powered seat selection. Tell us your mood, and we'll find the ambience that matches.
            </p>
            
            <div className="flex items-center space-x-12">
               <div className="space-y-1">
                  <p className="text-gray-900 dark:text-white font-black text-2xl">4.9/5</p>
                  <p className="text-gray-400 dark:text-white/30 text-[10px] uppercase font-bold tracking-widest">Customer Rating</p>
               </div>
               <div className="w-px h-10 bg-gray-200 dark:bg-white/10" />
               <div className="space-y-1">
                  <p className="text-gray-900 dark:text-white font-black text-2xl">12k+</p>
                  <p className="text-gray-400 dark:text-white/30 text-[10px] uppercase font-bold tracking-widest">Successful Bookings</p>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Interactive Booking Hub */}
        <div className="flex flex-col justify-center p-4 lg:p-20 relative">
          {/* Stepper Header */}
          <div className="flex items-center space-x-6 mb-12 px-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`flex items-center space-x-3 ${step === i ? 'opacity-100' : 'opacity-30'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs transition-colors duration-300 ${
                  step >= i ? 'bg-amber-500 dark:bg-orange-500 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-400 dark:text-white'
                }`}>
                  {i}
                </div>
                <span className="hidden sm:block text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-white">
                  {i === 1 ? 'Details' : i === 2 ? 'The Spot' : 'Confirm'}
                </span>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="bg-gray-50/80 dark:bg-white/5 backdrop-blur-3xl p-10 rounded-[60px] border border-gray-200 dark:border-white/10 shadow-2xl dark:shadow-none overflow-hidden relative"
              >
                {/* Magic Command Center */}
                <div className="mb-12">
                   <div className="flex items-center space-x-2 mb-4">
                      <div className="p-2 bg-amber-500/20 dark:bg-orange-500/20 rounded-xl">
                        <Sparkles className="text-amber-600 dark:text-orange-500 animate-pulse" size={18} />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 dark:text-white">Magic Command Mode</span>
                   </div>
                   <form onSubmit={handleMagicBooking} className="relative group">
                      <input 
                        className="w-full bg-white dark:bg-white/5 border-2 border-gray-100 dark:border-white/10 p-6 rounded-[30px] text-gray-900 dark:text-white font-medium placeholder:text-gray-300 dark:placeholder:text-white/20 outline-none focus:border-amber-500/50 dark:focus:border-orange-500/50 transition-all pr-32"
                        placeholder="e.g. 'Table for 4 tomorrow at 8pm'"
                        value={magicCommand}
                        onChange={(e) => setMagicCommand(e.target.value)}
                        disabled={isMagicParsing}
                      />
                      <button 
                        type="submit"
                        disabled={isMagicParsing || !magicCommand.trim()}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-amber-500 dark:bg-orange-500 text-white font-black uppercase text-[10px] tracking-widest px-6 py-3 rounded-2xl hover:bg-amber-600 dark:hover:bg-orange-600 transition-all disabled:opacity-50"
                      >
                         {(isMagicParsing || isRecLoading || isBooking) ? <Loader2 size={16} className="animate-spin" /> : 'Magic Book'}
                      </button>
                   </form>

                   <div className="flex flex-wrap gap-2 mt-4">
                      {[
                        "Table for 4 tonight 8pm",
                        "2 tomorrow at 7",
                        "Solo dinner",
                        "Couple window seat",
                        "4 8pm"
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setMagicCommand(suggestion)}
                          className="text-[10px] font-black uppercase tracking-widest bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/40 px-4 py-3 rounded-2xl hover:bg-amber-500/10 dark:hover:bg-orange-500/10 hover:text-amber-600 dark:hover:text-orange-500 border border-transparent hover:border-amber-500/20 dark:hover:border-orange-500/20 transition-all"
                        >
                          {suggestion}
                        </button>
                      ))}
                   </div>

                   {/* Status Console */}
                   <AnimatePresence>
                    {(magicStatus || magicError) && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className={`mt-4 p-4 rounded-3xl border flex items-center justify-between gap-3 ${
                          magicError 
                            ? 'bg-red-500/10 border-red-500/20 text-red-500' 
                            : 'bg-amber-500/10 border-amber-500/20 dark:bg-orange-500/10 dark:border-orange-500/20 text-amber-600 dark:text-orange-400'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {magicError ? (
                            <Info className="w-5 h-5 shrink-0" />
                          ) : (
                            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          )}
                          <span className="text-xs font-black uppercase tracking-widest">
                            {magicError || magicStatus}
                          </span>
                        </div>
                        {!magicError && (
                          <motion.div 
                            animate={{ opacity: [0.4, 1, 0.4] }} 
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="text-[8px] font-black uppercase tracking-[0.3em] bg-amber-500/20 dark:bg-orange-500/20 px-3 py-1 rounded-full text-amber-600 dark:text-orange-500"
                          >
                            AI Processing
                          </motion.div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="mb-10 flex items-center justify-between">
                   <div>
                      <h2 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-2">Details</h2>
                      <div className="flex items-center space-x-2 text-gray-400 dark:text-white/30 text-[10px] uppercase font-bold tracking-widest">
                          <MapPin size={12} className="text-amber-500 dark:text-orange-500" />
                          <span>Metropolitan Branch</span>
                      </div>
                   </div>
                   <div className="h-px bg-gray-200 dark:bg-white/10 flex-1 mx-8" />
                   <span className="text-[10px] font-black text-gray-300 dark:text-white/20 uppercase tracking-widest">Or Use Manual mode</span>
                </div>

                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <Input label="Guests" type="number" value={formData.guestCount}
                      onChange={(e) => setFormData({...formData, guestCount: Number(e.target.value)})} 
                      icon={<Users size={16} />} />
                    <Input label="Time" type="time" value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})} 
                      icon={<Clock size={16} />} />
                  </div>
                  <Input label="Date" type="date" value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})} 
                    icon={<Calendar size={16} />} />
                  
                  <div className="p-8 bg-gray-100/50 dark:bg-black/40 rounded-[40px] border border-gray-100 dark:border-white/5">
                    <div className="flex items-center space-x-2 mb-4">
                      <Heart size={16} className="text-amber-500 dark:text-orange-500 fill-amber-500 dark:fill-orange-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-white/60">Your Ambience Preferences</span>
                    </div>
                    <textarea 
                      placeholder="E.g. 'Quiet window seat' or 'Near the music'..."
                      className="w-full h-24 bg-transparent text-gray-900 dark:text-white text-sm outline-none resize-none placeholder:text-gray-300 dark:placeholder:text-white/20"
                      value={formData.preference}
                      onChange={(e) => setFormData({...formData, preference: e.target.value})}
                    />
                  </div>
                  
                  <Button className="w-full rounded-2xl py-8 text-lg font-black uppercase tracking-widest bg-gradient-to-r from-amber-500 to-orange-600 dark:from-orange-500 dark:to-orange-700 text-white shadow-[0_20px_40px_rgba(249,115,22,0.2)] transition-all hover:translate-y-[-2px] hover:shadow-[0_25px_50px_rgba(249,115,22,0.3)] border-0" onClick={handleNext}>
                    Next Step <ArrowRight className="ml-2" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="w-full max-w-3xl"
              >
                <TableLayout 
                  tables={tables} 
                  selectedTableId={selectedTableId} 
                  onSelectTable={setSelectedTableId} 
                  recommendations={recommendedIds} 
                  reservedTableIds={tableStatus?.reservedTableIds || []}
                />
                <div className="mt-8 flex items-center justify-between">
                   <Button variant="outline" className="rounded-2xl border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/60" onClick={() => setStep(1)}>
                      <ArrowLeft className="mr-2" size={16} /> Previous
                   </Button>
                   <Button disabled={!selectedTableId} className="rounded-2xl px-12 font-black uppercase tracking-widest bg-amber-500 dark:bg-orange-500 text-white border-0" onClick={handleNext}>
                      Confirm Selection
                   </Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50/80 dark:bg-white/5 backdrop-blur-3xl p-12 rounded-[60px] border border-gray-200 dark:border-white/10 text-center max-w-md mx-auto"
              >
                <div className="w-24 h-24 bg-amber-500 dark:bg-orange-500 rounded-[40px] flex items-center justify-center mx-auto mb-10 text-white shadow-2xl shadow-amber-500/20 dark:shadow-orange-500/20">
                  <ShieldCheck size={48} />
                </div>
                <h2 className="text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-6">Reservation</h2>
                <div className="space-y-4 mb-10">
                  <div className="flex justify-between text-xs py-3 border-b border-gray-100 dark:border-white/5">
                    <span className="text-gray-400 dark:text-white/40 uppercase font-black">Date & Time</span>
                    <span className="text-gray-900 dark:text-white font-black">{formData.date} @ {formData.time}</span>
                  </div>
                  <div className="flex justify-between text-xs py-3 border-b border-gray-100 dark:border-white/5">
                    <span className="text-gray-400 dark:text-white/40 uppercase font-black">Guests</span>
                    <span className="text-gray-900 dark:text-white font-black">{formData.guestCount} People</span>
                  </div>
                  <div className="flex justify-between text-xs py-3 border-b border-gray-100 dark:border-white/5">
                    <span className="text-gray-400 dark:text-white/40 uppercase font-black">Selected Spot</span>
                    <span className="text-amber-600 dark:text-orange-500 font-black">Table {selectedTable?.tableNumber} ({selectedTable?.zone})</span>
                  </div>
                </div>
                <Button className="w-full rounded-2xl py-6 font-black uppercase tracking-widest bg-gradient-to-r from-amber-500 to-orange-600 dark:from-orange-500 dark:to-orange-700 text-white border-0 shadow-xl" onClick={handleConfirm} disabled={isBooking}>
                   {isBooking ? <Loader2 className="animate-spin mx-auto" /> : 'Confirm Now'}
                </Button>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center bg-gray-50/80 dark:bg-white/5 backdrop-blur-3xl p-16 rounded-[60px] border border-gray-200 dark:border-white/10 max-w-lg mx-auto"
              >
                <div className="w-24 h-24 bg-green-500 text-white rounded-[40px] flex items-center justify-center mx-auto mb-10 shadow-2xl shadow-green-500/30">
                  <CheckCircle size={48} />
                </div>
                <h2 className="text-5xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-6">Confirmed!</h2>
                <p className="text-gray-500 dark:text-white/40 text-lg mb-12">
                  Your table for <span className="text-amber-600 dark:text-orange-500 font-black tracking-tight">{formData.date} at {formData.time}</span> is secured. 
                </p>
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 justify-center">
                   <Button className="rounded-2xl px-10 py-6 font-black uppercase bg-amber-500 dark:bg-orange-500 text-white border-0" onClick={() => router.push('/profile')}>
                      My Bookings
                   </Button>
                   <Button variant="outline" className="rounded-2xl px-10 py-6 border-gray-200 dark:border-white/10 text-gray-500 dark:text-white font-black uppercase hover:bg-gray-100 dark:hover:bg-white/5" onClick={() => router.push('/')}>
                      Back Home
                   </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SmartBooking;
