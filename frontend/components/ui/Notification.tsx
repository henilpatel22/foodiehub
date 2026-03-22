'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X, Bell } from 'lucide-react';

export type NotificationType = 'success' | 'error' | 'info';

interface NotificationProps {
  message: string;
  type: NotificationType;
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const icons = {
    success: <CheckCircle className="text-green-500" size={20} />,
    error: <AlertCircle className="text-red-500" size={20} />,
    info: <Info className="text-blue-500" size={20} />,
  };

  const bgColors = {
    success: 'bg-green-50 dark:bg-green-900/10 border-green-100 dark:border-green-900/20',
    error: 'bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20',
    info: 'bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className={`flex items-center p-4 rounded-2xl shadow-xl border ${bgColors[type]} backdrop-blur-xl min-w-[300px] max-w-md`}
    >
      <div className="mr-3 p-2 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
        {icons[type]}
      </div>
      <div className="flex-1 mr-4">
        <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{message}</p>
      </div>
      <button 
        onClick={onClose}
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

export const NotificationContainer: React.FC = () => {
  const [notifications, setNotifications] = useState<{ id: number; message: string; type: NotificationType }[]>([]);

  // Simulation for demonstration - would normally come from a context or socket
  useEffect(() => {
    const demoNotifications = [
      { id: 1, message: "New AI Food Recommendation ready!", type: 'info' as NotificationType },
      { id: 2, message: "Order #4592 is now being prepared.", type: 'success' as NotificationType },
    ];
    
    const timeout = setTimeout(() => {
      setNotifications([demoNotifications[0]]);
    }, 10000);

    return () => clearTimeout(timeout);
  }, []);

  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="fixed top-6 right-6 z-[100] flex flex-col space-y-4">
      <AnimatePresence>
        {notifications.map(n => (
          <Notification key={n.id} message={n.message} type={n.type} onClose={() => removeNotification(n.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
};
