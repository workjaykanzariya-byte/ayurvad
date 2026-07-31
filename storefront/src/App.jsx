import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import ComboDetail from './pages/ComboDetail';
import Checkout from './pages/Checkout';
import ThankYou from './pages/ThankYou';
import AuthPage from './pages/AuthPage';
import MyAccount from './pages/MyAccount';
import Doctors from './pages/Doctors';
import Blogs from './pages/Blogs';
import Disclaimer from './pages/Disclaimer';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-bg text-text-primary">
        
        {/* Sticky Header */}
        <Header />
        
        {/* Main Content Router */}
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/combo/:slug" element={<ComboDetail />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-confirmation" element={<ThankYou />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/account" element={<MyAccount />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/blog" element={<Blogs />} />
            <Route path="/blog/:slug" element={<Blogs />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            
            {/* Fallback redirect to Home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        
        {/* Footer */}
        <Footer />
        
      </div>
    </BrowserRouter>
  );
}
