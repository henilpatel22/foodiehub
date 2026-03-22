import React from 'react';
import Link from 'next/link';
import { FiFacebook, FiInstagram, FiTwitter, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
               <span className="text-3xl font-bold text-orange-500 tracking-tight">Foodie<span className="text-white">Hub</span></span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Experience the best authentic flavors with our modern online ordering and table reservation system. Quality food delivered to your door.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-orange-500 hover:text-white transition-all text-gray-400">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-orange-500 hover:text-white transition-all text-gray-400">
                <FiInstagram size={20} />
              </a>
              <a href="#" className="h-10 w-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-orange-500 hover:text-white transition-all text-gray-400">
                <FiTwitter size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link href="/" className="text-gray-400 hover:text-orange-500 transition-colors">Home</Link></li>
              <li><Link href="/menu" className="text-gray-400 hover:text-orange-500 transition-colors">Our Menu</Link></li>
              <li><Link href="/booking" className="text-gray-400 hover:text-orange-500 transition-colors">Book a Table</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-orange-500 transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-orange-500 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Policy */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6">Legal</h3>
            <ul className="space-y-3">
              <li><Link href="/terms" className="text-gray-400 hover:text-orange-500 transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="text-gray-400 hover:text-orange-500 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/refunds" className="text-gray-400 hover:text-orange-500 transition-colors">Refund Policy</Link></li>
              <li><Link href="/faq" className="text-gray-400 hover:text-orange-500 transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-6">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start space-x-3">
                <FiMapPin className="text-orange-500 mt-1 flex-shrink-0" size={20} />
                <span className="text-gray-400">123 Culinary Street, Foodie District, NY 10001</span>
              </li>
              <li className="flex items-center space-x-3">
                <FiPhone className="text-orange-500 flex-shrink-0" size={20} />
                <span className="text-gray-400">+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <FiMail className="text-orange-500 flex-shrink-0" size={20} />
                <a href="mailto:hello@foodiehub.com" className="text-gray-400 hover:text-orange-500 transition-colors">hello@foodiehub.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} FoodieHub Restaurant. All rights reserved.</p>
          <div className="mt-4 md:mt-0 flex space-x-6">
             <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span> System Status: Online</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
