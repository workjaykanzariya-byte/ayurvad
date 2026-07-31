import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import useCartStore from '../features/cartStore';

export default function ProductCard({ product }) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const addItem = useCartStore(state => state.addItem);

  // Parse images JSON safely
  let imagesList = ['/uploads/placeholder.jpg'];
  if (product.images) {
    try {
      const parsed = JSON.parse(product.images);
      if (parsed.length > 0) imagesList = parsed;
    } catch (e) {
      if (Array.isArray(product.images) && product.images.length > 0) {
        imagesList = product.images;
      }
    }
  }

  // Parse benefit tags
  let tags = [];
  if (product.benefitTags) {
    try {
      tags = JSON.parse(product.benefitTags);
    } catch (e) {
      if (Array.isArray(product.benefitTags)) {
        tags = product.benefitTags;
      }
    }
  }

  // Calculate discount percentage
  const discount = Math.round(((product.mrp - product.salePrice) / product.mrp) * 100);

  // Find standard variant
  const handleQuickAdd = (e) => {
    e.preventDefault();
    const standardVariant = product.variants?.[0] || {
      id: product.id, // fallback ID
      variantName: 'Standard Pack',
      sku: product.sku,
      mrp: product.mrp,
      salePrice: product.salePrice,
    };
    addItem(product, standardVariant, 1);
  };

  return (
    <div className="group relative bg-white border border-border rounded-xl p-3 flex flex-col justify-between hover:shadow-xl hover:border-primary/20 transition-all duration-300">
      
      {/* Wishlist toggle */}
      <button
        onClick={(e) => {
          e.preventDefault();
          setIsWishlisted(!isWishlisted);
        }}
        className={`absolute top-4 right-4 z-10 p-1.5 rounded-full border border-border bg-white shadow-sm transition hover:scale-110 ${isWishlisted ? 'text-error border-error/20 bg-error/5' : 'text-text-muted hover:text-primary'}`}
      >
        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
      </button>

      {/* Image Gallery */}
      <Link to={`/product/${product.slug}`} className="block relative aspect-square w-full rounded-lg overflow-hidden bg-bg mb-3">
        {discount > 0 && (
          <span className="absolute top-2 left-2 z-10 bg-accent text-white text-[10px] font-bold py-0.5 px-2 rounded-full uppercase">
            Save {discount}%
          </span>
        )}
        <img
          src={`http://localhost:5000${imagesList[0]}`}
          alt={product.name}
          onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=400" }}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
        />
        {imagesList.length > 1 && (
          <img
            src={`http://localhost:5000${imagesList[1]}`}
            alt={product.name}
            onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1607619056574-7b8d304b3b8c?auto=format&fit=crop&q=80&w=400" }}
            className="absolute inset-0 w-full h-full object-cover transition-all duration-500 opacity-0 group-hover:opacity-100"
          />
        )}
      </Link>

      {/* Product Content Details */}
      <div className="flex-1 flex flex-col">
        {/* Benefit tags */}
        <div className="flex flex-wrap gap-1 mb-1.5">
          {tags.slice(0, 2).map((t, idx) => (
            <span key={idx} className="bg-primary-light text-primary text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
              {t}
            </span>
          ))}
          {product.isClassical && (
            <span className="bg-secondary/10 text-secondary text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
              Classical
            </span>
          )}
        </div>

        {/* Title */}
        <Link to={`/product/${product.slug}`} className="font-serif font-bold text-base text-text-primary hover:text-primary transition line-clamp-2 min-h-[3rem]">
          {product.name}
        </Link>

        {/* Ratings indicator */}
        <div className="flex items-center gap-1 mt-1 mb-2">
          <div className="flex text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < Math.floor(product.avgRating || 4.5) ? 'fill-current' : 'text-gray-300'}`} />
            ))}
          </div>
          <span className="text-[10px] text-text-muted font-medium">({product.reviewCount || 12} reviews)</span>
        </div>
      </div>

      {/* Pricing and Action row */}
      <div className="border-t border-border mt-3 pt-3 flex items-center justify-between">
        <div>
          <span className="text-sm text-text-muted line-through font-semibold mr-1.5">₹{product.mrp}</span>
          <span className="text-base font-bold text-text-primary">₹{product.salePrice}</span>
        </div>
        <button
          onClick={handleQuickAdd}
          className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark shadow-sm hover:shadow transition flex items-center justify-center"
          title="Quick Add to Cart"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
