'use client';

import React, { useState } from 'react';
import { FiSearch, FiTrash2, FiUser, FiMail, FiPhone, FiShield } from 'react-icons/fi';
import { useGetUsersQuery, useDeleteUserMutation } from '@/store/slices/authApiSlice';
import Input from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: users, isLoading, error, refetch } = useGetUsersQuery(undefined);
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteUser(id).unwrap();
        refetch();
      } catch (err: any) {
        alert(err?.data?.message || 'Failed to delete user');
      }
    }
  };

  const filteredUsers = users?.filter((user: any) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 gap-4">
         <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Manage restaurant staff and customer accounts.</p>
         </div>
         <div className="w-full sm:w-72 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search user or email"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10"
            />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-gray-500">Loading users...</div>
        ) : filteredUsers?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500">No users found.</div>
        ) : (
          filteredUsers?.map((user: any) => (
            <Card key={user._id} className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-14 w-14 bg-orange-100 dark:bg-orange-900/30 rounded-2xl flex items-center justify-center text-orange-600">
                      <FiUser className="h-7 w-7" />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      user.role === 'admin' 
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' 
                        : user.role === 'staff'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {user.role}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">{user.name}</h3>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <FiMail className="mr-2 h-4 w-4" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <FiPhone className="mr-2 h-4 w-4" />
                      <span>{user.phone || 'No phone'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 flex justify-between items-center border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center text-xs text-gray-400">
                    <FiShield className="mr-1" />
                    Joined {new Date(user.createdAt).toLocaleDateString()}
                  </div>
                  {user.role !== 'admin' && (
                    <button 
                      onClick={() => handleDelete(user._id)}
                      disabled={isDeleting}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete User"
                    >
                      <FiTrash2 className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
