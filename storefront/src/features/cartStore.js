import { create } from 'zustand';
import api from '../services/api';

const useCartStore = create((set, get) => ({
  items: JSON.parse(localStorage.getItem('cart')) || [],
  couponCode: localStorage.getItem('couponCode') || '',
  totals: {
    subtotal: 0,
    tax: 0,
    shipping: 0,
    discount: 0,
    total: 0,
    appliedCoupon: null
  },
  loading: false,

  addItem: (product, variant, qty = 1) => {
    const { items } = get();
    const existingIndex = items.findIndex(item => item.variantId === variant.id);
    
    // Resolve primary image
    let image = '/uploads/placeholder.jpg';
    if (product.images) {
      try {
        const parsed = JSON.parse(product.images);
        if (parsed.length > 0) image = parsed[0];
      } catch (e) {
        if (Array.isArray(product.images) && product.images.length > 0) {
          image = product.images[0];
        }
      }
    }

    let updatedItems = [...items];

    if (existingIndex > -1) {
      updatedItems[existingIndex].quantity += qty;
    } else {
      updatedItems.push({
        variantId: variant.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        variantName: variant.variantName,
        image,
        price: variant.salePrice,
        mrp: variant.mrp,
        quantity: qty,
        taxClass: product.taxClass,
      });
    }

    localStorage.setItem('cart', JSON.stringify(updatedItems));
    set({ items: updatedItems });
    get().calculateCheckoutTotals();
  },

  removeItem: (variantId) => {
    const { items } = get();
    const updatedItems = items.filter(item => item.variantId !== variantId);
    
    localStorage.setItem('cart', JSON.stringify(updatedItems));
    set({ items: updatedItems });
    get().calculateCheckoutTotals();
  },

  updateQty: (variantId, qty) => {
    const { items } = get();
    const updatedItems = items.map(item => {
      if (item.variantId === variantId) {
        return { ...item, quantity: Math.max(1, qty) };
      }
      return item;
    });

    localStorage.setItem('cart', JSON.stringify(updatedItems));
    set({ items: updatedItems });
    get().calculateCheckoutTotals();
  },

  applyCoupon: async (code) => {
    set({ couponCode: code });
    localStorage.setItem('couponCode', code);
    await get().calculateCheckoutTotals();
  },

  removeCoupon: async () => {
    set({ couponCode: '' });
    localStorage.removeItem('couponCode');
    await get().calculateCheckoutTotals();
  },

  clearCart: () => {
    localStorage.removeItem('cart');
    localStorage.removeItem('couponCode');
    set({
      items: [],
      couponCode: '',
      totals: { subtotal: 0, tax: 0, shipping: 0, discount: 0, total: 0, appliedCoupon: null }
    });
  },

  calculateCheckoutTotals: async () => {
    const { items, couponCode } = get();
    if (items.length === 0) {
      set({
        totals: { subtotal: 0, tax: 0, shipping: 0, discount: 0, total: 0, appliedCoupon: null }
      });
      return;
    }

    set({ loading: true });
    try {
      const payload = {
        items: items.map(item => ({ variantId: item.variantId, quantity: item.quantity })),
        couponCode: couponCode || undefined
      };
      const res = await api.post('/checkout/calculate', payload);
      if (res.data.success) {
        set({ totals: res.data.data, loading: false });
      }
    } catch (error) {
      console.error('Error calculating checkout totals:', error.message);
      set({ loading: false });
    }
  }
}));

// Initialize totals on boot if items exist
useCartStore.getState().calculateCheckoutTotals();

export default useCartStore;
