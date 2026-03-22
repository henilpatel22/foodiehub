'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Loader2, ShoppingCart, Utensils } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useGetChatResponseMutation } from '@/store/slices/menuApiSlice';
import { useDispatch } from 'react-redux';
import { addItem } from '@/store/slices/cartSlice';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hi! I'm FoodieAI. Need help finding the perfect dish or booking a table?" }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [getChatResponse, { isLoading }] = useGetChatResponseMutation();
  const dispatch = useDispatch();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    try {
      const response = await getChatResponse({ message: inputValue }).unwrap();
      const aiContent = response.response;
      
      // Process specific AI commands (e.g., ADD_TO_CART)
      const cartCommandMatch = aiContent.match(/\[\[ADD_TO_CART:\s*({.*?})\]\]/);
      if (cartCommandMatch) {
         try {
           const itemData = JSON.parse(cartCommandMatch[1]);
           dispatch(addItem({ ...itemData, quantity: 1, image: '' })); // Image missing here, ideally AI provides it or we fetch
           console.log('AI Command: Added to cart', itemData);
         } catch (e) {
           console.error('Failed to parse AI cart command', e);
         }
      }

      // Clean the message content of commands for display
      const displayedContent = aiContent.replace(/\[\[.*?\]\]/g, '').trim();

      setMessages(prev => [...prev, { role: 'ai', content: displayedContent }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I'm having trouble connecting right now." }]);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-orange-500 rounded-full shadow-2xl flex items-center justify-center text-white"
      >
        {isOpen ? <X /> : <MessageSquare />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-28 right-8 z-50 w-80 sm:w-96 h-[500px] bg-white dark:bg-gray-900 rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 dark:border-gray-800 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-orange-500 p-6 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Utensils size={20} />
                </div>
                <div>
                  <h3 className="font-black uppercase tracking-tighter text-lg">FoodieAI</h3>
                  <div className="flex items-center space-x-1">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Always Online</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-4 rounded-[24px] max-w-[85%] text-sm ${
                    msg.role === 'user' 
                      ? 'bg-orange-500 text-white rounded-tr-none' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                   <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-[24px] rounded-tl-none">
                     <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
                   </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex items-center space-x-3">
              <input
                type="text"
                placeholder="Ask me anything..."
                className="flex-1 bg-gray-50 dark:bg-gray-800/50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none text-gray-900 dark:text-white"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendMessage}
                className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-500/20"
              >
                <Send size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatbot;
