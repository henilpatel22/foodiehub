'use client';

import React, { useState } from 'react';
import { FiSave, FiMail, FiBell, FiClock, FiMapPin, FiPhone, FiGlobe, FiShield, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

function Toggle({ enabled, onToggle, label }: { enabled: boolean; onToggle: () => void; label: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      <button
        type="button"
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
          enabled ? 'bg-orange-500' : 'bg-gray-200 dark:bg-gray-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Restaurant Info
  const [restaurantName, setRestaurantName] = useState('FoodieHub');
  const [restaurantEmail, setRestaurantEmail] = useState('hello@foodiehub.com');
  const [restaurantPhone, setRestaurantPhone] = useState('+1 (555) 123-4567');
  const [restaurantWebsite, setRestaurantWebsite] = useState('https://foodiehub.com');
  const [restaurantAddress, setRestaurantAddress] = useState('Chikhli, Navsari, Gujarat, India');
  const [openTime, setOpenTime] = useState('11:00');
  const [closeTime, setCloseTime] = useState('22:00');

  // Notification Settings
  const [emailOrderConfirm, setEmailOrderConfirm] = useState(true);
  const [emailReservationConfirm, setEmailReservationConfirm] = useState(true);
  const [emailMarketing, setEmailMarketing] = useState(false);
  const [adminNewOrder, setAdminNewOrder] = useState(true);
  const [adminLowStock, setAdminLowStock] = useState(true);

  // Order Settings
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [tableSideModeEnabled, setTableSideModeEnabled] = useState(true);
  const [codEnabled, setCodEnabled] = useState(true);
  const [onlinePayEnabled, setOnlinePayEnabled] = useState(true);
  const [deliveryFee, setDeliveryFee] = useState('5.00');
  const [taxRate, setTaxRate] = useState('10');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Simulate save
    await new Promise((r) => setTimeout(r, 1200));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your restaurant configuration</p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 px-4 py-2 rounded-full">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            Settings saved!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-8 pb-12">
        {/* Restaurant Info */}
        <Card className="shadow-sm border-none ring-1 ring-gray-100 dark:ring-gray-800">
          <CardHeader className="border-b border-gray-50 dark:border-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-500/20 rounded-xl flex items-center justify-center">
                <FiGlobe className="text-orange-500 h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Business Information</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Public details visible to customers on the website and receipts.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <Input label="Restaurant Name" value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} placeholder="Enter business name" required />
              <Input label="Business Email" icon={<FiMail />} value={restaurantEmail} onChange={(e) => setRestaurantEmail(e.target.value)} type="email" placeholder="contact@example.com" />
              <Input label="Official Phone" icon={<FiPhone />} value={restaurantPhone} onChange={(e) => setRestaurantPhone(e.target.value)} placeholder="+1 234 567 890" />
              <Input label="Website URL" icon={<FiGlobe />} value={restaurantWebsite} onChange={(e) => setRestaurantWebsite(e.target.value)} placeholder="https://www.yourrest.com" />
              <div className="md:col-span-2">
                <Input label="Physical Address" icon={<FiMapPin />} value={restaurantAddress} onChange={(e) => setRestaurantAddress(e.target.value)} placeholder="Town, City, State, Country" />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Opening Time</label>
                <div className="relative">
                  <FiClock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-sm"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Closing Time</label>
                <div className="relative">
                  <FiClock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-sm"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order & Payment Settings */}
        <Card className="shadow-sm border-none ring-1 ring-gray-100 dark:ring-gray-800">
          <CardHeader className="border-b border-gray-50 dark:border-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-500/20 rounded-xl flex items-center justify-center">
                <FiShield className="text-blue-500 h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Checkout & Logistics</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Control how customers place orders and pay.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mb-8 border-b border-gray-50 dark:border-gray-800 pb-8">
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Default Delivery Fee ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-sm"
                />
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900/30 rounded-2xl p-4 md:p-6 space-y-1">
              <Toggle enabled={deliveryEnabled} onToggle={() => setDeliveryEnabled(!deliveryEnabled)} label="Direct Home Delivery" />
              <Toggle enabled={tableSideModeEnabled} onToggle={() => setTableSideModeEnabled(!tableSideModeEnabled)} label="Table Reservations System" />
              <Toggle enabled={codEnabled} onToggle={() => setCodEnabled(!codEnabled)} label="Cash on Delivery Payment" />
              <Toggle enabled={onlinePayEnabled} onToggle={() => setOnlinePayEnabled(!onlinePayEnabled)} label="Online Credit/Debit Card" />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-sm border-none ring-1 ring-gray-100 dark:ring-gray-800">
          <CardHeader className="border-b border-gray-50 dark:border-gray-800/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-500/20 rounded-xl flex items-center justify-center">
                <FiBell className="text-green-500 h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Communication & Alerts</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">Setup how you and your customers get notified.</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-8">
            <div>
              <h3 className="text-xs font-bold text-orange-500 uppercase tracking-widest border-b border-orange-100 dark:border-orange-500/20 pb-2 mb-4">Customer Experience</h3>
              <div className="space-y-1 bg-gray-50 dark:bg-gray-900/30 rounded-2xl p-4 md:p-6">
                <Toggle enabled={emailOrderConfirm} onToggle={() => setEmailOrderConfirm(!emailOrderConfirm)} label="Order Confirmation Emails" />
                <Toggle enabled={emailReservationConfirm} onToggle={() => setEmailReservationConfirm(!emailReservationConfirm)} label="Reservation Confirmation Emails" />
                <Toggle enabled={emailMarketing} onToggle={() => setEmailMarketing(!emailMarketing)} label="Seasonal Marketing Campaigns" />
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold text-blue-500 uppercase tracking-widest border-b border-blue-100 dark:border-blue-500/20 pb-2 mb-4">Internal Admin Alerts</h3>
              <div className="space-y-1 bg-gray-50 dark:bg-gray-900/30 rounded-2xl p-4 md:p-6">
                <Toggle enabled={adminNewOrder} onToggle={() => setAdminNewOrder(!adminNewOrder)} label="Notify Staff on New Orders" />
                <Toggle enabled={adminLowStock} onToggle={() => setAdminLowStock(!adminLowStock)} label="Low Stock Inventory Alerts" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-500 text-center sm:text-left">Changes will be applied instantly to the checkout and contact pages.</p>
          <Button type="submit" size="lg" className="w-full sm:w-auto px-8" isLoading={saving} icon={<FiSave />}>
            {saving ? 'Saving System Changes...' : 'Sync All Settings'}
          </Button>
        </div>
      </form>

    </div>
  );
}
