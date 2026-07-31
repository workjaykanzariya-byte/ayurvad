import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { DollarSign, ShoppingBag, Users, AlertTriangle, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading || !data) {
    return <div className="shimmer h-[30rem] rounded-xl border border-border"></div>;
  }

  const { kpis, lowStockAlerts, recentOrders, topProducts, salesTrend } = data;

  return (
    <div className="flex flex-col gap-8 text-left">
      
      {/* Header and sync button */}
      <div className="flex justify-between items-center border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Operations Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">Real-time D2C metrics and warehousing updates.</p>
        </div>
        <button onClick={fetchStats} className="bg-white border border-border p-2 rounded-lg text-slate-600 hover:text-primary hover:border-primary/20 transition flex items-center gap-1.5 text-xs font-semibold">
          <RefreshCw className="w-4 h-4" /> Refresh Stats
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Today's Sales */}
        <div className="bg-white border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Today's Revenue</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">₹{kpis.todayRevenue}</p>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-3 rounded-xl border border-emerald-100"><DollarSign className="w-5 h-5" /></div>
        </div>

        {/* Orders */}
        <div className="bg-white border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Today's Orders</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.todayOrders} Orders</p>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3 rounded-xl border border-blue-100"><ShoppingBag className="w-5 h-5" /></div>
        </div>

        {/* Customers */}
        <div className="bg-white border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">New Customers</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.newCustomers} Signups</p>
          </div>
          <div className="bg-purple-50 text-purple-600 p-3 rounded-xl border border-purple-100"><Users className="w-5 h-5" /></div>
        </div>

        {/* Pending Reviews */}
        <div className="bg-white border border-border p-5 rounded-xl shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pending Reviews</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{kpis.pendingReviews} Moderation</p>
          </div>
          <div className={`p-3 rounded-xl border ${kpis.pendingReviews > 0 ? 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse' : 'bg-slate-50 text-slate-400 border-slate-100'}`}><AlertTriangle className="w-5 h-5" /></div>
        </div>

      </div>

      {/* Sales Trend Chart (Recharts) */}
      <div className="bg-white border border-border rounded-xl p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-4">Last 30 Days Revenue & Volume Trend</h2>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1F6D5A" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#1F6D5A" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
              <Tooltip formatter={(value) => [`₹${value}`, 'Revenue']} contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
              <Area type="monotone" dataKey="revenue" stroke="#1F6D5A" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row: Low Stock Alerts and Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Low Stock Alerts */}
        <div className="lg:col-span-1 bg-white border border-border rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 mb-4 text-sm uppercase tracking-wider flex items-center gap-1.5 text-red-500"><AlertTriangle className="w-4 h-4" /> Warehousing Stock Alerts</h3>
            {lowStockAlerts.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">All inventory levels are stabilized.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {lowStockAlerts.map((v, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs border-b border-border pb-2 last:border-0">
                    <div className="truncate pr-2">
                      <p className="font-bold text-slate-800 truncate">{v.name}</p>
                      <p className="text-[9px] font-mono text-slate-400">{v.sku}</p>
                    </div>
                    <span className="bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded border border-red-100 shrink-0">{v.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Recent Orders Feed */}
        <div className="lg:col-span-2 bg-white border border-border rounded-xl p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 text-sm">Recent Order Submissions</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-slate-400 font-semibold">
                  <th className="pb-3">Order ID</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentOrders.map(order => (
                  <tr key={order.id} className="text-slate-700 hover:bg-slate-50/50 transition">
                    <td className="py-3 font-mono font-semibold">#{order.id}</td>
                    <td className="py-3 font-medium">{order.guestName || `Customer #${order.userId}`}</td>
                    <td className="py-3 font-bold">₹{order.totalAmount}</td>
                    <td className="py-3"><span className="bg-slate-100 text-slate-600 font-bold text-[9px] px-1.5 py-0.5 rounded-full uppercase">{order.status}</span></td>
                    <td className="py-3 text-slate-400">{new Date(order.createdAt).toISOString().slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}
