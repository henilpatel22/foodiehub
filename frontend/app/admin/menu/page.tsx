'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import {
  useGetMenuItemsQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useGetCategoriesQuery,
} from '@/store/slices/menuApiSlice';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiLoader, FiUpload, FiImage } from 'react-icons/fi';

type MenuItem = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: { _id: string; name: string } | string;
  images: string[];
  isAvailable: boolean;
};

const emptyForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  isAvailable: true,
};

export default function AdminMenuPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [modal, setModal] = useState<'add' | 'edit' | 'delete' | null>(null);
  const [selected, setSelected] = useState<MenuItem | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [formError, setFormError] = useState('');

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError } = useGetMenuItemsQuery({ pageSize: 'all' });
  const { data: catData } = useGetCategoriesQuery(undefined);
  const [createMenuItem, { isLoading: creating }] = useCreateMenuItemMutation();
  const [updateMenuItem, { isLoading: updating }] = useUpdateMenuItemMutation();
  const [deleteMenuItem, { isLoading: deleting }] = useDeleteMenuItemMutation();

  const items: MenuItem[] = data?.menuItems || [];
  const categories = catData || [];

  const filtered = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (typeof item.category === 'object' ? item.category.name : '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const resetImageState = () => {
    setImageFile(null);
    setImagePreview('');
    setUploadedImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const openAdd = () => {
    setForm({ ...emptyForm });
    setFormError('');
    resetImageState();
    setModal('add');
  };

  const openEdit = (item: MenuItem) => {
    setSelected(item);
    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: typeof item.category === 'object' ? item.category._id : item.category,
      isAvailable: item.isAvailable,
    });
    setFormError('');
    // Pre-fill preview with existing image
    const existingImg = item.images?.[0] || '';
    setImagePreview(existingImg.startsWith('http') ? existingImg : '');
    setUploadedImageUrl(existingImg.startsWith('http') ? existingImg : '');
    setImageFile(null);
    setModal('edit');
  };

  const openDelete = (item: MenuItem) => {
    setSelected(item);
    setModal('delete');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    setImageFile(file);
    setUploadedImageUrl(''); // reset previously uploaded
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    setImageFile(file);
    setUploadedImageUrl('');
  };

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) return uploadedImageUrl;
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', imageFile);
    const token = localStorage.getItem('userInfo')
      ? JSON.parse(localStorage.getItem('userInfo')!).token
      : '';
    const res = await fetch('http://localhost:5000/api/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    setUploadingImage(false);
    if (!res.ok) throw new Error('Image upload failed');
    const json = await res.json();
    setUploadedImageUrl(json.imageUrl);
    return json.imageUrl;
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setForm((f) => ({ ...f, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.name || !form.price || !form.category || !form.description) {
      setFormError('Please fill in all required fields.');
      return;
    }
    try {
      let imageUrl = uploadedImageUrl;
      if (imageFile) {
        imageUrl = await uploadImage();
      }
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        category: form.category,
        images: imageUrl ? [imageUrl] : [],
        isAvailable: form.isAvailable,
      };
      if (modal === 'add') {
        await createMenuItem(payload).unwrap();
      } else if (modal === 'edit' && selected) {
        await updateMenuItem({ id: selected._id, ...payload }).unwrap();
      }
      setModal(null);
    } catch (err: unknown) {
      const error = err as { data?: { message?: string }; message?: string };
      setFormError(error?.data?.message || error?.message || 'An error occurred. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    try {
      await deleteMenuItem(selected._id).unwrap();
      setModal(null);
    } catch {
      setFormError('Failed to delete item.');
    }
  };

  const getCategoryName = (cat: MenuItem['category']) =>
    typeof cat === 'object' ? cat.name : cat;

  const getItemImage = (item: MenuItem) => {
    let img = item.images?.[0];
    if (!img) return null;
    if (img.startsWith('http')) return img;
    return img.startsWith('/') ? `http://localhost:5000${img}` : `http://localhost:5000/uploads/${img}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Menu Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Add, edit, or remove dishes from your menu.</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl shadow transition-all"
        >
          <FiPlus size={18} /> Add New Item
        </button>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="relative w-full sm:w-80">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <FiLoader className="animate-spin text-orange-500" size={32} />
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-red-500">Failed to load menu items. Make sure you are logged in as admin.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs uppercase tracking-wider text-gray-500">
                  <th className="p-4 font-semibold w-20 text-center">Image</th>
                  <th className="p-4 font-semibold">Name</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Price</th>
                  <th className="p-4 font-semibold text-center">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-orange-50/30 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4">
                      <div className="w-14 h-14 rounded-xl overflow-hidden mx-auto border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                        {getItemImage(item) ? (
                          <img src={getItemImage(item)!} alt={item.name} className="object-cover w-full h-full" />
                        ) : (
                          <FiImage className="text-gray-300" size={24} />
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-semibold text-gray-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">{item.description}</div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        {getCategoryName(item.category)}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-gray-900 dark:text-white">₹{item.price.toFixed(0)}</td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        item.isAvailable
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {item.isAvailable ? 'Available' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(item)} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="Edit">
                          <FiEdit2 size={17} />
                        </button>
                        <button onClick={() => openDelete(item)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete">
                          <FiTrash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-gray-400">No menu items found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {modal === 'add' ? 'Add New Menu Item' : 'Edit Menu Item'}
              </h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {formError}
                </div>
              )}

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Food Image</label>
                <div
                  className={`relative border-2 border-dashed rounded-xl transition-colors cursor-pointer ${
                    imagePreview
                      ? 'border-orange-300 dark:border-orange-700'
                      : 'border-gray-200 dark:border-gray-600 hover:border-orange-400 dark:hover:border-orange-500'
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                >
                  {imagePreview ? (
                    <div className="relative w-full h-44 rounded-xl overflow-hidden">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); resetImageState(); }}
                        className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 shadow transition"
                      >
                        <FiX size={14} />
                      </button>
                      <div className="absolute bottom-0 inset-x-0 bg-black/40 text-white text-xs py-1.5 px-3 flex items-center gap-1">
                        <FiUpload size={12} /> Click or drag to change image
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                      <div className="w-14 h-14 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center mb-3">
                        <FiUpload className="text-orange-500" size={24} />
                      </div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload or drag & drop</p>
                      <p className="text-xs text-gray-400 mt-1">PNG, JPG, WebP up to 5MB</p>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="e.g. Spicy Garlic Noodles"
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Describe the dish..."
                  className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm resize-none"
                />
              </div>

              {/* Price + Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹) *</label>
                  <input
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={handleFormChange}
                    placeholder="0.00"
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleFormChange}
                    className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat: { _id: string; name: string }) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Availability */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isAvailable"
                  name="isAvailable"
                  checked={form.isAvailable}
                  onChange={handleFormChange}
                  className="w-4 h-4 accent-orange-500"
                />
                <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Available for ordering
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition font-medium text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || updating || uploadingImage}
                  className="flex-1 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold rounded-xl transition text-sm flex items-center justify-center gap-2"
                >
                  {(creating || updating || uploadingImage) && <FiLoader className="animate-spin" size={16} />}
                  {uploadingImage ? 'Uploading...' : modal === 'add' ? 'Add Item' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {modal === 'delete' && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Delete Menu Item</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Are you sure you want to delete <span className="font-semibold text-gray-900 dark:text-white">{selected.name}</span>? This action cannot be undone.
            </p>
            {formError && <p className="text-sm text-red-500">{formError}</p>}
            <div className="flex gap-3">
              <button
                onClick={() => setModal(null)}
                className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition font-medium text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold rounded-xl transition text-sm flex items-center justify-center gap-2"
              >
                {deleting && <FiLoader className="animate-spin" size={16} />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
