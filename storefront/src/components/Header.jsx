import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, User, Heart, Menu, X, Plus, Minus, ArrowRight } from 'lucide-react';
import useCartStore from '../features/cartStore';
import useAuthStore from '../features/authStore';
import api from '../services/api';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  
  const { items, totals, updateQty, removeItem, couponCode, applyCoupon, removeCoupon } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  // Scroll effect for header background opacity
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Live search suggestion queries
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const delayDebounce = setTimeout(async () => {
      try {
        const res = await api.get(`/products?search=${searchQuery}&limit=5`);
        if (res.data.success) {
          setSuggestions(res.data.data);
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (slug) => {
    navigate(`/product/${slug}`);
    setSearchQuery('');
    setSuggestions([]);
  };

  const handleCouponSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const code = data.get('couponCode').toString().trim();
    if (code) {
      applyCoupon(code);
    }
  };

  return (
    <>
      <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 glassmorphism border-b border-border/40 ${isScrolled ? 'shadow-md py-3' : 'py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-primary">Ayurvade</span>
            <span className="text-xs uppercase tracking-widest text-accent font-semibold border-l border-border pl-2 hidden sm:inline-block">Apothecary</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8 font-medium text-sm text-text-primary">
            <Link to="/" className="hover:text-primary transition">Home</Link>
            <div className="relative group">
              <Link to="/shop" className="hover:text-primary transition py-2 flex items-center gap-1">Shop Catalog</Link>
              {/* Simple dropdown */}
              <div className="absolute top-full left-0 mt-2 w-52 bg-white border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-2 flex flex-col gap-1 text-xs">
                <Link to="/shop?condition=immunity" className="hover:bg-primary-light hover:text-primary p-2 rounded-lg transition font-medium">Immunity Boosters</Link>
                <Link to="/shop?condition=liver-care" className="hover:bg-primary-light hover:text-primary p-2 rounded-lg transition font-medium">Liver Health</Link>
                <Link to="/shop?condition=joint-care" className="hover:bg-primary-light hover:text-primary p-2 rounded-lg transition font-medium">Joint Pain Relief</Link>
                <Link to="/shop?condition=hair-skin" className="hover:bg-primary-light hover:text-primary p-2 rounded-lg transition font-medium">Hair & Skin Care</Link>
                <Link to="/shop" className="border-t border-border mt-1 pt-2 font-bold text-center text-primary hover:underline block py-1.5">View All Remedies →</Link>
              </div>
            </div>
            <Link to="/doctors" className="hover:text-primary transition">Consult Doctors</Link>
            <Link to="/blog" className="hover:text-primary transition">Wellness Articles</Link>
          </nav>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative w-64 xl:w-80">
            <input
              type="text"
              placeholder="Search classical tablets, oils..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#f3f0e8] border border-transparent focus:border-accent text-sm rounded-full py-2 pl-4 pr-10 outline-none transition"
            />
            <button type="submit" className="absolute right-3 text-text-muted hover:text-primary">
              <Search className="w-4 h-4" />
            </button>

            {/* Suggestions Overlay */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-white border border-border shadow-xl rounded-lg mt-1 p-2 flex flex-col gap-1">
                {suggestions.map(prod => (
                  <div
                    key={prod.id}
                    onClick={() => handleSuggestionClick(prod.slug)}
                    className="flex items-center gap-2 p-2 hover:bg-primary-light cursor-pointer rounded transition text-xs"
                  >
                    <span>🌿</span>
                    <span className="font-medium text-text-primary">{prod.name}</span>
                    <span className="ml-auto text-accent font-semibold">₹{prod.salePrice}</span>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Icons Toolbar */}
          <div className="flex items-center gap-4">
            <Link to="/account" className="text-text-primary hover:text-primary transition relative group" title="Account">
              <User className="w-5 h-5" />
            </Link>
            <Link to="/account?tab=wishlist" className="text-text-primary hover:text-primary transition hidden sm:inline-block" title="Wishlist">
              <Heart className="w-5 h-5" />
            </Link>
            <button onClick={() => setIsCartOpen(true)} className="text-text-primary hover:text-primary transition relative" title="Shopping Cart">
              <ShoppingBag className="w-5 h-5" />
              {items.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {items.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              )}
            </button>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden text-text-primary hover:text-primary transition">
              <Menu className="w-5 h-5" />
            </button>
          </div>

        </div>
      </header>

      {/* Mobile Sidebar Navigation */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 lg:hidden flex justify-end">
          <div className="w-80 bg-bg h-full p-6 flex flex-col gap-6 animate-slide-left shadow-2xl relative">
            <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-4 right-4 text-text-muted">
              <X className="w-6 h-6" />
            </button>
            <div className="font-serif text-2xl font-bold text-primary mt-4">Ayurvade Menu</div>
            <nav className="flex flex-col gap-4 font-semibold text-lg">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)}>Shop All Catalog</Link>
              <Link to="/doctors" onClick={() => setIsMobileMenuOpen(false)}>Consult Doctors</Link>
              <Link to="/blog" onClick={() => setIsMobileMenuOpen(false)}>Wellness Articles</Link>
              <Link to="/account" onClick={() => setIsMobileMenuOpen(false)}>My Profile</Link>
            </nav>
          </div>
        </div>
      )}

      {/* Slide-in Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            
            {/* Drawer Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-bg">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-serif font-bold text-primary">Shopping Cart</h2>
              </div>
              <button onClick={() => setIsCartOpen(false)} className="text-text-muted hover:text-error transition">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Free Gift Promo Threshold Indicator */}
            {items.length > 0 && (
              <div className="bg-primary-light px-4 py-2 text-xs text-primary-dark font-medium border-b border-border">
                {totals.total >= 2000 ? (
                  <span>🎉 You qualified for a <strong>Free cold-pressed Amla Juice (1L)</strong>! Use code <strong>FREEAMLA</strong>.</span>
                ) : (
                  <span>Add <strong>₹{(2000 - totals.total).toFixed(0)}</strong> more to get a free cold-pressed Amla Juice!</span>
                )}
                <div className="w-full bg-[#cbdad2] h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-primary h-full transition-all duration-300" style={{ width: `${Math.min(100, (totals.total / 2000) * 100)}%` }}></div>
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-text-muted gap-2">
                  <span className="text-4xl">🌿</span>
                  <p className="font-medium text-lg">Your cart is empty</p>
                  <p className="text-xs">Explore our classical and D2C blends and add some health here.</p>
                  <Link to="/shop" onClick={() => setIsCartOpen(false)} className="bg-primary text-white px-6 py-2 rounded-full font-bold text-xs hover:bg-primary-dark transition mt-2">Browse Store</Link>
                </div>
              ) : (
                items.map(item => (
                  <div key={item.variantId} className="flex gap-4 border-b border-border pb-4">
                    <img src={`http://localhost:5000${item.image}`} alt={item.name} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=150" }} className="w-16 h-16 rounded-md object-cover border border-border bg-bg" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <Link to={`/product/${item.slug}`} onClick={() => setIsCartOpen(false)} className="font-serif font-bold text-sm text-text-primary hover:text-primary transition line-clamp-1">{item.name}</Link>
                        <span className="text-[10px] text-accent font-semibold">{item.variantName}</span>
                      </div>
                      
                      {/* Qty Stepper */}
                      <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => updateQty(item.variantId, item.quantity - 1)} className="border border-border p-1 rounded hover:bg-bg transition"><Minus className="w-3 h-3" /></button>
                        <span className="text-xs font-semibold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.variantId, item.quantity + 1)} className="border border-border p-1 rounded hover:bg-bg transition"><Plus className="w-3 h-3" /></button>
                      </div>
                    </div>
                    <div className="text-right flex flex-col justify-between items-end">
                      <span className="font-bold text-sm">₹{item.price * item.quantity}</span>
                      <button onClick={() => removeItem(item.variantId)} className="text-xs text-text-muted hover:text-error transition underline">Remove</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer */}
            {items.length > 0 && (
              <div className="p-4 border-t border-border bg-bg flex flex-col gap-3">
                
                {/* Coupon Code interface */}
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <input
                    name="couponCode"
                    type="text"
                    placeholder="Enter Coupon (e.g. WELCOME15)"
                    defaultValue={couponCode}
                    className="flex-1 border border-border text-xs rounded py-2 px-3 focus:border-primary outline-none uppercase font-bold"
                  />
                  <button type="submit" className="bg-accent text-white px-4 py-2 rounded text-xs font-bold hover:bg-opacity-90 transition">Apply</button>
                </form>
                {totals.appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-success font-semibold px-1">
                    <span>Applied: {totals.appliedCoupon.code}</span>
                    <button type="button" onClick={removeCoupon} className="text-error underline">Remove</button>
                  </div>
                )}

                {/* Pricing Summary */}
                <div className="flex flex-col gap-1.5 text-xs text-text-muted border-b border-border pb-3">
                  <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-text-primary">₹{totals.subtotal}</span></div>
                  {totals.discount > 0 && <div className="flex justify-between text-success"><span>Discounts</span><span>-₹{totals.discount}</span></div>}
                  <div className="flex justify-between"><span>GST Taxes</span><span className="font-medium text-text-primary">₹{totals.tax}</span></div>
                  <div className="flex justify-between"><span>Shipping Fee</span><span className="font-medium text-text-primary">{totals.shipping === 0 ? 'FREE' : `₹${totals.shipping}`}</span></div>
                </div>

                <div className="flex justify-between items-center py-2 font-serif text-lg font-bold text-primary">
                  <span>Grand Total</span>
                  <span>₹{totals.total}</span>
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    navigate('/checkout');
                  }}
                  className="w-full bg-primary text-white py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-primary-dark transition text-sm shadow-md"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
