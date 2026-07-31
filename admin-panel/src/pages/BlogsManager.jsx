import React, { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Edit2, Search, Eye, CheckCircle, Clock, X, FileText, Upload, Image as ImageIcon, Download, Trash } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function BlogsManager() {
  const [blogs, setBlogs] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeBlog, setActiveBlog] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Ayurveda Core',
    authorDoctorId: '',
    coverImage: '/uploads/blog_placeholder.jpg',
    richContent: '',
    metaTitle: '',
    metaDescription: '',
    isPublished: true,
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(blogs.map(b => b.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected blog articles?`)) return;
    try {
      const res = await api.post('/admin/blogs/bulk-delete', { ids: selectedIds });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        loadBlogsAndDoctors();
      }
    } catch (err) {
      alert('Failed bulk deletion.');
    }
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? blogs.filter(b => selectedIds.includes(b.id))
      : blogs;
    exportToCSV(exportItems.map(b => ({
      ID: b.id,
      Title: b.title,
      Slug: b.slug,
      Category: b.category,
      Author: b.authorDoctor?.name || 'Editorial Team',
      IsPublished: b.isPublished ? 'Yes' : 'No',
      CreatedAt: b.createdAt
    })), 'Blog_Articles_Export.csv');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('image', file);

    try {
      setUploading(true);
      const res = await api.post('/admin/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setFormData(prev => ({ ...prev, coverImage: res.data.url }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload image file.');
    } finally {
      setUploading(false);
    }
  };

  const loadBlogsAndDoctors = async () => {
    setLoading(true);
    try {
      const [bRes, dRes] = await Promise.all([
        api.get('/admin/blogs'),
        api.get('/doctors').catch(() => ({ data: { success: false, data: [] } }))
      ]);

      if (bRes.data.success) setBlogs(bRes.data.data);
      if (dRes.data?.data) setDoctors(dRes.data.data);
    } catch (err) {
      console.error('Error loading blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogsAndDoctors();
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/blogs', formData);
      if (res.data.success) {
        alert('Blog article created successfully!');
        setShowAddModal(false);
        setFormData({
          title: '',
          slug: '',
          category: 'Ayurveda Core',
          authorDoctorId: '',
          coverImage: '/uploads/blog_placeholder.jpg',
          richContent: '',
          metaTitle: '',
          metaDescription: '',
          isPublished: true,
        });
        loadBlogsAndDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create blog article.');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/admin/blogs/${activeBlog.id}`, formData);
      if (res.data.success) {
        alert('Blog article updated successfully!');
        setShowEditModal(false);
        loadBlogsAndDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update blog article.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete the blog post "${title}"?`)) return;
    try {
      const res = await api.delete(`/admin/blogs/${id}`);
      if (res.data.success) {
        alert('Blog article deleted.');
        loadBlogsAndDoctors();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete article.');
    }
  };

  const openEdit = (b) => {
    setActiveBlog(b);
    setFormData({
      title: b.title,
      slug: b.slug,
      category: b.category,
      authorDoctorId: b.authorDoctorId?.toString() || '',
      coverImage: b.coverImage || '/uploads/blog_placeholder.jpg',
      richContent: b.richContent || '',
      metaTitle: b.metaTitle || '',
      metaDescription: b.metaDescription || '',
      isPublished: b.isPublished,
    });
    setShowEditModal(true);
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-600" /> Blog & Content CMS
          </h1>
          <p className="text-xs text-slate-500 mt-1">Publish health articles, doctor publications, and SEO content directly to the storefront.</p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="border border-border font-bold text-xs py-2.5 px-4 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
          </button>
          <button
            onClick={() => {
              setFormData({
                title: '',
                slug: '',
                category: 'Ayurveda Core',
                authorDoctorId: '',
                coverImage: '/uploads/blog_placeholder.jpg',
                richContent: '',
                metaTitle: '',
                metaDescription: '',
                isPublished: true,
              });
              setShowAddModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-6 rounded-lg transition flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" /> Create Article
          </button>
        </div>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-emerald-900">{selectedIds.length} blog articles selected</span>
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
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">Loading Blog Articles...</div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4 w-10">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={blogs.length > 0 && selectedIds.length === blogs.length}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                    />
                  </th>
                  <th className="p-4">Article</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Author Doctor</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {blogs.map((b) => (
                  <tr key={b.id} className={`hover:bg-slate-50/50 transition ${selectedIds.includes(b.id) ? 'bg-emerald-50/50' : ''}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(b.id)}
                        onChange={() => handleSelectOne(b.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                      />
                    </td>
                    <td className="p-4 max-w-sm">
                      <div className="flex items-center gap-3">
                        {b.coverImage && (
                          <img
                            src={b.coverImage}
                            alt=""
                            className="w-12 h-12 object-cover rounded-lg bg-slate-100 shrink-0 border border-slate-200"
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=100'; }}
                          />
                        )}
                        <div>
                          <p className="font-bold text-slate-900 text-xs line-clamp-1">{b.title}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">slug: {b.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-600">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px]">
                        {b.category}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-700">
                      {b.authorDoctor?.name || <span className="text-slate-400 italic">Ayurvade Editorial</span>}
                    </td>
                    <td className="p-4">
                      {b.isPublished ? (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 flex items-center gap-1 w-fit">
                          <CheckCircle className="w-3 h-3" /> Published
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-700 rounded-full border border-amber-200 flex items-center gap-1 w-fit">
                          <Clock className="w-3 h-3" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-slate-400 text-[11px]">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => openEdit(b)}
                          className="p-1.5 border border-slate-200 rounded hover:bg-slate-50 text-slate-600 hover:text-emerald-600 transition"
                          title="Edit Article"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(b.id, b.title)}
                          className="p-1.5 border border-slate-200 rounded hover:bg-red-50 text-slate-600 hover:text-red-600 transition"
                          title="Delete Article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Article Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full p-6 text-left my-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3 flex justify-between items-center">
              <span className="flex items-center gap-2"><BookOpen className="w-5 h-5 text-emerald-600" /> Create New Article</span>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>
            
            <form onSubmit={handleCreateSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Article Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })}
                  placeholder="e.g. Top 5 Ayurvedic Herbs for Daily Liver Detox"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Ayurveda Core">Ayurveda Core</option>
                  <option value="Liver Health">Liver Health</option>
                  <option value="Stress & Mental Wellness">Stress & Mental Wellness</option>
                  <option value="Joint Care">Joint Care</option>
                  <option value="Digestive Health">Digestive Health</option>
                  <option value="Skin & Beauty">Skin & Beauty</option>
                  <option value="Superfoods">Superfoods</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Author Doctor (Optional)</label>
                <select
                  value={formData.authorDoctorId}
                  onChange={(e) => setFormData({ ...formData, authorDoctorId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">Editorial Staff</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.degrees})</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Cover Image (Upload File or Enter URL)</label>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  {formData.coverImage && (
                    <img
                      src={formData.coverImage}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-100"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=100'; }}
                    />
                  )}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold px-3 py-2 rounded-lg border border-emerald-200 transition flex items-center gap-1.5 shrink-0">
                        <Upload className="w-4 h-4 text-emerald-600" />
                        <span>{uploading ? 'Uploading...' : 'Choose Image File'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                      <span className="text-slate-400 text-[10px]">Or enter image URL below</span>
                    </div>
                    <input
                      type="text"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                      placeholder="/uploads/img-123.jpg or https://..."
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Rich Article Content (HTML / Text)</label>
                <textarea
                  value={formData.richContent}
                  onChange={(e) => setFormData({ ...formData, richContent: e.target.value })}
                  placeholder="<h2>Introduction</h2><p>Write complete article text...</p>"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-36"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">SEO Meta Title</label>
                <input
                  type="text"
                  value={formData.metaTitle}
                  onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                  placeholder="Meta title for Google search"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">SEO Meta Description</label>
                <input
                  type="text"
                  value={formData.metaDescription}
                  onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                  placeholder="Meta description summary..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="addPublishToggle"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <label htmlFor="addPublishToggle" className="font-bold text-slate-800">Publish Article Immediately to Storefront</label>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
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
                  Save & Publish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Article Modal */}
      {showEditModal && activeBlog && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full p-6 text-left my-8">
            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3 flex justify-between items-center">
              <span className="flex items-center gap-2"><BookOpen className="w-5 h-5 text-emerald-600" /> Edit Article: {activeBlog.title}</span>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>
            
            <form onSubmit={handleEditSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Article Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Ayurveda Core">Ayurveda Core</option>
                  <option value="Liver Health">Liver Health</option>
                  <option value="Stress & Mental Wellness">Stress & Mental Wellness</option>
                  <option value="Joint Care">Joint Care</option>
                  <option value="Digestive Health">Digestive Health</option>
                  <option value="Skin & Beauty">Skin & Beauty</option>
                  <option value="Superfoods">Superfoods</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Author Doctor</label>
                <select
                  value={formData.authorDoctorId}
                  onChange={(e) => setFormData({ ...formData, authorDoctorId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="">Editorial Staff</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.degrees})</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Cover Image URL</label>
                <input
                  type="text"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 uppercase mb-1">Rich Article Content</label>
                <textarea
                  value={formData.richContent}
                  onChange={(e) => setFormData({ ...formData, richContent: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none h-36"
                  required
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="editPublishToggle"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <label htmlFor="editPublishToggle" className="font-bold text-slate-800">Published</label>
              </div>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
