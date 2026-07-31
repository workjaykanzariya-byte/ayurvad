import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [formulations, setFormulations] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter local states
  const activeCondition = searchParams.get('condition') || '';
  const activeFormulation = searchParams.get('formulation') || '';
  const searchQuery = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || 'popularity';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success) {
          setConditions(res.data.data.conditions);
          setFormulations(res.data.data.formulations);
        }
      } catch (err) {
        console.error('Error loading filters:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // Construct query parameters
        const params = new URLSearchParams();
        if (activeCondition) params.append('condition', activeCondition);
        if (activeFormulation) params.append('formulation', activeFormulation);
        if (searchQuery) params.append('search', searchQuery);
        if (activeSort) params.append('sort', activeSort);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);

        const res = await api.get(`/products?${params.toString()}`);
        if (res.data.success) {
          setProducts(res.data.data);
          setTotalCount(res.data.meta?.total || res.data.data.length);
        }
      } catch (err) {
        console.error('Error loading products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const handleFilterChange = (key, value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }
    setSearchParams(nextParams);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="pt-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      
      {/* Top Banner / Headline */}
      <div className="border-b border-border pb-6 mb-8 text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-primary">Apothecary Shop Catalog</h1>
        <p className="text-sm text-text-muted mt-1.5 leading-relaxed">
          {searchQuery ? `Showing search results for "${searchQuery}"` : 'Browse our collection of benefit-first organic remedies and classical formulations.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 flex flex-col gap-6 bg-white border border-border p-5 rounded-xl h-fit">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif font-bold text-lg text-primary flex items-center gap-1.5"><SlidersHorizontal className="w-4 h-4" /> Filters</h3>
            {(activeCondition || activeFormulation || searchQuery || minPrice || maxPrice) && (
              <button onClick={handleClearAll} className="text-xs text-error font-semibold hover:underline">Clear All</button>
            )}
          </div>

          {/* Condition-based taxonomy */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary mb-3">By Goal / Condition</h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleFilterChange('condition', '')}
                className={`text-xs text-left p-2 rounded transition font-medium ${!activeCondition ? 'bg-primary-light text-primary font-bold' : 'hover:bg-bg text-text-muted'}`}
              >
                All Goals
              </button>
              {conditions.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleFilterChange('condition', c.slug)}
                  className={`text-xs text-left p-2 rounded transition font-medium flex items-center justify-between ${activeCondition === c.slug ? 'bg-primary-light text-primary font-bold' : 'hover:bg-bg text-text-muted'}`}
                >
                  <span>{c.name}</span>
                  <span className="text-[10px] bg-border px-1.5 py-0.5 rounded text-text-muted">{c._count?.products || 0}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Formulation-based taxonomy */}
          <div className="border-t border-border pt-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary mb-3">By Formulation</h4>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleFilterChange('formulation', '')}
                className={`text-xs text-left p-2 rounded transition font-medium ${!activeFormulation ? 'bg-primary-light text-primary font-bold' : 'hover:bg-bg text-text-muted'}`}
              >
                All Formulations
              </button>
              {formulations.map(f => (
                <button
                  key={f.id}
                  onClick={() => handleFilterChange('formulation', f.slug)}
                  className={`text-xs text-left p-2 rounded transition font-medium flex items-center justify-between ${activeFormulation === f.slug ? 'bg-primary-light text-primary font-bold' : 'hover:bg-bg text-text-muted'}`}
                >
                  <span>{f.name}</span>
                  <span className="text-[10px] bg-border px-1.5 py-0.5 rounded text-text-muted">{f._count?.formulationProducts || 0}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="border-t border-border pt-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-text-primary mb-3">Price range</h4>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-full border border-border rounded p-1.5 text-xs focus:border-primary outline-none"
              />
              <span className="text-text-muted text-xs">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full border border-border rounded p-1.5 text-xs focus:border-primary outline-none"
              />
            </div>
          </div>

        </div>

        {/* Product Grid and Sorting */}
        <div className="lg:col-span-3">
          
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-border p-4 rounded-xl mb-6">
            <span className="text-xs text-text-muted font-semibold">{totalCount} remedies matching filter selections</span>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-text-muted font-medium flex items-center gap-1"><ArrowUpDown className="w-3.5 h-3.5" /> Sort By:</span>
              <select
                value={activeSort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
                className="border border-border rounded p-1 font-semibold text-text-primary outline-none focus:border-primary"
              >
                <option value="popularity">Popularity / Count</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">User Ratings</option>
              </select>
            </div>
          </div>

          {/* Active filter chips */}
          {(activeCondition || activeFormulation || minPrice || maxPrice || searchQuery) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {searchQuery && (
                <span className="bg-primary-light text-primary text-xs font-medium py-1 px-3 rounded-full flex items-center gap-1">
                  Query: {searchQuery}
                  <button onClick={() => handleFilterChange('search', '')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {activeCondition && (
                <span className="bg-primary-light text-primary text-xs font-medium py-1 px-3 rounded-full flex items-center gap-1">
                  Goal: {activeCondition}
                  <button onClick={() => handleFilterChange('condition', '')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {activeFormulation && (
                <span className="bg-primary-light text-primary text-xs font-medium py-1 px-3 rounded-full flex items-center gap-1">
                  Formulation: {activeFormulation}
                  <button onClick={() => handleFilterChange('formulation', '')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="bg-primary-light text-primary text-xs font-medium py-1 px-3 rounded-full flex items-center gap-1">
                  Price: ₹{minPrice || 0} - ₹{maxPrice || '∞'}
                  <button onClick={() => { handleFilterChange('minPrice', ''); handleFilterChange('maxPrice', ''); }}><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>
          )}

          {/* Catalog grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="shimmer h-96 rounded-xl border border-border"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-border rounded-xl p-16 text-center text-text-muted flex flex-col items-center gap-2">
              <span className="text-5xl">🍃</span>
              <p className="font-bold text-lg text-text-primary">No remedies found</p>
              <p className="text-xs">Try clearing some filters or searching for another keyword.</p>
              <button onClick={handleClearAll} className="bg-primary text-white px-6 py-2.5 rounded-full font-bold text-xs hover:bg-primary-dark transition mt-4">Reset Shop</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
