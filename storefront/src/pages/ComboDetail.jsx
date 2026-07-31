import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ChevronRight, CheckCircle2, Award } from 'lucide-react';
import api from '../services/api';
import useCartStore from '../features/cartStore';

export default function ComboDetail() {
  const { slug } = useParams();
  const [combo, setCombo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const addItem = useCartStore(state => state.addItem);

  useEffect(() => {
    const fetchCombo = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/combos/${slug}`);
        if (res.data.success) {
          setCombo(res.data.data);
        }
      } catch (err) {
        console.error(err);
        setError('Combo details could not be loaded.');
      } finally {
        setLoading(false);
      }
    };
    fetchCombo();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-24 max-w-7xl mx-auto px-4 pb-20">
        <div className="shimmer h-96 rounded-2xl border border-border"></div>
      </div>
    );
  }

  if (error || !combo) {
    return (
      <div className="pt-24 text-center text-text-muted max-w-md mx-auto py-20 flex flex-col items-center gap-3">
        <span className="text-5xl">⚠️</span>
        <h2 className="text-xl font-bold text-text-primary">Combo Not Found</h2>
        <p className="text-xs">{error || 'The combo package does not exist.'}</p>
        <Link to="/" className="bg-primary text-white px-6 py-2 rounded-full font-bold text-xs hover:bg-primary-dark transition mt-4">Return Home</Link>
      </div>
    );
  }

  const handleAddCombo = () => {
    if (combo.resolvedItems) {
      combo.resolvedItems.forEach(item => {
        addItem(item.variant.product, item.variant, item.quantity);
      });
      alert('All items in the combo have been added to your shopping cart!');
    }
  };

  const images = JSON.parse(combo.images || '[]');
  const benefitTags = JSON.parse(combo.benefitTags || '[]');
  const savings = Math.round(((combo.comboMrp - combo.comboSalePrice) / combo.comboMrp) * 100);

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-left">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-xs text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition">Home</Link> <ChevronRight className="w-3 h-3" />
        <span className="text-text-primary font-bold">{combo.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-12">
        
        {/* Left: Combo Image & Benefits */}
        <div className="flex flex-col gap-4">
          <div className="border border-border rounded-2xl overflow-hidden aspect-square bg-white relative">
            <img src={`http://localhost:5000${images[0] || '/uploads/placeholder.jpg'}`} alt={combo.name} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=600" }} className="w-full h-full object-cover" />
            <span className="absolute top-4 left-4 bg-accent text-white text-[10px] font-bold py-1 px-3 rounded-full uppercase">
              Save {savings}%
            </span>
          </div>
        </div>

        {/* Right: Info and Configure */}
        <div className="flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {benefitTags.map((t, idx) => (
                <span key={idx} className="bg-primary-light text-primary text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>
            
            <h1 className="text-3xl font-serif font-black text-text-primary leading-tight">{combo.name}</h1>
            <p className="text-sm text-text-muted mt-2 leading-relaxed">{combo.description}</p>
          </div>

          {/* Pricing Box */}
          <div className="bg-[#f5f1e6] border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-serif font-black text-text-primary">₹{combo.comboSalePrice}</span>
                <span className="text-sm text-text-muted line-through">MRP ₹{combo.comboMrp}</span>
                <span className="text-xs bg-success text-white px-2 py-0.5 rounded-full font-bold uppercase">Save ₹{combo.savingsAmount}</span>
              </div>
              <span className="text-[10px] text-text-muted mt-0.5 block">Includes all component products listed below</span>
            </div>
          </div>

          {/* Included Products List */}
          <div>
            <h3 className="font-serif font-bold text-base text-primary mb-3">Included in this Bundle:</h3>
            <div className="flex flex-col gap-3">
              {combo.resolvedItems?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 border border-border p-3 rounded-xl bg-white">
                  <span className="text-lg">🌿</span>
                  <div className="flex-1">
                    <Link to={`/product/${item.variant.product.slug}`} className="font-serif font-bold text-sm text-text-primary hover:text-primary transition">{item.variant.product.name}</Link>
                    <p className="text-[10px] text-text-muted">Pack size: {item.variant.variantName} | Quantity: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-text-primary">₹{item.variant.salePrice * item.quantity}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleAddCombo}
            className="bg-primary text-white font-bold text-sm py-4 rounded-full hover:bg-primary-dark shadow-md flex items-center gap-2 justify-center transition"
          >
            <ShoppingBag className="w-4 h-4" /> Add Complete Combo to Basket
          </button>

        </div>

      </div>

    </div>
  );
}
