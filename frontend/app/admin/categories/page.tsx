'use client';

import React, { useState } from 'react';
import { 
  useGetCategoriesQuery, 
  useCreateCategoryMutation, 
  useDeleteCategoryMutation 
} from '@/store/slices/menuApiSlice';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { FiPlus, FiTrash2, FiSearch, FiImage, FiType, FiFileText, FiGrid } from 'react-icons/fi';

export default function AdminCategoriesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddMode, setIsAddMode] = useState(false);
  
  // New Category Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');

  const { data: categories, isLoading, error, refetch } = useGetCategoriesQuery(undefined);
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const filteredCategories = categories?.filter((cat: any) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCategory({ name, description, image }).unwrap();
      setIsAddMode(false);
      setName('');
      setDescription('');
      setImage('');
      refetch();
    } catch (err) {
      console.error('Failed to create category', err);
      alert('Failed to create category. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await deleteCategory(id).unwrap();
        refetch();
      } catch (err) {
        console.error('Failed to delete category', err);
      }
    }
  };

  return (
    <div className="space-y-8 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Categories Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Create and organize menu categories for your restaurant.
          </p>
        </div>
        <Button 
          onClick={() => setIsAddMode(!isAddMode)}
          icon={isAddMode ? undefined : <FiPlus />}
          variant={isAddMode ? 'outline' : 'primary'}
        >
          {isAddMode ? 'Cancel' : 'Add New Category'}
        </Button>
      </div>

      {isAddMode && (
        <Card className="border-orange-100 dark:border-orange-500/20 bg-orange-50/30 dark:bg-orange-500/5 shadow-md">
          <CardHeader>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Create New Category</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  label="Category Name"
                  icon={<FiType />}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Italian, Desserts"
                  required
                />
                <div className="md:col-span-2">
                  <Input
                    label="Image URL"
                    icon={<FiImage />}
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>
                <div className="md:col-span-3">
                  <Input
                    label="Description"
                    icon={<FiFileText />}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description of the category"
                  />
                </div>
              </div>
              {image && (
                <div className="mt-2">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Image Preview:</p>
                  <img 
                    src={image} 
                    alt="Preview" 
                    className="h-24 w-24 object-cover rounded-xl border border-gray-200 dark:border-gray-700" 
                    onError={(e: any) => { e.target.style.display = 'none'; }} 
                  />
                </div>
              )}
              <div className="flex justify-end">
                <Button type="submit" isLoading={isCreating}>
                  Create Category
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Categories', value: categories?.length ?? 0, color: 'text-orange-500' },
          { label: 'Displaying', value: filteredCategories?.length ?? 0, color: 'text-blue-500' },
          { label: 'With Images', value: categories?.filter((c: any) => c.image)?.length ?? 0, color: 'text-green-500' },
          { label: 'Needs Desc.', value: categories?.filter((c: any) => !c.description)?.length ?? 0, color: 'text-red-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4"><div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" /></td>
                      <td className="px-6 py-4"><div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>
                      <td className="px-6 py-4"><div className="h-4 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" /></td>
                      <td className="px-6 py-4 text-right"><div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded ml-auto animate-pulse" /></td>
                    </tr>
                  ))
                ) : filteredCategories?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-16 text-center">
                      <FiGrid className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No categories found</p>
                    </td>
                  </tr>
                ) : (
                  filteredCategories?.map((category: any) => (
                    <tr key={category._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="h-12 w-12 rounded-lg overflow-hidden border border-gray-100 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          {category.image ? (
                            <img 
                              src={category.image} 
                              alt={category.name} 
                              className="h-full w-full object-cover"
                              onError={(e: any) => { e.target.src = ''; e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <FiImage className="text-gray-400 h-5 w-5" />
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-semibold text-gray-900 dark:text-white">{category.name}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                        {category.description || <span className="italic text-gray-400">No description provided</span>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(category._id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete category"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
