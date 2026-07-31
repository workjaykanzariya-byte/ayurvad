import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, KeyRound, Mail, Shield } from 'lucide-react';
import useAuthStore from '../features/authStore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-left shadow-2xl flex flex-col gap-6">
        
        {/* Banner header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="bg-primary p-2.5 rounded-xl"><Shield className="w-6 h-6 text-white" /></div>
          <h2 className="font-bold text-xl text-white tracking-tight">Ayurvade Operations Login</h2>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Internal administrative console</p>
        </div>

        {error && (
          <div className="bg-red-500/10 text-red-400 text-xs font-semibold border border-red-500/20 p-3 rounded-lg flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                placeholder="operator@ayurvade.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white focus:border-primary outline-none"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Security Password</label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white focus:border-primary outline-none"
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-primary text-white py-3 rounded-lg font-bold text-xs hover:bg-primary-dark transition shadow mt-2"
          >
            {loading ? 'Authorizing access...' : 'Authenticate'}
          </button>
        </form>

        <p className="text-[9px] text-center text-slate-500">
          This system is restricted to authorized operators. All connections and actions are audit logged under network security policies.
        </p>

      </div>
    </div>
  );
}
