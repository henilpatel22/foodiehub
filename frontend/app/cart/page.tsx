'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingBag } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { addItem, removeItem, clearCart } from '@/store/slices/cartSlice';

export default function CartPage() {
  const cart = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleAdd = (item: any) => {
    dispatch(addItem(item));
  };

  const handleRemove = (id: string) => {
    dispatch(removeItem(id));
  };

  if (!isMounted) return null;

  if (cart.items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 p-10 rounded-3xl shadow-xl text-center border border-gray-100 dark:border-gray-700">
          <div className="w-24 h-24 bg-gray-100 dark:bg-gray-900/50 text-gray-400 dark:text-gray-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiShoppingBag size={48} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">Your cart is empty</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Looks like you haven't added anything to your cart yet. Discover our delicious menu!
          </p>
          <Link href="/menu">
            <Button size="lg" className="w-full">
              Browse Menu
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Shopping Cart</h1>

         <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items List */}
            <div className="lg:w-2/3">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-6 sm:p-8 space-y-6">
                  {cart.items.map((item) => (
                    <div key={item._id} className="flex flex-col sm:flex-row items-center gap-6 py-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
                      {/* Image */}
                      <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-700">
                         <img
                           src={item.image}
                           alt={item.name}
                           className="w-full h-full object-cover"
                         />
                      </div>
                      
                      {/* Details */}
                      <div className="flex-grow text-center sm:text-left">
                         <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{item.name}</h3>
                         <p className="text-orange-500 font-bold mb-4">₹{item.price.toFixed(0)}</p>
                         
                         <div className="flex items-center justify-center sm:justify-start space-x-4">
                            <div className="flex items-center border border-gray-200 dark:border-gray-600 rounded-lg">
                              <button
                                onClick={() => handleRemove(item._id)}
                                className="p-2 text-gray-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-gray-700 transition-colors rounded-l-lg focus:outline-none"
                              >
                                {item.quantity === 1 ? <FiTrash2 size={16} /> : <FiMinus size={16} />}
                              </button>
                              <span className="w-10 text-center font-medium text-gray-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => handleAdd(item)}
                                className="p-2 text-gray-500 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-gray-700 transition-colors rounded-r-lg focus:outline-none"
                              >
                                <FiPlus size={16} />
                              </button>
                            </div>
                         </div>
                      </div>

                      {/* Item Total */}
                      <div className="text-right flex-shrink-0 hidden sm:block">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                           ₹{(item.price * item.quantity).toFixed(0)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Clear Cart Action */}
                <div className="bg-gray-50 dark:bg-gray-900/50 px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                   <button
                     onClick={() => dispatch(clearCart())}
                     className="text-red-500 hover:text-red-600 font-medium text-sm flex items-center transition-colors"
                   >
                     <FiTrash2 className="mr-2" /> Clear All
                   </button>
                   <Link href="/menu" className="text-orange-500 hover:text-orange-600 font-medium text-sm transition-colors">
                      Continue Shopping
                   </Link>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal ({cart.totalQuantity} items)</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{cart.totalAmount.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Delivery Fee</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹40.00</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Taxes</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{(cart.totalAmount * 0.05).toFixed(0)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mb-8">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">Total</span>
                    <span className="text-2xl font-extrabold text-orange-500">
                      ₹{(cart.totalAmount + 40 + (cart.totalAmount * 0.05)).toFixed(0)}
                    </span>
                  </div>
                </div>

                <Link href="/checkout" className="block w-full">
                  <Button size="lg" className="w-full shadow-lg shadow-orange-500/20 flex justify-center items-center">
                    Proceed to Checkout <FiArrowRight className="ml-2" />
                  </Button>
                </Link>

                <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
                  <p>Taxes and delivery are calculated at final checkout.</p>
                </div>
              </div>
            </div>
         </div>
      </div>
    </div>
  );
}
