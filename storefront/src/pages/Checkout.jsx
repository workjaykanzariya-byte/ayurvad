import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Truck, Receipt, CheckCircle, ShieldCheck, HelpCircle } from 'lucide-react';
import useCartStore from '../features/cartStore';
import useAuthStore from '../features/authStore';
import api from '../services/api';

export default function Checkout() {
  const { items, totals, clearCart } = useCartStore();
  const { user, isAuthenticated } = useAuthStore();
  
  const [step, setStep] = useState(1); // 1: Delivery Address, 2: Payment, 3: Final confirmation
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [guestInfo, setGuestInfo] = useState({ name: '', email: '', phone: '' });
  
  const [shippingAddress, setShippingAddress] = useState({
    recipientName: '', phone: '', street: '', city: '', state: '', postalCode: '', country: 'India'
  });

  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);
  
  // Simulated gateway dialog details
  const [showSandboxModal, setShowSandboxModal] = useState(false);
  const [gatewayPayload, setGatewayPayload] = useState(null);
  const [gatewayStatus, setGatewayStatus] = useState('PENDING'); // PENDING, SUCCESS, FAILED
  const [createdOrderId, setCreatedOrderId] = useState(null);

  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  // Load user data & saved addresses if authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      setGuestInfo({ name: user.name, email: user.email, phone: user.phone });
      setShippingAddress(prev => ({
        ...prev,
        recipientName: user.name,
        phone: user.phone,
      }));

      api.get('/auth/addresses').then(res => {
        if (res.data.success && res.data.data.length > 0) {
          setSavedAddresses(res.data.data);
          const def = res.data.data.find(a => a.isDefault) || res.data.data[0];
          setSelectedAddressId(def.id);
          setShippingAddress({
            recipientName: def.recipientName,
            phone: def.phone,
            street: def.street,
            city: def.city,
            state: def.state,
            postalCode: def.postalCode,
            country: def.country || 'India'
          });
        }
      }).catch(console.error);
    }
  }, [isAuthenticated, user]);

  if (items.length === 0) {
    return (
      <div className="pt-28 text-center text-text-muted max-w-md mx-auto py-20 flex flex-col items-center gap-3">
        <span className="text-5xl">🌿</span>
        <h2 className="text-xl font-bold text-text-primary">Your cart is empty</h2>
        <p className="text-xs">Add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="bg-primary text-white px-6 py-2 rounded-full font-bold text-xs hover:bg-primary-dark transition mt-4">Go to Shop</Link>
      </div>
    );
  }

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);

    const addr = {
      recipientName: data.get('recipientName').toString(),
      phone: data.get('phone').toString(),
      street: data.get('street').toString(),
      city: data.get('city').toString(),
      state: data.get('state').toString(),
      postalCode: data.get('postalCode').toString(),
      country: 'India',
    };

    if (!addr.recipientName || !addr.phone || !addr.street || !addr.city || !addr.state || !addr.postalCode) {
      setError('Please fill in all address parameters.');
      return;
    }

    setShippingAddress(addr);
    if (!isAuthenticated) {
      const gName = data.get('guestName').toString();
      const gEmail = data.get('guestEmail').toString();
      const gPhone = data.get('guestPhone').toString();
      if (!gName || !gEmail || !gPhone) {
        setError('Please enter contact guest details.');
        return;
      }
      setGuestInfo({ name: gName, email: gEmail, phone: gPhone });
    }

    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setPlacing(true);
    setError(null);

    const payload = {
      items: items.map(item => ({ variantId: item.variantId, quantity: item.quantity })),
      shippingAddress,
      billingAddress: shippingAddress,
      paymentMethod,
      guestInfo: isAuthenticated ? undefined : guestInfo,
    };

    try {
      const res = await api.post('/checkout/place', payload);
      if (res.data.success) {
        const { orderId, paymentGatewayPayload } = res.data.data;
        setCreatedOrderId(orderId);

        if (paymentMethod === 'COD') {
          clearCart();
          navigate(`/order-confirmation?orderId=${orderId}`);
        } else {
          // Open sandboxed gateway popup for Stripe/Razorpay
          setGatewayPayload(paymentGatewayPayload);
          setShowSandboxModal(true);
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to place order. Check stock configurations.');
    } finally {
      setPlacing(false);
    }
  };

  const handleVerifySandboxPayment = async (status) => {
    if (status === 'FAILED') {
      setGatewayStatus('FAILED');
      return;
    }
    
    setGatewayStatus('CAPTURING');
    try {
      const payload = {
        orderId: createdOrderId,
        paymentId: `pay_${Math.random().toString(36).substring(2, 12)}`,
        signature: 'mock_hash_sig_9932',
        provider: paymentMethod
      };
      
      const res = await api.post('/checkout/verify', payload);
      if (res.data.success) {
        setGatewayStatus('SUCCESS');
        setTimeout(() => {
          clearCart();
          setShowSandboxModal(false);
          navigate(`/order-confirmation?orderId=${createdOrderId}`);
        }, 1500);
      }
    } catch (err) {
      console.error(err);
      setGatewayStatus('FAILED');
    }
  };

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      
      {/* Headings */}
      <div className="border-b border-border pb-4 mb-8 text-left">
        <h1 className="text-3xl font-serif font-bold text-primary">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Step Forms */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Step 1: Address */}
          <div className="border border-border rounded-xl bg-white overflow-hidden text-left">
            <div className="bg-bg p-4 flex items-center gap-2 border-b border-border">
              <Truck className="w-5 h-5 text-primary" />
              <h2 className="font-serif font-bold text-base text-primary">1. Shipping & Contact Details</h2>
            </div>
            
            {step === 1 ? (
              <form onSubmit={handleAddressSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Guest Contact fields if offline */}
                {!isAuthenticated && (
                  <div className="sm:col-span-2 border-b border-border pb-4 mb-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <h3 className="sm:col-span-3 font-serif font-bold text-xs uppercase tracking-wider text-accent">Customer Contact</h3>
                    <div>
                      <label className="block text-xs text-text-muted mb-1">Full Name</label>
                      <input name="guestName" type="text" required defaultValue={guestInfo.name} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="block text-xs text-text-muted mb-1">Email Address</label>
                      <input name="guestEmail" type="email" required defaultValue={guestInfo.email} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                    </div>
                    <div>
                      <label className="block text-xs text-text-muted mb-1">Mobile Phone</label>
                      <input name="guestPhone" type="text" required defaultValue={guestInfo.phone} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                    </div>
                  </div>
                )}

                {/* Saved Address Selection for Logged-In Customers */}
                {isAuthenticated && savedAddresses.length > 0 && (
                  <div className="sm:col-span-2 border-b border-border pb-4 mb-2">
                    <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-accent mb-3">Select Saved Shipping Address</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {savedAddresses.map(addr => (
                        <div
                          key={addr.id}
                          onClick={() => {
                            setSelectedAddressId(addr.id);
                            setShippingAddress({
                              recipientName: addr.recipientName,
                              phone: addr.phone,
                              street: addr.street,
                              city: addr.city,
                              state: addr.state,
                              postalCode: addr.postalCode,
                              country: addr.country || 'India'
                            });
                          }}
                          className={`p-3 rounded-xl border cursor-pointer transition text-left ${selectedAddressId === addr.id ? 'border-primary bg-primary-light/40' : 'border-border hover:border-primary/40'}`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <p className="font-bold text-xs text-text-primary">{addr.recipientName}</p>
                            {selectedAddressId === addr.id && <span className="text-primary font-bold text-xs">✓ Selected</span>}
                          </div>
                          <p className="text-xs text-text-muted">{addr.street}</p>
                          <p className="text-xs text-text-muted">{addr.city}, {addr.state} - {addr.postalCode}</p>
                          <p className="text-xs text-text-muted mt-1 font-medium">Phone: {addr.phone}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <h3 className="sm:col-span-2 font-serif font-bold text-xs uppercase tracking-wider text-accent">Delivery Destination</h3>
                
                <div>
                  <label className="block text-xs text-text-muted mb-1">Recipient Name</label>
                  <input name="recipientName" type="text" required defaultValue={shippingAddress.recipientName} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>
                
                <div>
                  <label className="block text-xs text-text-muted mb-1">Delivery Mobile Phone</label>
                  <input name="phone" type="text" required defaultValue={shippingAddress.phone} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>
                
                <div className="sm:col-span-2">
                  <label className="block text-xs text-text-muted mb-1">Street Address, Flat / Unit, Building</label>
                  <input name="street" type="text" required defaultValue={shippingAddress.street} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>
                
                <div>
                  <label className="block text-xs text-text-muted mb-1">City</label>
                  <input name="city" type="text" required defaultValue={shippingAddress.city} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>
                
                <div>
                  <label className="block text-xs text-text-muted mb-1">State</label>
                  <input name="state" type="text" required defaultValue={shippingAddress.state} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>
                
                <div>
                  <label className="block text-xs text-text-muted mb-1">PIN / Postal Code</label>
                  <input name="postalCode" type="text" required maxLength={6} defaultValue={shippingAddress.postalCode} className="w-full border border-border rounded p-2 text-xs outline-none focus:border-primary" />
                </div>

                <div className="sm:col-span-2 mt-4 border-t border-border pt-4 flex justify-end">
                  <button type="submit" className="bg-primary text-white py-2.5 px-8 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow">Continue to Payments</button>
                </div>
              </form>
            ) : (
              <div className="p-4 flex items-center justify-between text-xs text-text-muted">
                <div>
                  <p className="font-bold text-text-primary">{shippingAddress.recipientName} ({shippingAddress.phone})</p>
                  <p>{shippingAddress.street}, {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}</p>
                </div>
                <button onClick={() => setStep(1)} className="text-primary font-bold hover:underline">Change</button>
              </div>
            )}
          </div>

          {/* Step 2: Payment Selection */}
          <div className="border border-border rounded-xl bg-white overflow-hidden text-left">
            <div className="bg-bg p-4 flex items-center gap-2 border-b border-border">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="font-serif font-bold text-base text-primary">2. Payment Methods Selection</h2>
            </div>

            {step === 2 && (
              <div className="p-6 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* COD */}
                  <button
                    onClick={() => setPaymentMethod('COD')}
                    className={`border p-4 rounded-xl text-left flex flex-col justify-between h-28 transition hover:border-primary/40 ${paymentMethod === 'COD' ? 'border-primary bg-primary-light/30' : 'border-border bg-white'}`}
                  >
                    <span className="font-bold text-xs uppercase tracking-wider text-primary">Cash on Delivery</span>
                    <span className="text-[10px] text-text-muted">Pay in cash or UPI at the doorstep upon arrival.</span>
                  </button>

                  {/* Razorpay */}
                  <button
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`border p-4 rounded-xl text-left flex flex-col justify-between h-28 transition hover:border-primary/40 ${paymentMethod === 'RAZORPAY' ? 'border-primary bg-primary-light/30' : 'border-border bg-white'}`}
                  >
                    <span className="font-bold text-xs uppercase tracking-wider text-primary">Razorpay UPI</span>
                    <span className="text-[10px] text-text-muted">Indian Credit/Debit Cards, NetBanking, and GooglePay.</span>
                  </button>

                  {/* Stripe */}
                  <button
                    onClick={() => setPaymentMethod('STRIPE')}
                    className={`border p-4 rounded-xl text-left flex flex-col justify-between h-28 transition hover:border-primary/40 ${paymentMethod === 'STRIPE' ? 'border-primary bg-primary-light/30' : 'border-border bg-white'}`}
                  >
                    <span className="font-bold text-xs uppercase tracking-wider text-primary">Stripe International</span>
                    <span className="text-[10px] text-text-muted">International Visa/Mastercard credit card networks.</span>
                  </button>

                </div>

                {error && <div className="text-xs text-error font-medium bg-error/5 p-3 rounded border border-error/20">{error}</div>}

                <div className="flex justify-between border-t border-border pt-4 mt-2">
                  <button onClick={() => setStep(1)} className="text-text-muted text-xs font-semibold hover:underline">Back to address</button>
                  <button
                    disabled={placing}
                    onClick={handlePlaceOrder}
                    className="bg-primary text-white py-2.5 px-8 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow"
                  >
                    {placing ? 'Processing...' : 'Place Secure Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-1 flex flex-col gap-6 text-left">
          <div className="border border-border rounded-xl bg-white p-5 flex flex-col gap-4">
            <h2 className="font-serif font-bold text-lg text-primary border-b border-border pb-3 flex items-center gap-1.5"><Receipt className="w-5 h-5" /> Order Summary</h2>
            
            {/* Items */}
            <div className="flex flex-col gap-3 max-h-64 overflow-y-auto border-b border-border pb-4">
              {items.map(item => (
                <div key={item.variantId} className="flex gap-3 text-xs">
                  <img src={`http://localhost:5000${item.image}`} alt="" onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=100" }} className="w-10 h-10 object-cover rounded border border-border bg-bg" />
                  <div className="flex-1">
                    <p className="font-bold text-text-primary line-clamp-1">{item.name}</p>
                    <span className="text-[10px] text-accent font-semibold">{item.variantName} x {item.quantity}</span>
                  </div>
                  <span className="font-bold text-text-primary">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="flex flex-col gap-2 text-xs text-text-muted border-b border-border pb-4">
              <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-text-primary">₹{totals.subtotal}</span></div>
              {totals.discount > 0 && <div className="flex justify-between text-success"><span>Discounts</span><span>-₹{totals.discount}</span></div>}
              <div className="flex justify-between"><span>GST Taxes</span><span className="font-medium text-text-primary">₹{totals.tax}</span></div>
              <div className="flex justify-between"><span>Shipping Fee</span><span className="font-medium text-text-primary">{totals.shipping === 0 ? 'FREE' : `₹${totals.shipping}`}</span></div>
            </div>

            <div className="flex justify-between font-serif text-lg font-bold text-primary">
              <span>Grand Total</span>
              <span>₹{totals.total}</span>
            </div>

            <div className="flex items-center gap-2 bg-[#FBF9F4] p-3 rounded-lg border border-border text-[10px] text-text-muted font-medium">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <span>Payments are encrypted and secured. HIPAA compliance standard.</span>
            </div>
          </div>
        </div>

      </div>

      {/* Gateway Sandbox Modal Simulator */}
      {showSandboxModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-border w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-center flex flex-col items-center gap-4">
            
            <div className="bg-primary/10 p-3 rounded-full"><CreditCard className="w-8 h-8 text-primary" /></div>
            
            <h3 className="font-serif font-bold text-xl text-primary">{paymentMethod} Payment Gateway Simulator</h3>
            <p className="text-xs text-text-muted leading-relaxed">
              This dialog simulates a secure payment gateway callback transaction. 
              Clicking **Authorize Payment** will securely process mock card approvals.
            </p>

            <div className="bg-bg border border-border p-3 rounded-lg text-left text-xs w-full flex flex-col gap-1">
              <div><span className="text-text-muted">Order ID:</span> <span className="font-bold font-mono">#{createdOrderId}</span></div>
              <div><span className="text-text-muted">Charge Amount:</span> <span className="font-bold text-primary">₹{totals.total}</span></div>
              <div><span className="text-text-muted">Status:</span> <span className="font-bold text-accent">{gatewayStatus}</span></div>
            </div>

            {gatewayStatus === 'PENDING' && (
              <div className="flex gap-4 w-full mt-2">
                <button
                  onClick={() => handleVerifySandboxPayment('FAILED')}
                  className="border border-error text-error font-bold text-xs py-3.5 rounded-full flex-1 hover:bg-error/5 transition"
                >
                  Cancel / Fail
                </button>
                <button
                  onClick={() => handleVerifySandboxPayment('SUCCESS')}
                  className="bg-primary text-white font-bold text-xs py-3.5 rounded-full flex-1 hover:bg-primary-dark transition"
                >
                  Authorize Payment
                </button>
              </div>
            )}

            {gatewayStatus === 'CAPTURING' && (
              <div className="text-xs font-bold text-primary animate-pulse py-4">Validating cryptographic hashes and capture keys...</div>
            )}

            {gatewayStatus === 'SUCCESS' && (
              <div className="flex flex-col items-center gap-1.5 text-success py-2 font-bold text-xs">
                <CheckCircle className="w-8 h-8 text-success" />
                <span>Payment captured successfully! Redirecting...</span>
              </div>
            )}

            {gatewayStatus === 'FAILED' && (
              <div className="w-full mt-2 flex flex-col gap-3">
                <p className="text-xs text-error font-bold">Transaction rejected by card provider.</p>
                <button
                  onClick={() => { setShowSandboxModal(false); setGatewayStatus('PENDING'); }}
                  className="bg-primary text-white font-bold text-xs py-2.5 rounded-full w-full hover:bg-primary-dark transition"
                >
                  Retry other payment
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
