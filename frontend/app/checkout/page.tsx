'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { FiCreditCard, FiCheckCircle } from 'react-icons/fi';
import { RootState } from '@/store/store';
import { clearCart } from '@/store/slices/cartSlice';
import { useCreateOrderMutation } from '@/store/slices/orderApiSlice';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

// Mock Stripe integration for layout purposes
export default function CheckoutPage() {
  const cart = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const router = useRouter();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  
  const [createOrder, { isLoading: isProcessing }] = useCreateOrderMutation();

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Form states
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });

  const subtotal = cart.totalAmount;
  const deliveryFee = 40.00;
  const taxes = subtotal * 0.05;
  const total = subtotal + deliveryFee + taxes;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await createOrder({
        orderItems: cart.items.map((item) => ({
          name: item.name,
          qty: item.quantity,
          image: item.image,
          price: item.price,
          menuItem: item._id,
        })),
        shippingAddress: {
          ...address,
          country: 'USA', // required by model
        },
        paymentMethod: paymentMethod === 'card' ? 'online' : 'cod',
        itemsPrice: subtotal,
        shippingPrice: deliveryFee,
        taxPrice: taxes,
        totalPrice: total,
      }).unwrap();

      setIsSuccess(true);
      setCreatedOrderId(res._id);
      dispatch(clearCart());
    } catch (err) {
      console.error('Failed to create order', err);
      alert('Failed to place order. Please try again.');
    }
  };

  if (!isMounted) return null;

  if (isSuccess) {
    return (
       <div className="min-h-[70vh] flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 p-10 rounded-3xl shadow-xl text-center border border-gray-100 dark:border-gray-700">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheckCircle size={40} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">Order Placed Successfully!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Your delicious food is being prepared and will be delivered to you shortly.
          </p>
          <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-2xl mb-8">
             <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Order Number</p>
             <p className="font-mono text-lg font-bold text-gray-900 dark:text-white">#{createdOrderId || Math.floor(Math.random() * 100000)}</p>
          </div>
          <Button onClick={() => router.push('/')} className="w-full">
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0 && !isSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Button onClick={() => router.push('/menu')}>Back to Menu</Button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
         <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

         <div className="flex flex-col lg:flex-row gap-8">
            {/* Checkout Form */}
            <div className="lg:w-2/3">
               <form onSubmit={handleCheckout} className="space-y-8">
                  {/* Shipping Address */}
                  <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                     <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Delivery Address</h2>
                     <div className="space-y-4">
                        <Input 
                          label="Street Address" 
                          required 
                          value={address.street}
                          onChange={(e) => setAddress({...address, street: e.target.value})}
                        />
                        <div className="grid grid-cols-2 gap-4">
                           <Input 
                             label="City" 
                             required 
                             value={address.city}
                             onChange={(e) => setAddress({...address, city: e.target.value})}
                           />
                           <Input 
                             label="State" 
                             required 
                             value={address.state}
                             onChange={(e) => setAddress({...address, state: e.target.value})}
                           />
                        </div>
                        <Input 
                          label="ZIP Code" 
                          required 
                          value={address.zipCode}
                          onChange={(e) => setAddress({...address, zipCode: e.target.value})}
                        />
                     </div>
                  </div>

                  {/* Payment Method */}
                  <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                     <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Payment Method</h2>
                     <div className="space-y-4">
                        <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${paymentMethod === 'card' ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/10' : 'border-gray-200 dark:border-gray-700'}`}>
                           <input 
                             type="radio" 
                             name="payment" 
                             value="card" 
                             checked={paymentMethod === 'card'}
                             onChange={() => setPaymentMethod('card')}
                             className="text-orange-500 focus:ring-orange-500"
                           />
                           <span className="ml-3 font-medium text-gray-900 dark:text-white flex items-center">
                             <FiCreditCard className="mr-2" /> Credit / Debit Card (Stripe)
                           </span>
                        </label>
                        <label className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${paymentMethod === 'cod' ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/10' : 'border-gray-200 dark:border-gray-700'}`}>
                           <input 
                             type="radio" 
                             name="payment" 
                             value="cod"
                             checked={paymentMethod === 'cod'}
                             onChange={() => setPaymentMethod('cod')}
                             className="text-orange-500 focus:ring-orange-500"
                           />
                           <span className="ml-3 font-medium text-gray-900 dark:text-white">
                             Cash on Delivery
                           </span>
                        </label>
                     </div>

                     {/* Stripe Elements Placeholder */}
                     {paymentMethod === 'card' && (
                        <div className="mt-6 p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                           <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 text-center">
                             Secure credit card payment powered by Stripe
                           </p>
                           {/* Real Stripe Elements would go here */}
                           <div className="space-y-4 opacity-70">
                              <Input placeholder="Card Number" disabled />
                              <div className="grid grid-cols-2 gap-4">
                                <Input placeholder="MM / YY" disabled />
                                <Input placeholder="CVC" disabled />
                              </div>
                           </div>
                        </div>
                     )}
                  </div>

                  <Button type="submit" size="lg" className="w-full shadow-lg shadow-orange-500/20" isLoading={isProcessing}>
                     Place Order (₹{total.toFixed(0)})
                  </Button>
               </form>
            </div>

            {/* Order Summary */}
            <div className="lg:w-1/3">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Order Details</h2>
                
                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
                   {cart.items.map(item => (
                     <div key={item._id} className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          <span className="font-semibold text-gray-900 dark:text-white">{item.quantity}x</span> {item.name}
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">₹{(item.price * item.quantity).toFixed(0)}</span>
                     </div>
                   ))}
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4 mb-6">
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{subtotal.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Delivery Fee</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{deliveryFee.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>Taxes</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{taxes.toFixed(0)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900 dark:text-white">Total</span>
                    <span className="text-2xl font-extrabold text-orange-500">
                      ₹{total.toFixed(0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
         </div>
      </div>
    </div>
  );
}
