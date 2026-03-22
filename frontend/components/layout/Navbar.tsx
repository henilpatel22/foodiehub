'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiShoppingBag, FiUser, FiMenu, FiX, FiLogOut, FiMoon, FiSun } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { logout } from '@/store/slices/authSlice';
import { useTheme } from 'next-themes';

const Navbar = () => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  
  // Use proper Redux selectors - cart uses "items" not "cartItems"
  // @ts-ignore - TypeScript issue with store types
  const userInfo: any = useSelector((state: RootState) => state.auth?.userInfo);
  // @ts-ignore - TypeScript issue with store types
  const cartItems: any[] = (useSelector((state: RootState) => state.cart?.items) as any[]) || [];

  React.useEffect(() => {
    setMounted(true);
    // Aggressive fallback: If the browser is stuck with a corrupted state missing a token, force clear it.
    if (typeof window !== 'undefined' && userInfo && !userInfo.token) {
       dispatch(logout());
    }
  }, [userInfo, dispatch]);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    dispatch(logout());
    setIsOpen(false);
  };

  const isAuthenticated = !!userInfo;
  const cartItemCount = Array.isArray(cartItems) ? cartItems.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0) : 0;

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/menu' },
    { name: 'Booking', href: '/booking' },
    { name: 'About', href: '/about' },
  ];

  return (
    <nav className="bg-white sticky top-0 z-50 shadow-sm dark:bg-gray-900 dark:border-b dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2">
              <img src="/images/logo.png" alt="FoodieHub Logo" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-bold text-orange-500 tracking-tight">Foodie<span className="text-gray-900 dark:text-white">Hub</span></span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-orange-500'
                    : 'text-gray-600 hover:text-orange-500 dark:text-gray-300 dark:hover:text-orange-400'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {mounted && (
              <button
                onClick={toggleTheme}
                className="text-gray-600 hover:text-orange-500 dark:text-gray-300 dark:hover:text-orange-400 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none"
                aria-label="Toggle Dark Mode"
              >
                {theme === 'dark' ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
              </button>
            )}
            
            {mounted && (
              <Link href="/cart" className="relative text-gray-600 hover:text-orange-500 dark:text-gray-300 transition-colors">
                <FiShoppingBag className="h-6 w-6" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-orange-500 rounded-full">
                    {cartItemCount}
                  </span>
                )}
              </Link>
            )}
            
            {mounted && (
              isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <Link href="/profile" className="flex items-center space-x-2 text-gray-600 hover:text-orange-500 dark:text-gray-300">
                      {userInfo?.profilePicture && userInfo.profilePicture !== 'default.jpg' ? (
                        <img 
                          src={userInfo.profilePicture} 
                          alt={userInfo.name} 
                          className="h-8 w-8 rounded-full border-2 border-orange-500/20 object-cover" 
                        />
                      ) : (
                        <FiUser className="h-6 w-6" />
                      )}
                      <span className="text-sm font-medium hidden lg:block">{userInfo?.name}</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="text-gray-600 hover:text-red-500 dark:text-gray-300 transition-colors"
                  >
                    <FiLogOut className="h-6 w-6" />
                  </button>
                </div>
              ) : (
                  <Link
                    href="/login"
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-full font-medium text-sm transition-colors shadow-orange-500/30 shadow-md"
                  >
                    Sign In
                  </Link>
              )
            )}
          </div>

          <div className="flex md:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400 dark:hover:text-gray-200"
            >
              {isOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 shadow-xl border-t dark:border-gray-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  pathname === link.href
                    ? 'text-orange-500 bg-orange-50 dark:bg-gray-800'
                    : 'text-gray-700 hover:text-orange-500 hover:bg-orange-50 dark:text-gray-300 dark:hover:bg-gray-800'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {mounted && (
               <button
                 onClick={() => {
                   toggleTheme();
                   setIsOpen(false);
                 }}
                 className="w-full text-left px-3 py-2 rounded-md font-medium text-gray-700 hover:text-orange-500 hover:bg-orange-50 dark:text-gray-300 dark:hover:bg-gray-800 flex items-center space-x-2 transition-colors"
               >
                 {theme === 'dark' ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
                 <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
               </button>
            )}
            {mounted && (
              <div className="border-t border-gray-200 dark:border-gray-700 py-4 flex flex-col space-y-4 px-3">
                  <Link href="/cart" onClick={() => setIsOpen(false)} className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 py-2">
                      <FiShoppingBag className="h-5 w-5" />
                      <span>Cart ({cartItemCount})</span>
                  </Link>
                  {isAuthenticated ? (
                       <Link href="/profile" onClick={() => setIsOpen(false)} className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 py-2">
                           {userInfo?.profilePicture && userInfo.profilePicture !== 'default.jpg' ? (
                             <img src={userInfo.profilePicture} alt={userInfo.name} className="h-6 w-6 rounded-full object-cover" />
                           ) : (
                             <FiUser className="h-5 w-5" />
                           )}
                           <span>My Profile</span>
                       </Link>
                  ) : (
                      <Link
                        href="/login"
                        onClick={() => setIsOpen(false)}
                        className="text-center bg-orange-500 text-white px-4 py-2 rounded-md font-medium"
                      >
                        Sign In
                      </Link>
                  )}
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
