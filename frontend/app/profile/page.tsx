'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useGetProfileQuery, useUpdateProfileMutation } from '@/store/slices/authApiSlice';
import { setCredentials } from '@/store/slices/authSlice';
import { RootState } from '@/store/store';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { FiUser, FiMail, FiPhone, FiMapPin, FiLock, FiCalendar, FiPackage } from 'react-icons/fi';
import Link from 'next/link';

export default function ProfilePage() {
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const router = useRouter();
  const dispatch = useDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const { data: profile, isLoading: isLoadingProfile, refetch } = useGetProfileQuery(undefined, {
    skip: !userInfo,
  });

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  useEffect(() => {
    if (!userInfo) {
      router.push('/login');
    } else if (profile) {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setPhone(profile.phone || '');
      setStreet(profile.address?.street || '');
      setCity(profile.address?.city || '');
      setState(profile.address?.state || '');
      setZipCode(profile.address?.zipCode || '');
    }
  }, [userInfo, profile, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setSuccess(false);

    if (password && password !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    try {
      const res = await updateProfile({
        name,
        email,
        phone,
        address: {
          street,
          city,
          state,
          zipCode,
        },
        password: password || undefined,
      }).unwrap();
      
      dispatch(setCredentials({ ...res }));
      setSuccess(true);
      setMessage('Profile updated successfully');
      setPassword('');
      setConfirmPassword('');
      refetch();
    } catch (err: any) {
      setMessage(err?.data?.message || err.error || 'Failed to update profile');
    }
  };

  if (isLoadingProfile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
            <div className="w-24 h-24 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden border-4 border-white dark:border-gray-800 shadow-md">
              {userInfo?.profilePicture && userInfo.profilePicture !== 'default.jpg' ? (
                <img 
                  src={userInfo.profilePicture} 
                  alt={userInfo.name} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <FiUser className="h-12 w-12 text-orange-500" />
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{userInfo?.role}</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="flex flex-col">
              <Link href="/profile" className="flex items-center space-x-3 p-4 bg-orange-50 dark:bg-gray-700 text-orange-600 dark:text-orange-400 font-medium border-l-4 border-orange-500">
                <FiUser className="h-5 w-5" />
                <span>My Profile</span>
              </Link>
              <Link href="/orders" className="flex items-center space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">
                <FiPackage className="h-5 w-5" />
                <span>My Orders</span>
              </Link>
              <Link href="/profile/reservations" className="flex items-center space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">
                <FiCalendar className="h-5 w-5" />
                <span>My Reservations</span>
              </Link>

            </div>
          </div>
        </div>

        {/* Form Area */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profile Settings</h1>
              <p className="text-gray-600 dark:text-gray-400">Manage your account information and address</p>
            </div>

            {message && (
              <div className={`mb-6 p-4 rounded-xl text-sm ${success ? 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  icon={<FiUser />}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  required
                />
                <Input
                  label="Email Address"
                  icon={<FiMail />}
                  value={email}
                  disabled
                  placeholder="email@example.com"
                />
                <Input
                  label="Phone Number"
                  icon={<FiPhone />}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                  <FiMapPin className="text-orange-500" />
                  <span>Delivery Address</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <Input
                      label="Street Address"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Street name and house number"
                    />
                  </div>
                  <Input
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                  />
                  <Input
                    label="State / Province"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State"
                  />
                  <Input
                    label="Zip / Postal Code"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Zip code"
                  />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
                  <FiLock className="text-orange-500" />
                  <span>Security</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="New Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                  />
                  <Input
                    label="Confirm New Password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Leave blank to keep current"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  isLoading={isUpdating}
                  className="px-8"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
