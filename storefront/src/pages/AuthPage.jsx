import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Mail, Phone, User, ShieldAlert, Sparkles, MessageSquare } from 'lucide-react';
import useAuthStore from '../features/authStore';

export default function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [useOtp, setUseOtp] = useState(false);
  const [otpStep, setOtpStep] = useState(1); // 1: Send phone, 2: Enter OTP

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [otpSuccessMsg, setOtpSuccessMsg] = useState(null);

  const { login, register, otpRequest, otpVerify } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    let result;

    if (isRegister) {
      result = await register(name, email, phone, password);
    } else {
      result = await login(email, password);
    }

    setLoading(false);
    if (result.success) {
      navigate(redirect);
    } else {
      setError(result.message);
    }
  };

  const handleOtpRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOtpSuccessMsg(null);

    const result = await otpRequest(phone);
    setLoading(false);
    if (result.success) {
      setOtpStep(2);
      if (result.otp) {
        setOtpSuccessMsg(`OTP sent (Development Mock: ${result.otp})`);
      } else {
        setOtpSuccessMsg('OTP sent successfully to your mobile.');
      }
    } else {
      setError(result.message);
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await otpVerify(phone, otp);
    setLoading(false);
    if (result.success) {
      navigate(redirect);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="pt-24 min-h-[80vh] flex items-center justify-center max-w-7xl mx-auto px-4">
      <div className="w-full max-w-md bg-white border border-border rounded-2xl overflow-hidden shadow-xl text-left">
        
        {/* Banner */}
        <div className="bg-[#E4F2EC] p-6 text-center border-b border-border flex flex-col items-center gap-1">
          <Sparkles className="w-8 h-8 text-primary" />
          <h2 className="font-serif font-bold text-2xl text-primary">Welcome to Ayurvade</h2>
          <p className="text-[10px] uppercase tracking-wider text-accent font-bold">Nature Wellness Apothecary</p>
        </div>

        <div className="p-6 sm:p-8">
          
          {/* Toggle buttons */}
          {!useOtp && (
            <div className="flex border-b border-border mb-6 text-xs font-semibold">
              <button
                onClick={() => { setIsRegister(false); setError(null); }}
                className={`flex-1 pb-3 text-center transition border-b-2 ${!isRegister ? 'border-primary text-primary font-bold' : 'border-transparent text-text-muted'}`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setIsRegister(true); setError(null); }}
                className={`flex-1 pb-3 text-center transition border-b-2 ${isRegister ? 'border-primary text-primary font-bold' : 'border-transparent text-text-muted'}`}
              >
                Register
              </button>
            </div>
          )}

          {error && (
            <div className="bg-error/5 text-error text-xs font-medium border border-error/20 p-3 rounded-lg mb-4 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form UI */}
          {useOtp ? (
            // OTP Login Flow
            otpStep === 1 ? (
              <form onSubmit={handleOtpRequest} className="flex flex-col gap-4">
                <h3 className="font-serif font-bold text-sm text-text-primary mb-1">Enter your mobile number</h3>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Mobile Phone</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-primary outline-none"
                    />
                    <Phone className="w-4 h-4 text-text-muted absolute left-3 top-3.5" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow mt-2">
                  {loading ? 'Sending code...' : 'Send Verification OTP'}
                </button>

                <button type="button" onClick={() => { setUseOtp(false); setError(null); }} className="text-xs text-primary font-bold hover:underline text-center mt-2">
                  Use email password instead
                </button>
              </form>
            ) : (
              <form onSubmit={handleOtpVerify} className="flex flex-col gap-4">
                <h3 className="font-serif font-bold text-sm text-text-primary mb-1">Verification Code Required</h3>
                {otpSuccessMsg && <p className="text-[11px] text-success font-medium bg-success/5 p-2 border border-success/15 rounded">{otpSuccessMsg}</p>}
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full border border-border rounded-lg py-2.5 text-center font-bold tracking-widest text-base focus:border-primary outline-none"
                  />
                </div>

                <button type="submit" disabled={loading} className="bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow mt-2">
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>

                <div className="flex justify-between items-center text-xs mt-2 font-medium">
                  <button type="button" onClick={() => setOtpStep(1)} className="text-text-muted hover:underline">Change phone</button>
                  <button type="button" onClick={handleOtpRequest} className="text-primary hover:underline">Resend code</button>
                </div>
              </form>
            )
          ) : (
            // Standard Email Password login/register
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              {isRegister && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="Rahul Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-primary outline-none"
                    />
                    <User className="w-4 h-4 text-text-muted absolute left-3 top-3.5" />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="rahul@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-primary outline-none"
                  />
                  <Mail className="w-4 h-4 text-text-muted absolute left-3 top-3.5" />
                </div>
              </div>

              {isRegister && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Mobile Phone</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-primary outline-none"
                    />
                    <Phone className="w-4 h-4 text-text-muted absolute left-3 top-3.5" />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-text-muted uppercase tracking-wider font-bold">Secure Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-border rounded-lg py-2.5 pl-10 pr-4 text-xs focus:border-primary outline-none"
                  />
                  <KeyRound className="w-4 h-4 text-text-muted absolute left-3 top-3.5" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="bg-primary text-white py-3 rounded-full font-bold text-xs hover:bg-primary-dark transition shadow mt-2">
                {loading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
              </button>

              {!isRegister && (
                <button type="button" onClick={() => { setUseOtp(true); setError(null); }} className="text-xs text-primary font-bold hover:underline text-center mt-2">
                  Sign in with OTP verification instead
                </button>
              )}

            </form>
          )}

        </div>
      </div>
    </div>
  );
}
