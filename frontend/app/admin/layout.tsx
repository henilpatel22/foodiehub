'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FiHome, 
  FiBox, 
  FiList, 
  FiUsers, 
  FiShoppingBag, 
  FiCalendar, 
  FiSettings, 
  FiLogOut,
  FiTrendingUp,
  FiDollarSign
} from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/Card';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: FiHome },
    { name: 'Orders', href: '/admin/orders', icon: FiShoppingBag },
    { name: 'Menu Items', href: '/admin/menu', icon: FiBox },
    { name: 'Categories', href: '/admin/categories', icon: FiList },
    { name: 'Tables', href: '/admin/tables', icon: FiList },
    { name: 'Reservations', href: '/admin/reservations', icon: FiCalendar },
    { name: 'Users', href: '/admin/users', icon: FiUsers },
    { name: 'Reports', href: '/admin/reports', icon: FiTrendingUp },
    { name: 'Settings', href: '/admin/settings', icon: FiSettings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      
      {/* Sidebar - Desktop */}
      <div className="hidden lg:flex lg:flex-shrink-0 lg:w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
         <div className="flex flex-col h-full w-full">
            <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200 dark:border-gray-800">
               <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-orange-400">
                  Admin Panel
               </span>
            </div>
            
            <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto w-full">
               {navigation.map((item) => {
                  const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/admin');
                  const Icon = item.icon;
                  return (
                     <Link
                       key={item.name}
                       href={item.href}
                       className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                         isActive
                           ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-500 shadow-sm'
                           : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                       }`}
                     >
                        <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-orange-500' : 'text-gray-400 group-hover:text-gray-500'}`} />
                        {item.name}
                     </Link>
                  )
               })}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
               <button className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                  <FiLogOut className="mr-3 h-5 w-5" />
                  Logout
               </button>
            </div>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 w-full min-w-0 overflow-hidden">
         <main className="flex-1 z-0 overflow-y-auto focus:outline-none p-4 sm:p-6 lg:p-8 w-full">
            {children}
         </main>
      </div>

    </div>
  );
}
