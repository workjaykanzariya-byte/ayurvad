import React, { useEffect, useState } from 'react';
import { ShoppingBag, Search, Clock, Download, Eye, X, CheckSquare } from 'lucide-react';
import api from '../services/api';
import { exportToCSV } from '../utils/exportCSV';

export default function OrdersManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  
  const [activeOrder, setActiveOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (statusFilter) params.append('status', statusFilter);

      const res = await api.get(`/admin/orders?${params.toString()}`);
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [search, statusFilter]);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(orders.map(o => o.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedIds.length === 0 || !newStatus) return;
    if (!window.confirm(`Update status of ${selectedIds.length} orders to ${newStatus}?`)) return;
    try {
      const res = await api.post('/admin/orders/bulk-status', { ids: selectedIds, status: newStatus });
      if (res.data.success) {
        alert(res.data.message);
        setSelectedIds([]);
        loadOrders();
      }
    } catch (err) {
      alert('Failed bulk status update.');
    }
  };

  const handleExportCSV = () => {
    const exportItems = selectedIds.length > 0
      ? orders.filter(o => selectedIds.includes(o.id))
      : orders;
    exportToCSV(exportItems.map(o => ({
      OrderRef: `#INV-${o.id}`,
      Customer: o.guestName || `Customer #${o.userId}`,
      Amount: o.totalAmount,
      Status: o.status,
      PaymentMethod: o.paymentMethod,
      PaymentStatus: o.paymentStatus,
      Date: o.createdAt
    })), 'Sales_Orders_Export.csv');
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus,
        comments: `Status updated to ${newStatus} via Operations Panel.`
      });
      if (res.data.success) {
        alert('Order status updated and customer notified.');
        setActiveOrder(res.data.data);
        loadOrders();
      }
    } catch (err) {
      alert('Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDownloadInvoice = (orderId) => {
    const token = localStorage.getItem('adminToken');
    window.open(`http://localhost:5000/api/orders/${orderId}/invoice?token=${token}`, '_blank');
  };

  const statusStages = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <div className="flex flex-col gap-6 text-left">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales Orders</h1>
          <p className="text-xs text-slate-500 mt-0.5">Track shipment states, update logistics, and print invoices.</p>
        </div>

        <button
          onClick={handleExportCSV}
          className="border border-border font-bold text-xs py-2.5 px-4 rounded-lg hover:bg-slate-50 transition flex items-center gap-1.5 shadow-sm text-slate-700 bg-white"
        >
          <Download className="w-4 h-4 text-slate-500" /> Export CSV ({selectedIds.length || 'All'})
        </button>
      </div>

      {/* Bulk action banner */}
      {selectedIds.length > 0 && (
        <div className="bg-primary/10 border border-primary/30 p-3.5 rounded-xl flex justify-between items-center text-xs">
          <span className="font-bold text-primary">{selectedIds.length} orders selected</span>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-600">Bulk Status:</span>
            <select
              onChange={(e) => {
                if (e.target.value) handleBulkStatusChange(e.target.value);
              }}
              defaultValue=""
              className="border border-border rounded px-2 py-1 bg-white font-bold text-slate-700 text-xs"
            >
              <option value="" disabled>Change Status...</option>
              {statusStages.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={handleExportCSV} className="bg-white border border-border px-3 py-1 rounded-md font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1">
              <Download className="w-3.5 h-3.5" /> Export Selected
            </button>
          </div>
        </div>
      )}

      {/* Filter toolbar */}
      <div className="flex flex-wrap gap-4 bg-white border border-border p-4 rounded-xl shadow-sm items-center">
        <div className="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="Search by Order ID, Customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-border rounded-lg py-2 pl-10 pr-4 text-xs focus:border-primary outline-none"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-border rounded-lg py-2 px-3 text-xs bg-white focus:border-primary outline-none font-semibold text-slate-700"
        >
          <option value="">All Statuses</option>
          {statusStages.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Grid Table */}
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
                      checked={orders.length > 0 && selectedIds.length === orders.length}
                      className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                    />
                  </th>
                  <th className="p-4">Ref ID</th>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Billing Charge</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map(order => (
                  <tr key={order.id} className={`hover:bg-slate-50/50 transition ${selectedIds.includes(order.id) ? 'bg-primary/5' : ''}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={() => handleSelectOne(order.id)}
                        className="rounded border-slate-300 text-primary focus:ring-primary accent-primary"
                      />
                    </td>
                    <td className="p-4 font-mono font-bold">#{order.id}</td>
                    <td className="p-4 font-semibold text-slate-700">{order.guestName || `Customer #${order.userId}`}</td>
                    <td className="p-4 font-bold text-slate-900">₹{order.totalAmount}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-600 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase">{order.status}</span>
                    </td>
                    <td className="p-4 text-slate-500 font-semibold">{order.paymentMethod} ({order.paymentStatus})</td>
                    <td className="p-4 flex justify-center gap-2">
                      <button onClick={() => setActiveOrder(order)} className="border border-border p-1.5 rounded hover:bg-slate-50 text-slate-500 hover:text-primary transition" title="View details"><Eye className="w-4 h-4" /></button>
                      <button onClick={() => handleDownloadInvoice(order.id)} className="border border-border p-1.5 rounded hover:bg-slate-50 text-slate-500 hover:text-primary transition" title="Print Invoice"><Download className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Side-out details modal */}
      {activeOrder && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border w-full max-w-xl rounded-2xl p-6 shadow-2xl relative text-left">
            <h3 className="font-bold text-lg text-slate-950 border-b border-border pb-3 mb-4 flex justify-between items-center">
              Order Details: #{activeOrder.id}
              <button onClick={() => setActiveOrder(null)} className="text-slate-400 hover:text-red-500"><X className="w-5 h-5" /></button>
            </h3>

            <div className="flex flex-col gap-4 text-xs text-slate-600">
              
              <div className="grid grid-cols-2 gap-4 border-b border-border pb-4">
                <div>
                  <p className="font-bold text-slate-900 mb-1">Shipping Details</p>
                  {(() => {
                    let addr = activeOrder.shippingAddress;
                    let attempts = 0;
                    while (typeof addr === 'string' && attempts < 5) {
                      const trimmed = addr.trim();
                      if (!trimmed.startsWith('{') && !trimmed.startsWith('"') && !trimmed.startsWith('[')) break;
                      try { addr = JSON.parse(addr); } catch (e) { break; }
                      attempts++;
                    }
                    if (typeof addr === 'string' && addr.includes('{') && addr.includes(':')) {
                      const getMatch = (key) => {
                        const match = addr.match(new RegExp(`"${key}"\\s*:\\s*"([^"]*)`));
                        return match ? match[1] : '';
                      };
                      addr = {
                        recipientName: getMatch('recipientName'),
                        phone: getMatch('phone'),
                        street: getMatch('street'),
                        city: getMatch('city'),
                        state: getMatch('state'),
                        postalCode: getMatch('postalCode')
                      };
                    }
                    if (typeof addr === 'object' && addr !== null) {
                      return (
                        <div className="space-y-0.5 text-slate-700">
                          <p className="font-bold text-slate-900">{addr.recipientName || 'Valued Customer'}</p>
                          <p>{addr.street}</p>
                          <p>{addr.city}{addr.city && addr.state ? ', ' : ''}{addr.state} {addr.postalCode ? '- ' + addr.postalCode : ''}</p>
                          {addr.phone && <p className="text-[10px] text-slate-500 font-medium">Contact: {addr.phone}</p>}
                        </div>
                      );
                    }
                    return <p>{String(activeOrder.shippingAddress)}</p>;
                  })()}
                </div>
                <div>
                  <p className="font-bold text-slate-900 mb-1">Billing Overview</p>
                  <p>Gate: {activeOrder.paymentMethod}</p>
                  <p>State: {activeOrder.paymentStatus}</p>
                  <p>Charge: ₹{activeOrder.totalAmount}</p>
                </div>
              </div>

              {/* Status Update Dropdown */}
              <div className="bg-slate-50 p-4 rounded-xl border border-border flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Update Order Status</span>
                  <span className="text-[10px] text-slate-400">Triggers automated mail notifications</span>
                </div>
                
                <select
                  disabled={updatingStatus}
                  value={activeOrder.status}
                  onChange={(e) => handleStatusChange(activeOrder.id, e.target.value)}
                  className="border border-border rounded p-1.5 bg-white text-xs outline-none focus:border-primary font-bold text-slate-700"
                >
                  {statusStages.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Items Purchased */}
              <div>
                <p className="font-bold text-slate-900 mb-2">Purchased items</p>
                <div className="divide-y divide-border">
                  {activeOrder.items?.map(item => (
                    <div key={item.id} className="py-2 flex justify-between">
                      <span>{item.productName} ({item.variantName}) x {item.quantity}</span>
                      <span className="font-bold text-slate-800">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
