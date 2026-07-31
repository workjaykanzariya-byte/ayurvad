import React, { useEffect, useState } from 'react';
import { Star, Check, Trash, Download } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function ReviewsModeration() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reviews');
      if (res.data.success) {
        setReviews(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(reviews.map(r => r.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkModerate = async (isApproved) => {
    if (selectedIds.length === 0) return;
    const actionText = isApproved ? 'approve' : 'unapprove';
    if (!window.confirm(`Are you sure you want to ${actionText} ${selectedIds.length} selected reviews?`)) return;
    try {
      const res = await api.post('/admin/reviews/bulk-moderate', { ids: selectedIds, isApproved });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        loadReviews();
      }
    } catch (err) {
      alert('Failed bulk review moderation.');
    }
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? reviews.filter(r => selectedIds.includes(r.id))
      : reviews;
    exportToCSV(exportItems.map(r => ({
      ID: r.id,
      Customer: r.userName,
      Product: r.product?.name || `Product #${r.productId}`,
      Rating: r.rating,
      Comment: r.comment,
      IsApproved: r.isApproved ? 'Approved' : 'Pending',
      Date: r.createdAt
    })), 'Customer_Reviews_Export.csv');
  };

  const handleModerate = async (reviewId, action) => {
    if (action === 'REJECT' && !window.confirm('Delete this review completely?')) return;
    try {
      const res = await api.post(`/admin/reviews/${reviewId}/moderate`, { action });
      if (res.data.success) {
        alert(res.data.message);
        loadReviews();
      }
    } catch (err) {
      alert('Failed to moderate review.');
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Review Moderation</h1>
          <p className="text-xs text-slate-500 mt-0.5">Moderate patient feedback journals before they appear on PDP catalog views.</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="border border-border font-bold text-xs py-2.5 px-4 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700 bg-white"
        >
          <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
        </button>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-primary/10 border border-primary/30 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-primary">{selectedIds.length} reviews selected</span>
          <div className="flex gap-2">
            <button onClick={() => handleBulkModerate(true)} className="bg-emerald-600 text-white px-3 py-1.5 rounded-md font-bold hover:bg-emerald-700 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> Bulk Approve
            </button>
            <button onClick={() => handleBulkModerate(false)} className="bg-amber-600 text-white px-3 py-1.5 rounded-md font-bold hover:bg-amber-700 flex items-center gap-1">
              Bulk Unapprove
            </button>
            <button onClick={handleExportCSV} className="bg-white border border-border px-3 py-1.5 rounded-md font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export Selected
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="shimmer h-[30rem] rounded-xl border border-border"></div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-border rounded-xl p-16 text-center text-slate-400">
          No reviews awaiting moderation logs.
        </div>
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
                      checked={reviews.length > 0 && selectedIds.length === reviews.length}
                      className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                    />
                  </th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Review content</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">State</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map(rev => (
                  <tr key={rev.id} className={`hover:bg-slate-50/50 transition ${selectedIds.includes(rev.id) ? 'bg-primary/5' : ''}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(rev.id)}
                        onChange={() => handleSelectOne(rev.id)}
                        className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                      />
                    </td>
                    <td className="p-4 font-bold text-slate-800">{rev.userName}</td>
                    <td className="p-4 font-semibold text-slate-600 truncate max-w-[120px]">{rev.product?.name || `Product #${rev.productId}`}</td>
                    <td className="p-4 text-slate-500 max-w-xs">{rev.comment}</td>
                    <td className="p-4">
                      <div className="flex text-yellow-500 gap-0.5">
                        {[...Array(rev.rating)].map((_, idx) => <Star key={idx} className="w-3.5 h-3.5 fill-current" />)}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`font-bold text-[9px] px-2 py-0.5 rounded-full uppercase ${rev.isApproved ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        {rev.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td className="p-4 flex justify-center gap-2">
                      {!rev.isApproved && (
                        <button onClick={() => handleModerate(rev.id, 'APPROVE')} className="border border-emerald-200 p-1.5 rounded hover:bg-emerald-50 text-emerald-600 transition" title="Approve"><Check className="w-4 h-4" /></button>
                      )}
                      <button onClick={() => handleModerate(rev.id, 'REJECT')} className="border border-red-200 p-1.5 rounded hover:bg-red-50 text-red-600 transition" title="Reject / Delete"><Trash className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
