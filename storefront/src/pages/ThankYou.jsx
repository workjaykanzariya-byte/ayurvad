import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, ShieldCheck, Download, ShoppingCart, ArrowRight } from 'lucide-react';

export default function ThankYou() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');

  const handleDownloadInvoice = () => {
    if (orderId) {
      window.open(`http://localhost:5000/api/orders/${orderId}/invoice`, '_blank');
    }
  };

  return (
    <div className="pt-28 min-h-[85vh] flex items-center justify-center max-w-7xl mx-auto px-4">
      <div className="w-full max-w-lg bg-white border border-border rounded-2xl overflow-hidden shadow-2xl text-center p-8 flex flex-col items-center gap-5">
        
        <div className="bg-primary-light p-4 rounded-full border border-primary/10">
          <CheckCircle className="w-12 h-12 text-primary" />
        </div>

        <h1 className="font-serif font-black text-3xl text-primary leading-tight">Order Confirmed!</h1>
        
        <div className="flex flex-col gap-1.5 text-xs text-text-muted">
          <p>Thank you for shopping at Ayurvade. Your order has been registered.</p>
          <p className="font-mono text-sm font-bold text-text-primary mt-1 bg-bg border border-border py-1.5 px-4 rounded w-fit mx-auto">
            Order Reference: #{orderId || 'MOCK-9932'}
          </p>
        </div>

        <p className="text-xs text-text-muted max-w-sm leading-relaxed">
          We have sent a transactional email confirmation containing your invoice breakdown. 
          Our packing division will ship items shortly.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full border-t border-border pt-6 mt-2">
          <button
            onClick={handleDownloadInvoice}
            className="flex-1 bg-white border border-primary text-primary py-3 rounded-full font-bold text-xs hover:bg-primary-light transition flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Download className="w-4 h-4" /> Download Invoice
          </button>
          
          <Link
            to="/account"
            className="flex-1 bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-primary-dark transition flex items-center justify-center gap-1.5 shadow-md"
          >
            Track Order Status <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex items-center gap-2 bg-[#FBF9F4] p-3 rounded-lg border border-border text-[9px] text-text-muted font-medium w-full justify-center">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
          <span>Ayurvade HIPAA secure checkouts systems certification.</span>
        </div>

      </div>
    </div>
  );
}
