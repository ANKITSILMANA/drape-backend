import React, { useEffect, useState } from 'react';
import { PlusIcon, PencilSquareIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import AdminLayout from './AdminLayout';
import { productService } from '../services/productService';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', price: '', category: '', description: '', image_url: '' };
const CATEGORIES = ['tops', 'bottoms', 'outerwear', 'accessories', 'dresses', 'new'];

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchProducts = () => {
    setLoading(true);
    productService.getAll({ limit: 100 })
      .then(d => setProducts(d.products || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProducts(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product.id);
    setForm({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description || '',
      image_url: product.image_url || ''
    });
    setShowModal(true);
  };

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await productService.update(editing, form);
        toast.success('Product updated');
      } else {
        await productService.create(form);
        toast.success('Product added');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await productService.delete(id);
      toast.success('Product deleted');
      setDeleteId(null);
      fetchProducts();
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <AdminLayout>
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-medium text-stone-800">Products</h1>
            <p className="text-sm text-stone-400">{products.length} items</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors">
            <PlusIcon className="w-4 h-4" /> Add Product
          </button>
        </div>

        {/* Table */}
        <div className="bg-white border border-stone-200 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-stone-400 text-sm">Loading...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Product</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Category</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Price</th>
                    <th className="text-right px-4 py-3 text-xs font-medium text-stone-500 tracking-widest uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-stone-100 flex-shrink-0 overflow-hidden">
                            {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />}
                          </div>
                          <span className="font-medium text-stone-800">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 uppercase tracking-wide">{p.category}</span>
                      </td>
                      <td className="px-4 py-3 text-stone-700">₹{Number(p.price).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => openEdit(p)} className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 transition-colors">
                            <PencilSquareIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteId(p.id)} className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length === 0 && (
                <div className="py-12 text-center text-stone-400 text-sm">No products yet. Add one!</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white w-full max-w-md shadow-xl animate-slide-up">
            <div className="flex items-center justify-between p-5 border-b border-stone-200">
              <h3 className="text-sm font-medium text-stone-800">{editing ? 'Edit Product' : 'Add Product'}</h3>
              <button onClick={() => setShowModal(false)} className="text-stone-400 hover:text-stone-800">
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Name *</label>
                <input name="name" value={form.name} onChange={handleChange} required className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-stone-500 mb-1.5">Price (₹) *</label>
                  <input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required className="input-field" />
                </div>
                <div>
                  <label className="block text-xs text-stone-500 mb-1.5">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} required className="input-field">
                    <option value="">Select...</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Image URL</label>
                <input name="image_url" value={form.image_url} onChange={handleChange} className="input-field" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-xs text-stone-500 mb-1.5">Description</label>
                <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="input-field resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline flex-1 text-xs">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 text-xs tracking-widest uppercase">
                  {saving ? 'Saving...' : (editing ? 'Update' : 'Add Product')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white p-6 max-w-sm w-full shadow-xl animate-slide-up">
            <h3 className="text-sm font-medium text-stone-800 mb-2">Delete Product?</h3>
            <p className="text-sm text-stone-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-outline flex-1 text-xs">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-600 text-white py-3 text-xs tracking-widest uppercase hover:bg-red-700 transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;
