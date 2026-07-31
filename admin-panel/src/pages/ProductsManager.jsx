import React, { useEffect, useRef, useState } from 'react';
import { Plus, Edit2, Trash2, Search, X, Check, Download, Trash, Upload, ImageIcon } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function ProductsManager() {
  const [products, setProducts] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [formulations, setFormulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeProduct, setActiveProduct] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '', slug: '', shortDescription: '', longDescription: '',
    mrp: '', salePrice: '', stockQuantity: '', sku: '',
    lowStockThreshold: '10', formulationCategoryId: '', conditionCategoryIds: []
  });

  // Image upload states
  const [uploadedImages, setUploadedImages] = useState([]);  // Array of uploaded image URLs
  const [uploadingImages, setUploadingImages] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get(`/products?limit=50&search=${search}`),
        api.get('/categories')
      ]);
      if (pRes.data.success) setProducts(pRes.data.data);
      if (cRes.data.success) {
        setConditions(cRes.data.data.conditions);
        setFormulations(cRes.data.data.formulations);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, [search]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map(p => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected products?`)) return;
    try {
      const res = await api.post('/admin/products/bulk-delete', { ids: selectedIds });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        loadCatalog();
      }
    } catch (err) {
      alert('Failed bulk deletion.');
    }
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? products.filter(p => selectedIds.includes(p.id))
      : products;
    exportToCSV(exportItems.map(p => ({
      ID: p.id,
      SKU: p.sku,
      Name: p.name,
      Price: p.salePrice,
      MRP: p.mrp,
      Stock: p.stockQuantity,
      Formulation: p.formulationCategory?.name || 'Unassigned'
    })), 'Products_Catalog.csv');
  };

  // --- Image Upload Logic ---
  const handleImageFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    const urls = [];
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const formDataImg = new FormData();
        formDataImg.append('image', file);
        const res = await api.post('/admin/upload', formDataImg, {
          headers: { 'Content-Type': undefined }  // Let axios auto-set with boundary
        });
        if (res.data.success) urls.push(res.data.url);
      }
      setUploadedImages(prev => [...prev, ...urls]);
    } catch (err) {
      if (err.response?.status === 401) {
        // Session expired — interceptor will redirect to login
        return;
      }
      const msg = err.response?.data?.message || err.message || 'Unknown error';
      alert('Image upload failed: ' + msg + '\n\nTip: Make sure the backend server is running at port 5000.');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = (idx) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleImageFiles(e.dataTransfer.files);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      // Auto-generate slug from name if not provided
      const slug = formData.slug ||
        formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      const payload = {
        name: formData.name,
        slug,
        shortDescription: formData.shortDescription,
        longDescription: formData.longDescription || formData.shortDescription,
        sku: formData.sku,
        mrp: parseFloat(formData.mrp),
        salePrice: parseFloat(formData.salePrice),
        stockQuantity: parseInt(formData.stockQuantity) || 0,
        lowStockThreshold: parseInt(formData.lowStockThreshold) || 10,
        formulationCategoryId: formData.formulationCategoryId ? parseInt(formData.formulationCategoryId) : null,
        conditionCategoryIds: formData.conditionCategoryIds || [],
        // Required fields with safe defaults
        benefitTags: [formData.name.split(' ')[0], 'Organic', 'Ayurvedic'],
        composition: ['Pure Herbal Extract - 100%'],
        indications: ['General Health Support'],
        dosageInstructions: 'Take 1 tablet/unit daily or as directed by physician.',
        manufacturerDetails: 'Ayurvade Labs, Dehradun, Uttarakhand',
        images: uploadedImages.length > 0 ? uploadedImages : ['/uploads/placeholder.jpg'],
        routeOfAdministration: 'Oral',
        taxClass: 'GST_12',
      };

      const res = await api.post('/admin/products', payload);

      if (res.data.success) {
        alert('Product created successfully!');
        setShowAddModal(false);
        setUploadedImages([]);
        setFormData({
          name: '', slug: '', shortDescription: '', longDescription: '',
          mrp: '', salePrice: '', stockQuantity: '', sku: '',
          lowStockThreshold: '10', formulationCategoryId: '', conditionCategoryIds: []
        });
        loadCatalog();
      }
    } catch (err) {
      const message = err.response?.data?.message;
      if (message && message.length < 300) {
        alert('Error: ' + message);
      } else {
        alert('Failed to create product. Please check all fields and try again.');
      }
      console.error('Create product error:', err.response?.data || err.message);
    }
  };

  const handleToggleCondition = (catId) => {
    setFormData(prev => {
      const current = prev.conditionCategoryIds || [];
      const updated = current.includes(catId)
        ? current.filter(id => id !== catId)
        : [...current, catId];
      return { ...prev, conditionCategoryIds: updated };
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      // Build final images list: existing + newly uploaded
      let existingImages = [];
      try { existingImages = JSON.parse(activeProduct.images || '[]'); } catch { existingImages = []; }
      const finalImages = uploadedImages.length > 0 ? uploadedImages : existingImages;

      const res = await api.put(`/admin/products/${activeProduct.id}`, {
        name: formData.name,
        shortDescription: formData.shortDescription,
        longDescription: formData.longDescription,
        mrp: parseFloat(formData.mrp),
        salePrice: parseFloat(formData.salePrice),
        stockQuantity: parseInt(formData.stockQuantity),
        formulationCategoryId: formData.formulationCategoryId ? parseInt(formData.formulationCategoryId) : null,
        conditionCategoryIds: formData.conditionCategoryIds,
        images: finalImages
      });

      if (res.data.success) {
        alert('Product updated successfully!');
        setShowEditModal(false);
        setUploadedImages([]);
        loadCatalog();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update product.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you absolutely sure you want to delete this product? All variants will be deleted.')) return;
    try {
      const res = await api.delete(`/admin/products/${id}`);
      if (res.data.success) {
        alert('Product deleted.');
        loadCatalog();
      }
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const openEdit = (prod) => {
    setActiveProduct(prod);
    setFormData({
      name: prod.name,
      slug: prod.slug,
      shortDescription: prod.shortDescription,
      longDescription: prod.longDescription,
      mrp: prod.mrp,
      salePrice: prod.salePrice,
      stockQuantity: prod.stockQuantity,
      sku: prod.sku,
      lowStockThreshold: prod.lowStockThreshold.toString(),
      formulationCategoryId: prod.formulationCategoryId?.toString() || '',
      conditionCategoryIds: prod.conditionCategories?.map(c => c.id) || []
    });
    // Pre-populate uploaded images from existing product
    try {
      const existingImgs = JSON.parse(prod.images || '[]');
      setUploadedImages(existingImgs.filter(img => img !== '/uploads/placeholder.jpg'));
    } catch { setUploadedImages([]); }
    setShowEditModal(true);
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Catalog Manager</h1>
          <p className="text-xs text-slate-500 mt-0.5">Control medicine listings, variant stocks, and pricing grids.</p>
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
            className="bg-primary text-white font-bold text-xs py-2.5 px-6 rounded-lg hover:bg-primary-dark transition flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" /> Add New Remedy
          </button>
        </div>
      </div>

      {/* Bulk action banner if items selected */}
      {selectedIds.length > 0 && (
        <div className="bg-primary/10 border border-primary/30 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-primary">{selectedIds.length} products selected</span>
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

      {/* Search Toolbar */}
      <div className="flex gap-4 bg-white border border-border p-4 rounded-xl shadow-sm">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search by name, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-border rounded-lg py-2 pl-10 pr-4 text-xs focus:border-primary outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div className="shimmer h-[30rem] rounded-xl border border-border"></div>
      ) : (
        <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-slate-50 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={products.length > 0 && selectedIds.length === products.length}
                      className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                    />
                  </th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Base price</th>
                  <th className="p-4">Stock qty</th>
                  <th className="p-4">Formulation</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map(prod => (
                  <tr key={prod.id} className={`hover:bg-slate-50/50 transition ${selectedIds.includes(prod.id) ? 'bg-primary/5' : ''}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(prod.id)}
                        onChange={() => handleSelectOne(prod.id)}
                        className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                      />
                    </td>
                    <td className="p-4 font-mono font-semibold">{prod.sku}</td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{prod.name}</p>
                      <p className="text-[10px] text-slate-400 line-clamp-1">{prod.shortDescription}</p>
                    </td>
                    <td className="p-4 font-bold">₹{prod.salePrice} <span className="text-[10px] text-slate-400 font-normal line-through">₹{prod.mrp}</span></td>
                    <td className="p-4">
                      <span className={`font-bold ${prod.stockQuantity <= prod.lowStockThreshold ? 'text-red-500 bg-red-50 px-2 py-0.5 rounded border border-red-100' : 'text-slate-700'}`}>
                        {prod.stockQuantity} items
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-slate-500">{prod.formulationCategory?.name || 'Unassigned'}</td>
                    <td className="p-4 flex justify-center gap-2">
                      <button onClick={() => openEdit(prod)} className="border border-border p-1.5 rounded hover:bg-slate-50 text-slate-500 hover:text-primary transition" title="Edit"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(prod.id)} className="border border-border p-1.5 rounded hover:bg-red-50 text-slate-500 hover:text-red-600 transition" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal 1: Add product */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative text-left max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-slate-950 border-b border-border pb-3 mb-4 flex justify-between items-center">
              Add New Remedy 
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>

            <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
              
              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Product Name</label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const autoSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    const autoSku = 'AY-' + name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) + '-' + Date.now().toString().slice(-4);
                    setFormData(prev => ({
                      ...prev,
                      name,
                      slug: prev.slug || autoSlug,
                      sku: prev.sku || autoSku
                    }));
                  }}
                  className="w-full border border-border rounded p-2 focus:border-primary outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Product Slug <span className="text-slate-300 font-normal">(auto-filled)</span></label>
                <input type="text" value={formData.slug} onChange={(e) => setFormData({...formData, slug: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" placeholder="auto-generated from name" />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Short Bullet Summary</label>
                <input required type="text" value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Long Rich Description <span className="text-slate-300 font-normal">(optional)</span></label>
                <textarea value={formData.longDescription} onChange={(e) => setFormData({...formData, longDescription: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none h-20 resize-none" placeholder="Detailed product description..." />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">SKU Reference <span className="text-slate-300 font-normal">(auto-filled)</span></label>
                <input required type="text" value={formData.sku} onChange={(e) => setFormData({...formData, sku: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" placeholder="auto-generated" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Formulation Category</label>
                <select value={formData.formulationCategoryId} onChange={(e) => setFormData({...formData, formulationCategoryId: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none bg-white">
                  <option value="">Select Formulation (Optional)...</option>
                  {formulations.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>

              {/* Health Conditions Multi-Select Checkboxes */}
              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                <label className="block text-slate-700 font-bold mb-2 uppercase tracking-wider text-[10px]">
                  Health Condition Categories (Select One or Multiple)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {conditions.map(c => {
                    const isChecked = formData.conditionCategoryIds?.includes(c.id);
                    return (
                      <label key={c.id} className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${isChecked ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                        <input
                          type="checkbox"
                          checked={!!isChecked}
                          onChange={() => handleToggleCondition(c.id)}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                        />
                        <span className="truncate">{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">MRP (Original Price)</label>
                <input required type="number" value={formData.mrp} onChange={(e) => setFormData({...formData, mrp: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Sale Price</label>
                <input required type="number" value={formData.salePrice} onChange={(e) => setFormData({...formData, salePrice: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Initial stock count</label>
                <input required type="number" value={formData.stockQuantity} onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Low stock threshold alert</label>
                <input required type="number" value={formData.lowStockThreshold} onChange={(e) => setFormData({...formData, lowStockThreshold: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              {/* === IMAGE UPLOAD SECTION === */}
              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-2 uppercase tracking-wider text-[10px]">Product Images <span className="text-slate-300 font-normal">(up to 8 images)</span></label>

                {/* Drop Zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    dragOver ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-slate-200 hover:border-primary/50 hover:bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleImageFiles(e.target.files)}
                  />
                  {uploadingImages ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <span className="text-slate-500 text-xs font-semibold">Uploading images...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Upload className="w-5 h-5 text-primary" />
                      </div>
                      <p className="font-semibold text-slate-600 text-xs">Drag &amp; drop images here or <span className="text-primary underline">click to browse</span></p>
                      <p className="text-slate-400 text-[10px]">PNG, JPG, WEBP up to 10MB each</p>
                    </div>
                  )}
                </div>

                {/* Preview Grid */}
                {uploadedImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {uploadedImages.map((url, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src={`http://localhost:5000${url}`}
                          alt={`Product image ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f1f5f9" width="100" height="100"/><text y="55" x="50" text-anchor="middle" fill="%2394a3b8" font-size="12">IMG</text></svg>'; }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 bg-primary text-white text-[9px] font-bold px-1 py-0.5 rounded">MAIN</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {uploadedImages.length === 0 && (
                  <p className="mt-2 text-slate-400 text-[10px] text-center">No images uploaded yet — product will use a placeholder image.</p>
                )}
              </div>
              {/* === END IMAGE UPLOAD === */}

              <div className="sm:col-span-2 border-t border-border pt-4 mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="border border-border text-slate-500 py-2 px-6 rounded hover:bg-slate-50 transition">Cancel</button>
                <button type="submit" disabled={uploadingImages} className="bg-primary text-white py-2 px-8 rounded font-bold hover:bg-primary-dark transition shadow disabled:opacity-60">
                  {uploadingImages ? 'Uploading...' : 'Create Listing'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Edit product */}
      {showEditModal && activeProduct && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border w-full max-w-2xl rounded-2xl p-6 shadow-2xl relative text-left max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-slate-950 border-b border-border pb-3 mb-4 flex justify-between items-center">
              Edit Product Details: {activeProduct.name}
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>

            <form onSubmit={handleEditSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
              
              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Product Name</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Short Summary</label>
                <input required type="text" value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Formulation Category</label>
                <select value={formData.formulationCategoryId} onChange={(e) => setFormData({...formData, formulationCategoryId: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none bg-white">
                  <option value="">Select Formulation (Optional)...</option>
                  {formulations.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>

              {/* Health Conditions Multi-Select Checkboxes */}
              <div className="sm:col-span-2 bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                <label className="block text-slate-700 font-bold mb-2 uppercase tracking-wider text-[10px]">
                  Health Condition Categories (Select One or Multiple)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {conditions.map(c => {
                    const isChecked = formData.conditionCategoryIds?.includes(c.id);
                    return (
                      <label key={c.id} className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${isChecked ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                        <input
                          type="checkbox"
                          checked={!!isChecked}
                          onChange={() => handleToggleCondition(c.id)}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                        />
                        <span className="truncate">{c.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">MRP</label>
                <input required type="number" value={formData.mrp} onChange={(e) => setFormData({...formData, mrp: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Sale Price</label>
                <input required type="number" value={formData.salePrice} onChange={(e) => setFormData({...formData, salePrice: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Stock quantity</label>
                <input required type="number" value={formData.stockQuantity} onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})} className="w-full border border-border rounded p-2 focus:border-primary outline-none" />
              </div>

              {/* === IMAGE UPLOAD SECTION (EDIT) === */}
              <div className="sm:col-span-2">
                <label className="block text-slate-400 font-bold mb-2 uppercase tracking-wider text-[10px]">Product Images <span className="text-slate-300 font-normal">(click to replace / add more)</span></label>

                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
                    dragOver ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-primary/50 hover:bg-slate-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleImageFiles(e.target.files)}
                  />
                  {uploadingImages ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <span className="text-slate-500 text-xs font-semibold">Uploading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Upload className="w-4 h-4 text-primary" />
                      <span className="text-xs text-slate-600">Drop new images or <span className="text-primary underline">browse</span> to add/replace</span>
                    </div>
                  )}
                </div>

                {uploadedImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {uploadedImages.map((url, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src={url.startsWith('http') ? url : `http://localhost:5000${url}`}
                          alt={`Image ${idx + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f1f5f9" width="100" height="100"/><text y="55" x="50" text-anchor="middle" fill="%2394a3b8" font-size="12">IMG</text></svg>'; }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-md"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx === 0 && <span className="absolute bottom-1 left-1 bg-primary text-white text-[9px] font-bold px-1 py-0.5 rounded">MAIN</span>}
                      </div>
                    ))}
                  </div>
                )}
                {uploadedImages.length === 0 && (
                  <p className="mt-2 text-slate-400 text-[10px] text-center">No custom images — existing images will be kept as-is.</p>
                )}
              </div>
              {/* === END IMAGE UPLOAD === */}

              <div className="sm:col-span-2 border-t border-border pt-4 mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => { setShowEditModal(false); setUploadedImages([]); }} className="border border-border text-slate-500 py-2 px-6 rounded hover:bg-slate-50 transition">Cancel</button>
                <button type="submit" disabled={uploadingImages} className="bg-primary text-white py-2 px-8 rounded font-bold hover:bg-primary-dark transition shadow disabled:opacity-60">
                  {uploadingImages ? 'Uploading...' : 'Save Changes'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
