import React from 'react';
import Image from 'next/image';
import { FiClock, FiMapPin, FiPhone, FiStar, FiHeart, FiAward } from 'react-icons/fi';

export const metadata = {
  title: 'About Us | FoodieHub',
  description: 'Learn more about FoodieHub, our story, and our passion for delicious food.',
};

export default function AboutPage() {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[40vh] sm:h-[50vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10"></div>
          {/* using a placeholder image for hero background, but styling it nice */}
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 absolute"></div>
          <img 
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" 
            alt="Restaurant Interior"
            className="w-full h-full object-cover opacity-60"
          />
        </div>
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">
            Our <span className="text-orange-500">Story</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 font-medium">
            Crafting culinary memories, one plate at a time since 2015.
          </p>
        </div>
      </section>

      {/* Story & Philosophy Section */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
              A Passion for <span className="text-orange-500">Excellence</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
              At FoodieHub, we believe that food is more than just sustenance; it's an experience that brings people together. Our journey began with a simple idea: to serve honest, flavorful dishes made from the freshest locally sourced ingredients.
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
              Every recipe in our kitchen has been carefully crafted by our expert chefs, balancing traditional techniques with modern culinary innovation. Whether you're here for a quick bite or a grand celebration, we strive to make every moment memorable.
            </p>
            <div className="pt-4 grid grid-cols-3 gap-6 text-center">
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                <h3 className="text-3xl font-extrabold text-orange-500 mb-1">50+</h3>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Unique Dishes</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                <h3 className="text-3xl font-extrabold text-orange-500 mb-1">15k</h3>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Happy Guests</p>
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                <h3 className="text-3xl font-extrabold text-orange-500 mb-1">10</h3>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Expert Chefs</p>
              </div>
            </div>
          </div>
          <div className="relative">
             <div className="absolute inset-0 bg-orange-500 rounded-3xl transform translate-x-4 translate-y-4 opacity-20"></div>
             <img 
               src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1974&q=80" 
               alt="Chef cooking"
               className="relative z-10 w-full h-auto rounded-3xl shadow-xl object-cover aspect-[4/5] sm:aspect-square lg:aspect-[4/5]"
             />
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-white dark:bg-gray-800 py-16 sm:py-24 border-y border-gray-100 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Our Core Values</h2>
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              These principles guide everything we do, from the kitchen to your table.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                icon: <FiStar size={32} />,
                title: "Premium Quality",
                description: "We never compromise on ingredients. Only the freshest, highest-quality produce makes it into our kitchen."
              },
              {
                icon: <FiHeart size={32} />,
                title: "Made with Love",
                description: "Every dish is prepared with passion and care, ensuring a delightful experience in every single bite."
              },
              {
                icon: <FiAward size={32} />,
                title: "Exceptional Service",
                description: "Our staff is dedicated to making you feel at home, anticipating your needs and exceeding expectations."
              }
            ].map((value, index) => (
              <div key={index} className="flex flex-col items-center text-center p-8 rounded-3xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700 hover:border-orange-500/50 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-16 h-16 bg-orange-100 dark:bg-orange-500/20 text-orange-500 rounded-2xl flex items-center justify-center mb-6">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{value.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info & Location Section */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-orange-500 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
          <div className="md:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-8">Visit Us</h2>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <FiMapPin className="mt-1 flex-shrink-0 mr-4 text-orange-200" size={24} />
                <div>
                  <h4 className="font-bold text-lg mb-1">Location</h4>
                  <p className="text-orange-100">Chikhli, Navsari<br />Gujarat, India</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <FiClock className="mt-1 flex-shrink-0 mr-4 text-orange-200" size={24} />
                <div>
                  <h4 className="font-bold text-lg mb-1">Opening Hours</h4>
                  <p className="text-orange-100">Mon - Fri: 11:00 AM - 10:00 PM<br />Sat - Sun: 10:00 AM - 11:00 PM</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <FiPhone className="mt-1 flex-shrink-0 mr-4 text-orange-200" size={24} />
                <div>
                  <h4 className="font-bold text-lg mb-1">Contact</h4>
                  <p className="text-orange-100">+1 (555) 123-4567<br />hello@foodiehub.com</p>
                </div>
              </div>
            </div>
          </div>
          <div className="md:w-1/2 h-64 md:h-auto bg-gray-300">
            {/* Map placeholder */}
            <iframe 
               src="https://maps.google.com/maps?q=Chikhli,%20Navsari,%20Gujarat&t=&z=13&ie=UTF8&iwloc=&output=embed" 
               className="w-full h-full border-0" 
               allowFullScreen={true} 
               loading="lazy" 
               referrerPolicy="no-referrer-when-downgrade"
               title="Google Maps Location"
            ></iframe>
          </div>
        </div>
      </section>
    </div>
  );
}
