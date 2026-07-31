import React, { useEffect, useState } from 'react';
import { FolderTree, Plus, Trash2, Edit2, Search, Check, Tag, Download, Trash } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function CategoriesManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    type: 'CONDITION', // "CONDITION" or "FORMULATION"
    description: '',
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('Failed fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(categories.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected categories?`)) return;
    try {
      const res = await api.post('/admin/categories/bulk-delete', { ids: selectedIds });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        loadCategories();
      }
    } catch (err) {
      alert('Failed bulk deletion.');
    }
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? categories.filter(c => selectedIds.includes(c.id))
      : categories;
    exportToCSV(exportItems.map(c => ({
      ID: c.id,
      Name: c.name,
      Slug: c.slug,
      Type: c.type,
      Description: c.description || ''
    })), 'Categories_Export.csv');
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/categories', formData);
      if (res.data.success) {
        alert('Category added successfully!');
        setShowAddModal(false);
        setFormData({ name: '', slug: '', type: 'CONDITION', description: '' });
        loadCategories();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add category.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      const res = await api.delete(`/admin/categories/${id}`);
      if (res.data.success) {
        alert('Category deleted.');
        loadCategories();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete category.');
    }
  };

  const conditionCats = categories.filter(c => c.type === 'CONDITION');
  const formulationCats = categories.filter(c => c.type === 'FORMULATION');

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <FolderTree className="w-6 h-6 text-emerald-600" /> Category Manager
          </h1>
          <p className="text-xs text-slate-500 mt-1">Manage health conditions and formulation taxonomies dynamically in MySQL.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="border border-border font-bold text-xs py-2.5 px-4 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-emerald-600 text-white font-bold text-xs py-2.5 px-6 rounded-lg hover:bg-emerald-700 transition flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" /> Add Category
          </button>
        </div>
      </div>

      {/* Bulk action banner */}
      {selectedIds.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-emerald-900">{selectedIds.length} categories selected</span>
          <div className="flex gap-2">
            <button onClick={handleExportCSV} className="bg-white border border-border px-3 py-1.5 rounded-md font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export Selected
            </button>
            <button onClick={handleBulkDelete} className="bg-red-600 text-white px-3 py-1.5 rounded-md font-bold hover:bg-red-700 flex items-center gap-1">
              <Trash className="w-3.5 h-3.5" /> Bulk Delete
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">Loading Categories...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Health Condition Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Tag className="w-4 h-4 text-emerald-600" /> Health Conditions ({conditionCats.length})
            </h2>

            <div className="space-y-3">
              {conditionCats.map((cat) => (
                <div key={cat.id} className={`flex items-center justify-between p-3.5 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition ${selectedIds.includes(cat.id) ? 'bg-emerald-50 border-emerald-300' : ''}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(cat.id)}
                      onChange={() => handleSelectOne(cat.id)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                    />
                    <div>
                      <p className="font-bold text-slate-900 text-xs">{cat.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">slug: {cat.slug}</p>
                      {cat.description && <p className="text-[11px] text-slate-500 mt-1">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      {cat._count?.products || 0} products
                    </span>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-slate-400 hover:text-red-600 transition"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Formulation Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Tag className="w-4 h-4 text-emerald-600" /> Formulations ({formulationCats.length})
            </h2>

            <div className="space-y-3">
              {formulationCats.map((cat) => (
                <div key={cat.id} className={`flex items-center justify-between p-3.5 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition ${selectedIds.includes(cat.id) ? 'bg-emerald-50 border-emerald-300' : ''}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(cat.id)}
                      onChange={() => handleSelectOne(cat.id)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                    />
                    <div>
                      <p className="font-bold text-slate-900 text-xs">{cat.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">slug: {cat.slug}</p>
                      {cat.description && <p className="text-[11px] text-slate-500 mt-1">{cat.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      {cat._count?.formulationProducts || 0} products
                    </span>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-slate-400 hover:text-red-600 transition"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Add Category Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 text-left">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Add New Category</h3>
            
            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Category Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Skin Care"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Taxonomy Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="CONDITION">Health Condition</option>
                  <option value="FORMULATION">Formulation Format</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short taxonomy summary..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
