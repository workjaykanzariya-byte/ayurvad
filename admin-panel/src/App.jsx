import React from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { LayoutDashboard, FileText, FolderTree, ShoppingCart, Star, LogOut, Shield, Key, BookOpen, Users, Stethoscope } from 'lucide-react';
import useAuthStore from './features/authStore';

// Admin Pages
import Dashboard from './pages/Dashboard';
import ProductsManager from './pages/ProductsManager';
import CategoriesManager from './pages/CategoriesManager';
import OrdersManager from './pages/OrdersManager';
import CustomersManager from './pages/CustomersManager';
import ReviewsModeration from './pages/ReviewsModeration';
import BlogsManager from './pages/BlogsManager';
import DoctorsManager from './pages/DoctorsManager';
import AdminSettings from './pages/AdminSettings';
import Login from './pages/Login';

// Higher order component locking access to authenticated superadmin/staff
function ProtectedLayout({ children }) {
  const { isAuthenticated, admin, logout } = useAuthStore();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen">
      
      {/* Dark Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo Brand banner */}
          <div className="p-6 border-b border-slate-800 flex items-center gap-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg"><Shield className="w-5 h-5 text-white" /></div>
            <div>
              <p className="font-bold text-white tracking-tight">Ayurvade Ops</p>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">MySQL Control Hub</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex flex-col gap-1 text-xs font-semibold">
            <Link to="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <LayoutDashboard className="w-4 h-4 text-emerald-400" /> Operations Dashboard
            </Link>
            <Link to="/products" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <FileText className="w-4 h-4 text-emerald-400" /> Catalog & Products
            </Link>
            <Link to="/categories" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <FolderTree className="w-4 h-4 text-emerald-400" /> Category Manager
            </Link>
            <Link to="/blogs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <BookOpen className="w-4 h-4 text-emerald-400" /> Blog CMS & Articles
            </Link>
            <Link to="/doctors-cms" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <Stethoscope className="w-4 h-4 text-emerald-400" /> Doctors & Consultations
            </Link>
            <Link to="/customers" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <Users className="w-4 h-4 text-emerald-400" /> Registered Customers
            </Link>
            <Link to="/orders" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <ShoppingCart className="w-4 h-4 text-emerald-400" /> Sales Orders
            </Link>
            <Link to="/reviews" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <Star className="w-4 h-4 text-emerald-400" /> Review Moderation
            </Link>
            <Link to="/settings" className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 hover:text-white transition">
              <Key className="w-4 h-4 text-emerald-400" /> Password & Staff Security
            </Link>
          </nav>
        </div>

        {/* User Info footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-xs">
          <div className="truncate pr-2">
            <p className="font-bold text-white truncate">{admin?.username || 'Super Admin'}</p>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{admin?.role || 'SUPER_ADMIN'}</p>
          </div>
          
          <button onClick={handleLogout} className="text-slate-400 hover:text-red-400 transition" title="Sign Out">
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </aside>

      {/* Light Main Content Area */}
      <main className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
        {children}
      </main>

    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* Public login portal page */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Dashboard pages */}
        <Route path="/" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
        <Route path="/products" element={<ProtectedLayout><ProductsManager /></ProtectedLayout>} />
        <Route path="/categories" element={<ProtectedLayout><CategoriesManager /></ProtectedLayout>} />
        <Route path="/blogs" element={<ProtectedLayout><BlogsManager /></ProtectedLayout>} />
        <Route path="/doctors-cms" element={<ProtectedLayout><DoctorsManager /></ProtectedLayout>} />
        <Route path="/customers" element={<ProtectedLayout><CustomersManager /></ProtectedLayout>} />
        <Route path="/orders" element={<ProtectedLayout><OrdersManager /></ProtectedLayout>} />
        <Route path="/reviews" element={<ProtectedLayout><ReviewsModeration /></ProtectedLayout>} />
        <Route path="/settings" element={<ProtectedLayout><AdminSettings /></ProtectedLayout>} />
        
        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
