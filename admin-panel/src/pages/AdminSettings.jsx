import React, { useEffect, useState } from 'react';
import { Shield, Key, Lock, CheckCircle2, AlertCircle, RefreshCw, UserPlus, Users, Trash2, UserCheck } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../features/authStore';

export default function AdminSettings() {
  const { admin } = useAuthStore();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Admin list state
  const [adminUsers, setAdminUsers] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [adminForm, setAdminForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'SUPER_ADMIN'
  });

  const loadAdminUsers = async () => {
    setLoadingAdmins(true);
    try {
      const res = await api.get('/admin/users');
      if (res.data.success) {
        setAdminUsers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin users', err);
    } finally {
      setLoadingAdmins(false);
    }
  };

  useEffect(() => {
    loadAdminUsers();
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: 'error', text: 'All password fields are required.' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.put('/admin/change-password', {
        currentPassword,
        newPassword
      });

      if (res.data.success) {
        setMessage({ type: 'success', text: 'Password changed successfully! Keep your credentials secure.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to change password. Please check your current password.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/users', adminForm);
      if (res.data.success) {
        alert('New admin user created successfully!');
        setShowAddAdminModal(false);
        setAdminForm({ username: '', email: '', password: '', role: 'SUPER_ADMIN' });
        loadAdminUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create admin user.');
    }
  };

  const handleDeleteAdmin = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete admin user "${name}"?`)) return;
    try {
      const res = await api.delete(`/admin/users/${id}`);
      if (res.data.success) {
        alert('Admin user deleted successfully.');
        loadAdminUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete admin user.');
    }
  };

  return (
    <div className="flex flex-col gap-8 text-left max-w-5xl">
      
      {/* Page Title Header */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Shield className="w-6 h-6 text-emerald-600" /> Admin Security & Account Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1">Manage system password, security access credentials, and staff administrator team.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-bold text-2xl mb-4 border-2 border-emerald-300">
            {admin?.username ? admin.username.charAt(0).toUpperCase() : 'A'}
          </div>
          <h2 className="font-bold text-slate-900 text-lg">{admin?.username || 'Super Admin'}</h2>
          <p className="text-xs text-slate-500 font-medium">{admin?.email || 'admin@ayurvade.com'}</p>
          
          <div className="mt-4 px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold uppercase rounded-full tracking-wider border border-emerald-200">
            {admin?.role || 'SUPER_ADMIN'}
          </div>

          <div className="w-full border-t border-slate-100 mt-6 pt-4 text-xs text-slate-500 space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-slate-400">Access Level:</span>
              <span className="font-semibold text-slate-700">Full System Root</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Database Connection:</span>
              <span className="font-semibold text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> Active MySQL
              </span>
            </div>
          </div>
        </div>

        {/* Change Password Form */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="font-bold text-slate-900 text-base mb-1 flex items-center gap-2">
            <Key className="w-5 h-5 text-emerald-600" /> Change Admin Password
          </h3>
          <p className="text-xs text-slate-500 mb-6">Update your account password regularly to prevent unauthorized access to the admin dashboard.</p>

          {message.text && (
            <div className={`p-4 rounded-lg text-xs font-medium mb-5 flex items-center gap-2 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white transition outline-none"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white transition outline-none"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:bg-white transition outline-none"
                  required
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-lg transition flex items-center justify-center gap-2 shadow"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Updating Security Credentials...
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4" /> Save New Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Admin Staff Team Management Section */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" /> Admin Users & Staff Team
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Manage operator accounts, assign staff roles, and add new administrative users.</p>
          </div>

          <button
            onClick={() => setShowAddAdminModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-4 rounded-lg transition flex items-center gap-1.5 shadow"
          >
            <UserPlus className="w-4 h-4" /> Add New Admin User
          </button>
        </div>

        {loadingAdmins ? (
          <div className="text-center py-6 text-slate-400 text-xs font-semibold">Loading Admin Users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3">Username</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Created Date</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {adminUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="p-3 font-bold text-slate-900 flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-emerald-600" /> {u.username}
                    </td>
                    <td className="p-3 text-slate-600 font-medium">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border uppercase ${
                        u.role === 'SUPER_ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        u.role === 'INVENTORY_MANAGER' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                        u.role === 'CONTENT_EDITOR' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400 text-[11px]">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-3 text-center">
                      {u.id !== admin?.id ? (
                        <button
                          onClick={() => handleDeleteAdmin(u.id, u.username)}
                          className="text-slate-400 hover:text-red-600 transition"
                          title="Delete Admin Account"
                        >
                          <Trash2 className="w-4 h-4 inline" />
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">Current User</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add New Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 text-left">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-600" /> Create New Admin User
            </h3>
            
            <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Username</label>
                <input
                  type="text"
                  value={adminForm.username}
                  onChange={(e) => setAdminForm({ ...adminForm, username: e.target.value })}
                  placeholder="e.g. rahul_manager"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={adminForm.email}
                  onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                  placeholder="e.g. rahul@ayurvade.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Password</label>
                <input
                  type="password"
                  value={adminForm.password}
                  onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                  placeholder="Initial admin password"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Role / Permissions</label>
                <select
                  value={adminForm.role}
                  onChange={(e) => setAdminForm({ ...adminForm, role: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="SUPER_ADMIN">Super Admin (Full Root Access)</option>
                  <option value="INVENTORY_MANAGER">Inventory Manager (Products & Stock)</option>
                  <option value="CONTENT_EDITOR">Content Editor (Blogs & Reviews)</option>
                  <option value="ORDER_MANAGER">Order Manager (Sales & Dispatch)</option>
                  <option value="SUPPORT_AGENT">Support Agent (Read-only View)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition"
                >
                  Create Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
