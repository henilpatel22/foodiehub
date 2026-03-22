'use client';

import React, { useState } from 'react';
import { 
  useGetTablesQuery, 
  useCreateTableMutation, 
  useUpdateTableMutation, 
  useDeleteTableMutation 
} from '@/store/slices/tableApiSlice';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { FiPlus, FiTrash2, FiEdit2, FiSearch, FiBriefcase, FiUserCheck, FiHash, FiUsers } from 'react-icons/fi';

export default function AdminTablesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddMode, setIsAddMode] = useState(false);
  
  // New Table Form State
  const [tableNumber, setTableNumber] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);

  const { data: tables, isLoading, error, refetch } = useGetTablesQuery(undefined);
  const [createTable, { isLoading: isCreating }] = useCreateTableMutation();
  const [updateTable] = useUpdateTableMutation();
  const [deleteTable] = useDeleteTableMutation();

  const filteredTables = tables?.filter((table: any) =>
    table.tableNumber.toString().includes(searchTerm)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTable({ 
        tableNumber: parseInt(tableNumber), 
        capacity: parseInt(capacity), 
        isAvailable 
      }).unwrap();
      setIsAddMode(false);
      setTableNumber('');
      setCapacity('');
      setIsAvailable(true);
      refetch();
    } catch (err) {
      console.error('Failed to create table', err);
    }
  };

  const handleToggleAvailability = async (table: any) => {
    try {
      await updateTable({ 
        id: table._id, 
        isAvailable: !table.isAvailable 
      }).unwrap();
      refetch();
    } catch (err) {
      console.error('Failed to update table', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this table?')) {
      try {
        await deleteTable(id).unwrap();
        refetch();
      } catch (err) {
        console.error('Failed to delete table', err);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tables Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Configure restaurant table layout and capacity</p>
        </div>
        <Button 
          onClick={() => setIsAddMode(!isAddMode)}
          icon={isAddMode ? undefined : <FiPlus />}
          variant={isAddMode ? 'outline' : 'primary'}
        >
          {isAddMode ? 'Cancel' : 'Add New Table'}
        </Button>
      </div>

      {isAddMode && (
        <Card className="border-orange-100 dark:border-orange-500/20 bg-orange-50/30 dark:bg-orange-500/5">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Table</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  label="Table Number"
                  type="number"
                  icon={<FiHash />}
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 1, 2, 3"
                  required
                />
                <Input
                  label="Capacity (Persons)"
                  type="number"
                  icon={<FiUsers />}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder="e.g. 2, 4, 6"
                  required
                />
                <div className="flex items-center space-x-2 pt-8">
                  <input
                    id="is_available"
                    type="checkbox"
                    checked={isAvailable}
                    onChange={(e) => setIsAvailable(e.target.checked)}
                    className="h-5 w-5 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  />
                  <label htmlFor="is_available" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Set as Available Immediately
                  </label>
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" isLoading={isCreating}>
                  Create Table
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-gray-500">Loading tables...</div>
        ) : filteredTables?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500">No tables found.</div>
        ) : (
          filteredTables?.map((table: any) => (
            <Card key={table._id} className={`${!table.isAvailable ? 'opacity-75 blur-[0.5px]' : ''}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="h-12 w-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                    <FiHash className="h-6 w-6 text-orange-500" />
                  </div>
                  <div className="flex space-x-1">
                    <button 
                      onClick={() => handleToggleAvailability(table)}
                      className={`p-2 rounded-lg transition-colors ${table.isAvailable ? 'text-green-500 bg-green-50 dark:bg-green-900/20' : 'text-gray-400 bg-gray-100 dark:bg-gray-800'}`}
                      title={table.isAvailable ? 'Status: Available' : 'Status: Occupied/Unavailable'}
                    >
                      <FiUserCheck className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(table._id)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Table {table.tableNumber}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Fits up to {table.capacity} people</p>
                  
                  <div className="flex items-center justify-between">
                     <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                       table.isAvailable 
                         ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                         : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                     }`}>
                       {table.isAvailable ? 'Available' : 'Unavailable'}
                     </span>
                     <Button variant="ghost" className="p-1 h-auto text-xs">
                        <FiEdit2 className="mr-1 h-3 w-3" /> Edit
                     </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
