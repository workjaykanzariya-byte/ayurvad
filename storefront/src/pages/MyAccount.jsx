import React, { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Package, Award, MapPin, Heart, LogOut, Download, Clock, Stethoscope } from 'lucide-react';
import useAuthStore from '../features/authStore';
import api from '../services/api';

export default function MyAccount() {
  const { user, logout, isAuthenticated, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const [showAddAddressModal, setShowAddAddressModal] = useState(false);
  const [addressForm, setAddressForm] = useState({
    recipientName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: true
  });

  useEffect(() => {
    if (user) {
      setAddressForm(prev => ({
        ...prev,
        recipientName: user.name || '',
        phone: user.phone || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [oRes, aRes, cRes] = await Promise.all([
          api.get('/orders').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/auth/addresses').catch(() => ({ data: { success: false, data: [] } })),
          api.get('/consultations/my').catch(() => ({ data: { success: false, data: [] } }))
        ]);
        if (oRes.data?.success) setOrders(oRes.data.data);
        if (aRes.data?.success) setAddresses(aRes.data.data);
        if (cRes.data?.success) setConsultations(cRes.data.data);
      } catch (err) {
        console.error('Error fetching account data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isAuthenticated]);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login?redirect=/account" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDownloadInvoice = (orderId) => {
    const t = token || localStorage.getItem('token');
    window.open(`http://localhost:5000/api/orders/${orderId}/invoice?token=${t}`, '_blank');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/addresses', addressForm);
      if (res.data.success) {
        alert('Shipping profile added successfully!');
        setShowAddAddressModal(false);
        setAddressForm({
          recipientName: user?.name || '',
          phone: user?.phone || '',
          street: '',
          city: '',
          state: '',
          postalCode: '',
          country: 'India',
          isDefault: true
        });
        const aRes = await api.get('/auth/addresses');
        if (aRes.data.success) setAddresses(aRes.data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add shipping profile.');
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Remove this shipping profile?')) return;
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      if (res.data.success) {
        setAddresses(prev => prev.filter(a => a.id !== id));
      }
    } catch (err) {
      alert('Failed to delete address.');
    }
  };

  // Status mapping for timeline UI stages
  const statusStages = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
  const getStageIndex = (status) => statusStages.indexOf(status);

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-left">
      
      {/* Top Banner */}
      <div className="bg-[#E4F2EC] border border-border rounded-2xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-primary">Namaste, {user?.name || 'Customer'}</h1>
          <p className="text-xs text-text-muted mt-1">Phone: {user?.phone || 'N/A'} | Email: {user?.email || 'N/A'}</p>
        </div>
        
        {/* Loyalty Points */}
        <div className="bg-white border border-[#b2cfc1] rounded-xl p-4 flex items-center gap-3 w-fit shadow-sm">
          <Award className="w-8 h-8 text-accent shrink-0" />
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-widest font-bold">Loyalty Balance</p>
            <p className="text-lg font-serif font-bold text-primary">{user?.loyaltyPoints || 0} Points</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar tabs */}
        <div className="lg:col-span-1 bg-white border border-border rounded-xl p-4 flex flex-col gap-1 h-fit shadow-sm">
          <button
            onClick={() => { setActiveTab('orders'); setSelectedOrder(null); }}
            className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-bold transition ${activeTab === 'orders' ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg'}`}
          >
            <Package className="w-4 h-4" /> My Orders
          </button>
          <button
            onClick={() => setActiveTab('consultations')}
            className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-bold transition ${activeTab === 'consultations' ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg'}`}
          >
            <Stethoscope className="w-4 h-4" /> Doctor Appointments ({consultations.length})
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-bold transition ${activeTab === 'addresses' ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg'}`}
          >
            <MapPin className="w-4 h-4" /> Shipping Addresses
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-bold transition ${activeTab === 'wishlist' ? 'bg-primary text-white' : 'text-text-muted hover:bg-bg'}`}
          >
            <Heart className="w-4 h-4" /> Wishlist Panel
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 p-2.5 rounded-lg text-xs font-bold text-error hover:bg-error/5 transition border-t border-border mt-3 pt-4"
          >
            <LogOut className="w-4 h-4" /> Sign Out Session
          </button>
        </div>

        {/* Content body */}
        <div className="lg:col-span-3">
          
          {loading ? (
            <div className="shimmer h-[30rem] rounded-xl border border-border"></div>
          ) : (
            <>
              {/* TAB 1: Orders list & Order details timeline */}
              {activeTab === 'orders' && (
                !selectedOrder ? (
                  <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden">
                    <div className="bg-bg p-4 border-b border-border font-serif font-bold text-base text-primary">Your Order Log</div>
                    
                    {orders.length === 0 ? (
                      <p className="text-xs text-text-muted text-center py-12">No orders have been recorded under this account yet.</p>
                    ) : (
                      <div className="divide-y divide-border">
                        {orders.map(order => (
                          <div key={order.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm">Order ID: #{order.id}</span>
                                <span className="text-[10px] bg-primary-light text-primary font-bold px-2 py-0.5 rounded-full uppercase">{order.status}</span>
                              </div>
                              <p className="text-[10px] text-text-muted mt-1">Date: {new Date(order.createdAt).toISOString().slice(0, 10)}</p>
                              <p className="text-xs text-text-primary font-semibold mt-1">Total: ₹{order.totalAmount} (COD/UPI)</p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setSelectedOrder(order)}
                                className="border border-primary text-primary px-4 py-1.5 rounded-full text-xs font-bold hover:bg-primary-light transition"
                              >
                                Track / Details
                              </button>
                              <button
                                onClick={() => handleDownloadInvoice(order.id)}
                                className="border border-border p-1.5 rounded-full hover:bg-bg transition text-text-muted"
                                title="Download Invoice"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Timeline UI details page */
                  <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden flex flex-col gap-6 p-6">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <button onClick={() => setSelectedOrder(null)} className="text-xs text-primary font-bold hover:underline">← Back to Log</button>
                      <button onClick={() => handleDownloadInvoice(selectedOrder.id)} className="text-xs bg-bg border border-border py-1.5 px-3 rounded font-bold flex items-center gap-1.5 hover:bg-border transition"><Download className="w-3.5 h-3.5" /> Download Invoice</button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-text-muted">
                      <div>
                        <h4 className="font-bold text-text-primary mb-1">Billing Details</h4>
                        <p>Order ID: #{selectedOrder.id}</p>
                        <p>Payment: {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})</p>
                        <p>Total Charge: ₹{selectedOrder.totalAmount}</p>
                      </div>
                      <div>
                        <h4 className="font-bold text-text-primary mb-1">Shipping Address</h4>
                        {(() => {
                          let addr = selectedOrder.shippingAddress;
                          if (typeof addr === 'string') {
                            try { addr = JSON.parse(addr); } catch (e) {}
                          }
                          if (typeof addr === 'object' && addr !== null) {
                            return (
                              <div className="space-y-0.5 text-xs text-text-primary">
                                <p className="font-bold">{addr.recipientName} {addr.phone ? `(${addr.phone})` : ''}</p>
                                <p className="text-text-muted">{addr.street}</p>
                                <p className="text-text-muted">{addr.city}, {addr.state} - {addr.postalCode}</p>
                                {addr.country && <p className="text-text-muted">{addr.country}</p>}
                              </div>
                            );
                          }
                          return <p className="text-text-muted">{String(selectedOrder.shippingAddress)}</p>;
                        })()}
                      </div>
                    </div>

                    {/* Timeline Tracker */}
                    <div className="border-t border-border pt-6 mt-2">
                      <h4 className="font-serif font-bold text-base text-primary mb-6 flex items-center gap-1.5"><Clock className="w-4 h-4" /> Delivery Status Timeline</h4>
                      
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center relative gap-8 sm:gap-2">
                        {/* Background connection bar */}
                        <div className="hidden sm:block absolute left-4 right-4 h-0.5 bg-border z-0 top-[11px]"></div>
                        
                        {statusStages.map((stage, idx) => {
                          const currentIdx = getStageIndex(selectedOrder.status);
                          const isDone = idx <= currentIdx;
                          const isActive = idx === currentIdx;

                          return (
                            <div key={idx} className="flex sm:flex-col items-center gap-3 sm:gap-1.5 relative z-10 w-full text-left sm:text-center">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center font-bold text-[10px] ${isDone ? 'bg-primary border-primary text-white' : 'bg-white border-border text-text-muted'}`}>
                                {isDone ? '✓' : idx + 1}
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${isDone ? 'text-primary' : 'text-text-muted'} ${isActive ? 'text-accent underline' : ''}`}>{stage}</p>
                                <p className="text-[9px] text-text-muted">Expected Status</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Items table */}
                    <div className="border-t border-border pt-6 mt-4">
                      <h4 className="font-serif font-bold text-sm text-primary mb-3">Purchased Items list</h4>
                      <div className="divide-y divide-border">
                        {selectedOrder.items?.map(item => (
                          <div key={item.id} className="py-2.5 flex justify-between text-xs">
                            <span>{item.productName} ({item.variantName}) x {item.quantity}</span>
                            <span className="font-bold">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* TAB 2: Addresses management */}
              {activeTab === 'addresses' && (
                <div className="bg-white border border-border rounded-xl shadow-sm p-6">
                  <div className="flex justify-between items-center border-b border-border pb-3 mb-6">
                    <h3 className="font-serif font-bold text-lg text-primary">Saved Shipping Profiles</h3>
                    <button
                      onClick={() => setShowAddAddressModal(true)}
                      className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary-dark transition shadow-sm"
                    >
                      + Add New Delivery Address
                    </button>
                  </div>
                  
                  {addresses.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-text-muted mb-4">No saved shipping profiles found in your account.</p>
                      <button
                        onClick={() => setShowAddAddressModal(true)}
                        className="bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-primary-dark transition"
                      >
                        Add Delivery Address Now
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {addresses.map(addr => (
                        <div key={addr.id} className="border border-border p-4 rounded-xl relative hover:border-primary/40 transition bg-bg/30">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-bold text-xs text-text-primary">{addr.recipientName}</p>
                            {addr.isDefault && (
                              <span className="bg-primary-light text-primary text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-primary/20">Default</span>
                            )}
                          </div>
                          <p className="text-xs text-text-muted leading-relaxed">{addr.street}</p>
                          <p className="text-xs text-text-muted">{addr.city}, {addr.state} - <span className="font-mono font-bold">{addr.postalCode}</span></p>
                          <p className="text-xs text-text-muted mt-2 font-medium">Phone: {addr.phone}</p>
                          
                          <div className="mt-4 pt-3 border-t border-border flex justify-end">
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-xs text-error hover:underline font-bold"
                            >
                              Remove Address
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: Doctor Consultation Appointments */}
              {activeTab === 'consultations' && (
                <div className="bg-white border border-border rounded-xl shadow-sm p-6">
                  <div className="flex justify-between items-center border-b border-border pb-3 mb-6">
                    <h3 className="font-serif font-bold text-lg text-primary flex items-center gap-2">
                      <Stethoscope className="w-5 h-5 text-accent" /> Booked Doctor Consultations
                    </h3>
                    <button
                      onClick={() => navigate('/doctors')}
                      className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-primary-dark transition shadow-sm"
                    >
                      + Book New Consultation
                    </button>
                  </div>
                  
                  {consultations.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-xs text-text-muted mb-4">You have not reserved any doctor consultation appointments yet.</p>
                      <button
                        onClick={() => navigate('/doctors')}
                        className="bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-primary-dark transition"
                      >
                        Consult Ayurvedic Doctors
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-border">
                      {consultations.map(item => (
                        <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <img
                              src={item.doctor?.photo?.startsWith('http') ? item.doctor.photo : `http://localhost:5000${item.doctor?.photo}`}
                              alt={item.doctor?.name}
                              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200'; }}
                              className="w-14 h-14 rounded-full object-cover border border-border bg-bg shrink-0"
                            />
                            <div>
                              <h4 className="font-bold text-sm text-text-primary">{item.doctor?.name || 'Ayurvedic Specialist'}</h4>
                              <p className="text-xs text-accent font-medium">{item.doctor?.qualifications || 'BAMS'}</p>
                              <p className="text-xs text-text-muted mt-1">Date: <span className="font-bold">{item.date}</span> at <span className="font-bold">{item.timeSlot}</span></p>
                              {item.notes && <p className="text-[11px] text-text-muted italic mt-0.5">Notes: {item.notes}</p>}
                            </div>
                          </div>

                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full font-bold uppercase text-[10px] ${item.status === 'COMPLETED' ? 'bg-success/15 text-success' : item.status === 'CANCELLED' ? 'bg-error/15 text-error' : 'bg-primary-light text-primary'}`}>
                              {item.status}
                            </span>
                            <p className="text-[10px] text-text-muted mt-1">Ref ID: #CON-{item.id}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: Wishlist Panel */}
              {activeTab === 'wishlist' && (
                <div className="bg-white border border-border rounded-xl shadow-sm p-6">
                  <h3 className="font-serif font-bold text-lg text-primary border-b border-border pb-3 mb-6">Your Heart Wishlist</h3>
                  <p className="text-xs text-text-muted text-center py-6">This panel holds saved remedies for subsequent restocks. Heart icons toggle items here.</p>
                </div>
              )}
            </>
          )}

        </div>

      </div>

      {/* Add Address Modal Dialog */}
      {showAddAddressModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-border max-w-md w-full p-6 text-left shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-primary mb-4 border-b border-border pb-3">Add New Delivery Address</h3>
            
            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">Recipient Full Name</label>
                <input
                  type="text"
                  value={addressForm.recipientName}
                  onChange={(e) => setAddressForm({ ...addressForm, recipientName: e.target.value })}
                  placeholder="e.g. Jay Kanjariya"
                  className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">Phone Number</label>
                <input
                  type="text"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">Flat / House / Street Address</label>
                <input
                  type="text"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  placeholder="e.g. Flat 402, Green Meadows, MG Road"
                  className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">City</label>
                  <input
                    type="text"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    placeholder="e.g. Mumbai"
                    className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">State</label>
                  <input
                    type="text"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    placeholder="e.g. Maharashtra"
                    className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">Pincode / Postal Code</label>
                  <input
                    type="text"
                    value={addressForm.postalCode}
                    onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                    placeholder="e.g. 400001"
                    className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-text-primary uppercase mb-1 text-[10px]">Country</label>
                  <input
                    type="text"
                    value={addressForm.country}
                    onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                    className="w-full p-2.5 border border-border rounded-lg focus:border-primary outline-none bg-bg"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="defaultAddressToggle"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="w-4 h-4 text-primary rounded"
                />
                <label htmlFor="defaultAddressToggle" className="font-bold text-text-primary text-xs">Set as default shipping address</label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddAddressModal(false)}
                  className="px-4 py-2 text-text-muted hover:text-text-primary font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-primary text-white font-bold rounded-lg hover:bg-primary-dark transition shadow"
                >
                  Save Address Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
