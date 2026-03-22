'use client';

import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiClock, FiStar, FiMapPin, FiPlus } from "react-icons/fi";
import { Sparkles, Flame, Info } from "lucide-react";
import Button from "@/components/ui/Button";
import SmartSearch from "@/components/ai/SmartSearch";
import { useGetTrendingItemsQuery } from "@/store/slices/menuApiSlice";
import { useDispatch } from "react-redux";
import { addItem } from "@/store/slices/cartSlice";
import { getImageUrl } from "@/utils/format";

export default function Home() {
  const { data: trendingItems, isLoading } = useGetTrendingItemsQuery(undefined);
  const dispatch = useDispatch();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative w-full h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Abstract modern background pattern */}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-gray-800 z-0">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-orange-500 via-transparent to-transparent z-10"></div>
          <Image
            src={getImageUrl('https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop')}
            alt="Restaurant ambient background"
            fill
            className="object-cover opacity-30 mix-blend-overlay z-0"
            priority
          />
        </div>
        
        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto flex flex-col items-center">
          <span className="inline-block py-1 px-3 rounded-full bg-orange-500/20 text-orange-400 font-medium text-sm border border-orange-500/30 mb-6 tracking-wide uppercase">
            Experience Culinary Excellence
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight tracking-tight">
            Delicious food, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">delivered to you.</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mb-10 leading-relaxed">
            Order your favorite meals online or book a table for an unforgettable dining experience at FoodieHub.
          </p>
          
          <div className="w-full max-w-xl mb-10">
            <SmartSearch />
          </div>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
            <Link href="/menu">
               <Button size="lg" className="rounded-full w-full sm:w-auto text-lg shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 hover:-translate-y-1 transition-all duration-300">
                  Order Now <FiArrowRight className="ml-2" />
               </Button>
            </Link>
            <Link href="/booking">
               <Button size="lg" variant="outline" className="rounded-full w-full sm:w-auto text-lg border-2 border-white/50 text-white hover:bg-white/10 hover:border-white hover:-translate-y-1 transition-all duration-300 backdrop-blur-sm">
                  Book a Table
               </Button>
            </Link>
          </div>
        </div>
        

      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Why Choose Us</h2>
            <div className="w-24 h-1 bg-orange-500 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-gray-100 dark:border-gray-700 group">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 transform group-hover:rotate-12 transition-transform">
                <FiClock size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Fast Delivery</h3>
              <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                Hot and fresh food delivered to your doorstep in under 30 minutes. We value your time.
              </p>
            </div>
            
            {/* Feature 2 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-gray-100 dark:border-gray-700 group">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 transform group-hover:scale-110 transition-transform">
                <FiStar size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Premium Quality</h3>
              <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                We use only the finest, freshest, and most organic ingredients to prepare our dishes.
              </p>
            </div>
            
            {/* Feature 3 */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-8 text-center hover:shadow-xl hover:-translate-y-2 transition-all duration-300 border border-gray-100 dark:border-gray-700 group">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 transform group-hover:-rotate-12 transition-transform">
                <FiMapPin size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Easy Booking</h3>
              <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                Reserve your preferred table online instantly and avoid waiting lines at our restaurant.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Menu Promo */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800 relative overflow-hidden">
        {/* Decorative background blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
           <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">Trending Now</h2>
            <div className="w-24 h-1 bg-orange-500 mx-auto rounded-full mb-6"></div>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">Discover our most loved dishes curated specially for your taste buds.</p>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 bg-white/50 dark:bg-gray-900/50 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trendingItems?.slice(0, 4).map((item: any) => {
                const imageUrl = getImageUrl(item.images?.[0]);

                return (
                  <div key={item._id} className="bg-white dark:bg-gray-900 rounded-3xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_rgba(0,0,0,0.1)] transition-all duration-500 border border-gray-100 dark:border-gray-800 group relative translate-y-0 hover:-translate-y-2">
                    <div className="relative h-48 w-full overflow-hidden bg-gray-200 dark:bg-gray-700">
                      <Image 
                        src={imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700"
                        onError={(e: any) => {
                          e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop';
                        }}
                      />
                      <div className="absolute top-3 right-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm text-orange-500 font-black px-3 py-1.5 rounded-[14px] text-sm shadow-xl border border-white/20">
                         ₹{item.price.toFixed(0)}
                      </div>
                      <div className="absolute top-3 left-3">
                        <div className="bg-orange-500 text-white text-[10px] font-black px-3 py-1 rounded-full flex items-center shadow-lg uppercase tracking-tighter">
                           <Flame size={12} className="mr-1 fill-white" /> Trending
                        </div>
                      </div>
                    </div>
                    <div className="p-6">
                      <h4 className="font-bold text-lg text-gray-900 dark:text-white mb-2 group-hover:text-orange-500 transition-colors uppercase tracking-tight">{item.name}</h4>
                      <p className="text-gray-500 dark:text-gray-400 text-xs mb-6 line-clamp-2 leading-relaxed italic">"{item.description}"</p>
                      <Button 
                        size="sm" 
                        className="w-full rounded-xl py-3 font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-orange-500/20"
                        onClick={() => {
                          dispatch(addItem({
                            _id: item._id,
                            name: item.name,
                            price: item.price,
                            image: imageUrl,
                            quantity: 1
                          }));
                        }}
                      >
                        <FiPlus className="mr-2" /> Add to Cart
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          
          <div className="mt-16 text-center">
             <Link href="/menu">
               <Button variant="outline" size="lg" className="rounded-full px-10 py-4 font-black uppercase tracking-widest text-xs border-2 shadow-sm hover:shadow-md transition-all">
                 View Full Menu
               </Button>
             </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
