'use client';

import React, { useState } from 'react';
import { 
  useGetInventoryQuery, 
  useUpdateInventoryMutation 
} from '@/store/slices/adminApiSlice';
import { 
  FiPackage, FiAlertTriangle, FiPlus, FiEdit2, FiSave, FiX, FiFilter
} from 'react-icons/fi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Loader2 } from 'lucide-react';

const AdminInventory = () => {
  const { data: inventory, isLoading, error } = useGetInventoryQuery(undefined);
  const [updateInventory, { isLoading: isUpdating }] = useUpdateInventoryMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState({ quantity: 0, unit: '', minThreshold: 0 });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
      </div>
    );
  }

  const handleEdit = (item: any) => {
    setEditingId(item._id);
    setEditValues({
      quantity: item.quantity,
      unit: item.unit,
      minThreshold: item.minThreshold,
    });
  };

  const handleSave = async (id: string) => {
    try {
      await updateInventory({ id, ...editValues }).unwrap();
      setEditingId(null);
    } catch (err) {
      console.error('Failed to update inventory:', err);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Inventory Manager</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Monitor and manage your restaurant's supplies in real-time.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl flex items-center space-x-2">
            <FiFilter /> <span>Filter</span>
          </Button>
          <Button className="rounded-xl flex items-center space-x-2">
            <FiPlus /> <span>Add Supply</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="border-none shadow-sm bg-white dark:bg-gray-800/50 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 text-[10px] uppercase tracking-widest text-gray-400">
                    <th className="px-6 py-4">Item Details</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Current Stock</th>
                    <th className="px-6 py-4">Min. Threshold</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {inventory?.map((item: any) => {
                    const isEditing = editingId === item._id;
                    const isLow = item.quantity <= item.minThreshold;

                    return (
                      <tr key={item._id} className={`text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${isLow ? 'bg-red-50/30 dark:bg-red-900/5' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${isLow ? 'bg-red-100 text-red-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>
                              <FiPackage size={18} />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 dark:text-white uppercase tracking-tight">{item.name}</p>
                              <p className="text-[10px] text-gray-400">Updated: {new Date(item.updatedAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg text-gray-500 uppercase font-medium">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <div className="flex items-center space-x-2">
                              <input 
                                type="number" 
                                value={editValues.quantity}
                                onChange={(e) => setEditValues({...editValues, quantity: Number(e.target.value)})}
                                className="w-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-orange-500/50"
                              />
                              <span className="text-xs text-gray-400">{item.unit}</span>
                            </div>
                          ) : (
                            <p className="font-bold text-gray-900 dark:text-white">
                              {item.quantity} <span className="text-xs font-normal text-gray-400 ml-1">{item.unit}</span>
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isEditing ? (
                            <input 
                              type="number" 
                              value={editValues.minThreshold}
                              onChange={(e) => setEditValues({...editValues, minThreshold: Number(e.target.value)})}
                              className="w-20 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-orange-500/50"
                            />
                          ) : (
                            <p className="text-gray-500">{item.minThreshold} <span className="text-xs text-gray-400 ml-1">{item.unit}</span></p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {isLow ? (
                            <div className="flex items-center text-red-600 space-x-1">
                              <FiAlertTriangle size={14} />
                              <span className="text-[10px] font-black uppercase tracking-widest">Low Stock</span>
                            </div>
                          ) : (
                            <span className="text-[10px] font-black uppercase tracking-widest text-green-500">Healthy</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end space-x-2">
                            {isEditing ? (
                              <>
                                <button 
                                  onClick={() => handleSave(item._id)}
                                  disabled={isUpdating}
                                  className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                                >
                                  {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <FiSave size={16} />}
                                </button>
                                <button 
                                  onClick={() => setEditingId(null)}
                                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                >
                                  <FiX size={16} />
                                </button>
                              </>
                            ) : (
                              <button 
                                onClick={() => handleEdit(item)}
                                className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                              >
                                <FiEdit2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminInventory;
