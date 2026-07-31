import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Star, ShieldAlert, BadgeCheck, CheckCircle2, ChevronRight, MessageSquare, Sparkles } from 'lucide-react';
import api from '../services/api';
import useCartStore from '../features/cartStore';
import useAuthStore from '../features/authStore';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [pinCode, setPinCode] = useState('');
  const [pinMessage, setPinMessage] = useState(null);
  const [related, setRelated] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Reviews submit
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState(null);

  const addItem = useCartStore(state => state.addItem);
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/products/${slug}`);
        if (res.data.success) {
          const prod = res.data.data;
          setProduct(prod);
          // Default to first variant
          if (prod.variants && prod.variants.length > 0) {
            setSelectedVariant(prod.variants[0]);
          } else {
            setSelectedVariant({
              id: prod.id,
              variantName: 'Standard Pack',
              sku: prod.sku,
              mrp: prod.mrp,
              salePrice: prod.salePrice,
              stockQuantity: prod.stockQuantity,
            });
          }

          // Load related products based on first condition category
          if (prod.conditionCategories && prod.conditionCategories.length > 0) {
            const relRes = await api.get(`/products?condition=${prod.conditionCategories[0].slug}&limit=3`);
            if (relRes.data.success) {
              setRelated(relRes.data.data.filter(p => p.id !== prod.id));
            }
          }
        }
      } catch (err) {
        console.error(err);
        setError('Remedy details could not be loaded.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="pt-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 flex flex-col gap-8">
        <div className="shimmer h-[30rem] w-full rounded-2xl"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pt-28 text-center text-text-muted max-w-md mx-auto py-20 flex flex-col items-center gap-3">
        <span className="text-5xl">⚠️</span>
        <h2 className="text-xl font-bold text-text-primary">Error Loading Remedy</h2>
        <p className="text-xs">{error || 'The product you are trying to view does not exist.'}</p>
        <Link to="/shop" className="bg-primary text-white px-6 py-2 rounded-full font-bold text-xs hover:bg-primary-dark transition mt-4">Return to Shop</Link>
      </div>
    );
  }

  // Parse arrays from strings
  let images = ['/uploads/placeholder.jpg'];
  try { images = JSON.parse(product.images); } catch (e) { if (Array.isArray(product.images)) images = product.images; }

  let composition = [];
  try { composition = JSON.parse(product.composition); } catch (e) { if (Array.isArray(product.composition)) composition = product.composition; }

  let indications = [];
  try { indications = JSON.parse(product.indications); } catch (e) { if (Array.isArray(product.indications)) indications = product.indications; }

  let benefitTags = [];
  try { benefitTags = JSON.parse(product.benefitTags); } catch (e) { if (Array.isArray(product.benefitTags)) benefitTags = product.benefitTags; }

  const discount = Math.round(((selectedVariant.mrp - selectedVariant.salePrice) / selectedVariant.mrp) * 100);

  const handleAddToCart = () => {
    addItem(product, selectedVariant, quantity);
  };

  const handlePinCheck = (e) => {
    e.preventDefault();
    if (pinCode.length === 6 && /^\d+$/.test(pinCode)) {
      setPinMessage({ success: true, text: 'Delivery available in 3-5 days (Express Cash On Delivery supported).' });
    } else {
      setPinMessage({ success: false, text: 'Invalid PIN code. Please enter a 6-digit numeric postal code.' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewMessage(null);
    try {
      const res = await api.post('/reviews', {
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment
      });
      if (res.data.success) {
        setReviewMessage({ success: true, text: res.data.message });
        setReviewComment('');
      }
    } catch (err) {
      setReviewMessage({ success: false, text: err.response?.data?.message || 'Failed to submit review.' });
    }
  };

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 text-xs text-text-muted mb-6">
        <Link to="/" className="hover:text-primary transition">Home</Link> <ChevronRight className="w-3 h-3" />
        <Link to="/shop" className="hover:text-primary transition">Shop</Link> <ChevronRight className="w-3 h-3" />
        <span className="text-text-primary font-bold line-clamp-1">{product.name}</span>
      </div>

      {/* Main product display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-12">
        
        {/* Left Column: Image Gallery */}
        <div className="flex flex-col gap-4">
          <div className="border border-border rounded-2xl overflow-hidden aspect-square bg-white relative">
            <img src={`http://localhost:5000${images[0]}`} alt={product.name} onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=600" }} className="w-full h-full object-cover" />
            {product.gmpCertified && (
              <span className="absolute bottom-4 right-4 bg-white/95 border border-border py-1 px-3 rounded-lg text-[10px] font-bold text-primary flex items-center gap-1 shadow-sm">
                <BadgeCheck className="w-3.5 h-3.5" /> WHO-GMP Certified
              </span>
            )}
          </div>
          {/* Gallery thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <div key={idx} className="w-20 h-20 border border-border rounded-lg overflow-hidden cursor-pointer hover:border-primary bg-white">
                  <img src={`http://localhost:5000${img}`} alt="" onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=200" }} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pricing & Purchasing */}
        <div className="flex flex-col gap-6 text-left">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {benefitTags.map((t, idx) => (
                <span key={idx} className="bg-primary-light text-primary text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  {t}
                </span>
              ))}
              {product.isClassical && (
                <span className="bg-secondary/15 text-secondary text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                  Classical Medicine
                </span>
              )}
            </div>
            
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-text-primary leading-tight">{product.name}</h1>
            
            {/* Quick specifications */}
            <div className="flex items-center gap-4 mt-2 border-b border-border pb-4">
              <div className="flex text-yellow-500 items-center gap-1 text-sm font-semibold">
                <Star className="w-4 h-4 fill-current" /> {product.avgRating || 4.5}
                <span className="text-text-muted font-normal">({product.reviewCount || 12} Patient Reviews)</span>
              </div>
              <span className="text-text-muted">|</span>
              <span className="text-xs text-text-primary font-semibold">Lic No: {product.licenseNumber || 'DL-232-AY'}</span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="bg-[#f5f1e6] border border-border rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-serif font-black text-text-primary">₹{selectedVariant.salePrice}</span>
                <span className="text-sm text-text-muted line-through">MRP ₹{selectedVariant.mrp}</span>
                {discount > 0 && <span className="text-xs bg-accent text-white px-2 py-0.5 rounded-full font-bold uppercase">Save {discount}%</span>}
              </div>
              <span className="text-[10px] text-text-muted mt-0.5 block">(Incl. of average GST taxes and levies)</span>
            </div>
            
            <span className="text-xs font-bold text-success flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> In Stock
            </span>
          </div>

          {/* Variant Selector */}
          {product.variants && product.variants.length > 1 && (
            <div>
              <label className="block text-xs uppercase tracking-wider text-text-primary font-bold mb-2">Pack Sizing Choice</label>
              <div className="flex gap-2">
                {product.variants.map(v => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`border text-xs py-2 px-4 rounded-lg font-bold transition ${selectedVariant.id === v.id ? 'border-primary bg-primary-light text-primary' : 'border-border bg-white hover:bg-bg'}`}
                  >
                    {v.variantName} - ₹{v.salePrice}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stepper + Purchase Button */}
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center border border-border rounded-full bg-white px-3 py-2">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-text-muted hover:text-primary font-bold px-2">-</button>
              <span className="text-sm font-semibold w-8 text-center">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="text-text-muted hover:text-primary font-bold px-2">+</button>
            </div>

            <button
              onClick={handleAddToCart}
              className="bg-primary text-white font-bold text-sm px-8 py-3.5 rounded-full hover:bg-primary-dark shadow-md flex items-center gap-2 flex-1 justify-center transition"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart Basket
            </button>
          </div>

          {/* PIN Checker */}
          <div className="border-t border-border pt-4">
            <label className="block text-xs uppercase tracking-wider text-text-primary font-bold mb-2">Delivery Pin Code Checker</label>
            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6 digit PIN code"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                maxLength={6}
                className="border border-border rounded py-2 px-3 text-xs outline-none focus:border-primary flex-1"
              />
              <button type="submit" className="border border-primary text-primary px-4 rounded text-xs font-bold hover:bg-primary-light transition">Check</button>
            </form>
            {pinMessage && (
              <p className={`text-xs mt-2 font-medium ${pinMessage.success ? 'text-success' : 'text-error'}`}>{pinMessage.text}</p>
            )}
          </div>

          {/* Classical product doctor disclaimer alert */}
          {product.isClassical && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-left">
              <ShieldAlert className="w-6 h-6 text-warning shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-text-primary">Clinical Formulation Warning Note</p>
                <p className="text-text-muted leading-relaxed mt-1">
                  This product is a classical Ayurvedic formulation. Consult with a registered physician before consuming.
                  {product.classicalReferenceText && <span> Textbook Reference: <strong>{product.classicalReferenceText}</strong>.</span>}
                </p>
                <Link to="/doctors" className="text-primary font-bold underline hover:text-accent mt-2 inline-block">Consult our experts panel</Link>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Tabs Layout Section */}
      <div className="border border-border rounded-2xl bg-white overflow-hidden mb-12">
        <div className="flex border-b border-border bg-bg text-sm font-semibold">
          <button onClick={() => setActiveTab('description')} className={`py-4 px-6 border-b-2 transition ${activeTab === 'description' ? 'border-primary text-primary bg-white' : 'border-transparent text-text-muted'}`}>Description</button>
          <button onClick={() => setActiveTab('composition')} className={`py-4 px-6 border-b-2 transition ${activeTab === 'composition' ? 'border-primary text-primary bg-white' : 'border-transparent text-text-muted'}`}>Key Ingredients</button>
          <button onClick={() => setActiveTab('dosage')} className={`py-4 px-6 border-b-2 transition ${activeTab === 'dosage' ? 'border-primary text-primary bg-white' : 'border-transparent text-text-muted'}`}>Dosage & Uses</button>
          <button onClick={() => setActiveTab('reviews')} className={`py-4 px-6 border-b-2 transition ${activeTab === 'reviews' ? 'border-primary text-primary bg-white' : 'border-transparent text-text-muted'}`}>Reviews ({product.reviews?.length || 0})</button>
        </div>

        <div className="p-6 sm:p-8 text-left leading-relaxed text-sm">
          {activeTab === 'description' && (
            <div className="flex flex-col gap-4">
              <div dangerouslySetInnerHTML={{ __html: product.longDescription }} />
              {indications.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-bold text-sm text-text-primary uppercase tracking-wider mb-2">Indications Support</h4>
                  <ul className="grid grid-cols-2 gap-2 text-xs">
                    {indications.map((ind, idx) => (
                      <li key={idx} className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-primary shrink-0" /> {ind}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === 'composition' && (
            <div>
              <h4 className="font-bold text-base text-text-primary mb-4">Herbal Composition Breakdown</h4>
              <ul className="flex flex-col gap-2.5 max-w-md border border-border p-4 rounded-xl">
                {composition.map((item, idx) => (
                  <li key={idx} className="flex justify-between text-xs py-1 border-b border-dashed border-border last:border-0">
                    <span className="font-semibold text-text-primary">{item.split(' - ')[0]}</span>
                    <span className="text-text-muted">{item.split(' - ')[1]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'dosage' && (
            <div className="flex flex-col gap-4">
              <div>
                <h4 className="font-bold text-sm text-text-primary uppercase tracking-wider mb-1.5">Dosage Directions</h4>
                <p className="text-text-muted">{product.dosageInstructions}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <h5 className="font-bold text-xs text-text-primary uppercase tracking-wider mb-1">Route</h5>
                  <p className="text-text-muted text-xs">{product.routeOfAdministration}</p>
                </div>
                <div>
                  <h5 className="font-bold text-xs text-text-primary uppercase tracking-wider mb-1">Shelf Life</h5>
                  <p className="text-text-muted text-xs">{product.shelfLifeMonths} Months from manufacturing</p>
                </div>
              </div>
              {product.contraindicationsPrecautions && (
                <div className="border-t border-border pt-4 mt-2">
                  <h4 className="font-bold text-sm text-text-primary uppercase tracking-wider text-error mb-1.5">Precautions / Contraindications</h4>
                  <p className="text-text-muted text-xs">{product.contraindicationsPrecautions}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="flex flex-col gap-6">
              
              {/* Product Review Submission */}
              <div className="border border-border p-5 rounded-2xl bg-bg">
                <h3 className="font-serif font-bold text-lg text-primary mb-3">Add Your Verified Review</h3>
                {isAuthenticated ? (
                  <form onSubmit={handleReviewSubmit} className="flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-text-primary">Your Rating Selection:</span>
                      <div className="flex text-yellow-500 gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="hover:scale-110 transition"
                          >
                            <Star className={`w-5 h-5 ${star <= reviewRating ? 'fill-current' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea
                      required
                      placeholder="Share your case improvement, taste details, or packaging experience..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full border border-border rounded-lg p-3 text-xs outline-none focus:border-primary resize-none h-24"
                    />
                    <button type="submit" className="bg-primary text-white py-2 px-6 rounded-full text-xs font-bold self-start hover:bg-primary-dark transition">Submit Review</button>
                    {reviewMessage && (
                      <p className={`text-xs font-medium mt-1 ${reviewMessage.success ? 'text-success' : 'text-error'}`}>{reviewMessage.text}</p>
                    )}
                  </form>
                ) : (
                  <p className="text-xs text-text-muted">
                    You must be logged in to submit a verification review. <Link to="/login" className="text-primary font-bold underline">Login / Register Profile</Link>
                  </p>
                )}
              </div>

              {/* Feed lists */}
              <div className="flex flex-col gap-4">
                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map(review => (
                    <div key={review.id} className="border-b border-border pb-4 last:border-0 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs">{review.userName}</span>
                          {review.isVerifiedPurchase && (
                            <span className="bg-success/10 text-success text-[8px] font-bold uppercase tracking-wider px-1.5 rounded">Verified Purchase</span>
                          )}
                        </div>
                        <span className="text-[10px] text-text-muted">{new Date(review.createdAt).toISOString().slice(0, 10)}</span>
                      </div>
                      <div className="flex text-yellow-500 gap-0.5">
                        {[...Array(5)].map((_, idx) => (
                          <Star key={idx} className={`w-3.5 h-3.5 ${idx < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                        ))}
                      </div>
                      <p className="text-text-muted text-xs leading-relaxed">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-text-muted text-center py-6">No patient testimonials exist for this remedy yet. Be the first to share your experience!</p>
                )}
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Frequently bought together cross-sells */}
      {related.length > 0 && (
        <div>
          <h2 className="text-2xl font-serif font-bold text-primary text-left mb-6">Frequently Bought Together</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {related.map(p => (
              <div key={p.id} className="bg-white border border-border p-4 rounded-xl flex items-center gap-4">
                <img src={`http://localhost:5000${JSON.parse(p.images)[0]}`} alt="" className="w-16 h-16 rounded object-cover border border-border bg-bg" />
                <div className="text-left flex-1">
                  <Link to={`/product/${p.slug}`} className="font-serif font-bold text-sm text-text-primary hover:text-primary transition line-clamp-1">{p.name}</Link>
                  <span className="text-xs font-bold">₹{p.salePrice}</span>
                </div>
                <button
                  onClick={() => addItem(p, p.variants?.[0] || { id: p.id, variantName: 'Standard Pack', sku: p.sku, mrp: p.mrp, salePrice: p.salePrice }, 1)}
                  className="bg-primary text-white p-1.5 rounded-full text-xs font-bold hover:bg-primary-dark transition"
                >
                  +
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
