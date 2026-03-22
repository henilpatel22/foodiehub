'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useResetPasswordMutation } from '@/store/slices/authApiSlice';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { FiLock, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const router = useRouter();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }

    try {
      await resetPassword({ token: token as string, password }).unwrap();
      setIsSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setMessage(err?.data?.message || err.error || 'Failed to reset password');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reset Password</h1>
          <p className="text-gray-600 dark:text-gray-400">Enter your new password below.</p>
        </div>

        {message && (
          <div className={`mb-6 p-3 rounded-lg text-sm text-center flex items-center justify-center ${
            isSuccess 
              ? 'bg-green-50 dark:bg-green-900/30 text-green-500 dark:text-green-400' 
              : 'bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400'
          }`}>
            {isSuccess ? <FiCheckCircle className="mr-2" /> : <FiAlertCircle className="mr-2" />}
            {message}
          </div>
        )}

        {isSuccess ? (
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Your password has been successfully reset.</p>
            <p className="text-sm text-gray-500">Redirecting to login page...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="New Password"
              type="password"
              icon={<FiLock />}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              icon={<FiLock />}
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Update Password
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
