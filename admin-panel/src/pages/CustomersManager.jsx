import React, { useEffect, useState } from 'react';
import { Users, Search, ShoppingBag, MapPin, Award, Phone, Mail, Calendar, Eye, X, Download } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function CustomersManager() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/customers');
      if (res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredCustomers.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? customers.filter(c => selectedIds.includes(c.id))
      : filteredCustomers;
    exportToCSV(exportItems.map(c => ({
      ID: c.id,
      Name: c.name,
      Email: c.email,
      Phone: c.phone || 'N/A',
      LoyaltyPoints: c.loyaltyPoints,
      JoinedDate: c.createdAt
    })), 'Registered_Customers.csv');
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone && c.phone.includes(search))
  );

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" /> Registered Customers Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">View registered customer profiles, purchase history counts, loyalty points, and address details.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="border border-border font-bold text-xs py-2 px-4 rounded-xl hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700 bg-white"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
          </button>
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 font-bold text-xs flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Total Registered Users: {customers.length}</span>
          </div>
        </div>
      </div>

      {/* Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-emerald-900">{selectedIds.length} customer profiles selected</span>
          <button onClick={handleExportCSV} className="bg-white border border-border px-3 py-1.5 rounded-md font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1">
            <Download className="w-3.5 h-3.5" /> Export Selected Customers CSV
          </button>
        </div>
      )}

      {/* Search Toolbar */}
      <div className="flex gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search customer by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-lg py-2.5 pl-10 pr-4 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Customer List Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">Loading Customer Profiles...</div>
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
                      checked={filteredCustomers.length > 0 && selectedIds.length === filteredCustomers.length}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                    />
                  </th>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4 text-center">Total Orders</th>
                  <th className="p-4 text-center">Loyalty Points</th>
                  <th className="p-4">Joined Date</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className={`hover:bg-slate-50/50 transition ${selectedIds.includes(c.id) ? 'bg-emerald-50/50' : ''}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(c.id)}
                        onChange={() => handleSelectOne(c.id)}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
                      />
                    </td>
                    <td className="p-4 font-bold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0 border border-emerald-200">
                        {c.name ? c.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-xs">{c.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">ID: #{c.id}</p>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 font-medium">{c.email}</td>
                    <td className="p-4 text-slate-600 font-mono text-[11px]">{c.phone || 'N/A'}</td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 bg-purple-50 text-purple-700 font-bold text-[10px] rounded-full border border-purple-200 inline-flex items-center gap-1">
                        <ShoppingBag className="w-3 h-3" /> {c._count?.orders || 0} orders
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-700 font-bold text-[10px] rounded-full border border-amber-200 inline-flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-500" /> {c.loyaltyPoints} pts
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 text-[11px]">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => setSelectedCustomer(c)}
                        className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700 font-bold text-[11px] transition inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-600" /> Profile Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full p-6 text-left">
            <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-3 flex justify-between items-center">
              <span className="flex items-center gap-2"><Users className="w-5 h-5 text-emerald-600" /> Customer Profile: {selectedCustomer.name}</span>
              <button onClick={() => setSelectedCustomer(null)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> Email:</span>
                  <span className="font-bold text-slate-800">{selectedCustomer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> Phone:</span>
                  <span className="font-bold text-slate-800">{selectedCustomer.phone || 'Not provided'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-amber-500" /> Loyalty Balance:</span>
                  <span className="font-bold text-amber-600">{selectedCustomer.loyaltyPoints} Points</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Registration Date:</span>
                  <span className="font-bold text-slate-700">{new Date(selectedCustomer.createdAt).toLocaleString()}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase text-[10px] tracking-wider mb-2 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Saved Delivery Addresses ({selectedCustomer.addresses?.length || 0})
                </h4>

                {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 ? (
                  <div className="space-y-2">
                    {selectedCustomer.addresses.map((addr) => (
                      <div key={addr.id} className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-lg text-slate-700">
                        <p className="font-bold text-slate-900">{addr.recipientName} ({addr.phone})</p>
                        <p className="text-[11px] text-slate-600">{addr.street}, {addr.city}, {addr.state} - {addr.postalCode}, {addr.country}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 italic text-[11px]">No addresses saved yet.</p>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 mt-6 border-t border-slate-100">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-5 py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
