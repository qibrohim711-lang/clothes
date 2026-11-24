import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Sparkles, Shield, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('user@stylestore.uz');
  const [password, setPassword] = useState('User123!');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/catalog';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      showToast({
        type: 'error',
        title: 'Input Missing',
        message: 'Please provide both your email/phone and password.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await login(identifier, password);
      showToast({
        type: 'success',
        title: 'Welcome Back',
        message: 'You have successfully signed in to STYLESTORE.',
      });
      navigate(from, { replace: true });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Invalid credentials. Please verify your details.';
      showToast({
        type: 'error',
        title: 'Authentication Failed',
        message: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setIdentifier('admin@stylestore.uz');
      setPassword('Admin123!');
      showToast({
        type: 'info',
        title: 'Super Admin Credentials Loaded',
        message: 'admin@stylestore.uz / Admin123!',
      });
    } else {
      setIdentifier('user@stylestore.uz');
      setPassword('User123!');
      showToast({
        type: 'info',
        title: 'Customer Credentials Loaded',
        message: 'user@stylestore.uz / User123!',
      });
    }
  };

  return (
    <div className="bg-[#F8F8F8] py-12 sm:py-20 min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 border border-[#E5E5E5] shadow-xl relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-serif text-2xl tracking-[0.25em] font-bold text-[#111111] mb-1">
            STYLESTORE
          </Link>
          <div className="text-[8px] tracking-[0.3em] text-[#C5A46D] uppercase font-bold mb-4">
            CLIENT PORTAL
          </div>
          <h2 className="font-serif text-xl font-bold text-[#111111]">Sign In to Your Account</h2>
          <p className="text-xs text-[#767676] mt-1 font-light">
            Manage your bespoke fittings, in-store reservations, and curated orders.
          </p>
        </div>

        {/* Quick Demo Sign-Ins */}
        <div className="mb-6 space-y-2">
          <button
            type="button"
            onClick={() => handleQuickDemo('customer')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-[#F8F8F8] hover:bg-[#E5E5E5] border border-[#E5E5E5] text-xs font-semibold text-[#111111] transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
            <span>Load Demo Customer (Aziz)</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemo('admin')}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-[#111111] hover:bg-black text-white text-xs font-semibold transition-colors"
          >
            <Shield className="w-3.5 h-3.5 text-[#C5A46D]" />
            <span>Load Super Admin (admin@stylestore.uz)</span>
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-[#111111] block mb-1">Email or Phone</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="user@stylestore.uz or +998904445566"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="font-semibold text-[#111111]">Password</label>
              <span className="text-[#C5A46D] text-[11px]">User123! / Admin123!</span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767676] hover:text-[#111111]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-[#111111] hover:bg-black text-white font-semibold uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#C5A46D]" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#E5E5E5] text-center text-xs text-[#767676]">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-semibold text-[#111111] hover:text-[#C5A46D] transition-colors">
            Create Membership
          </Link>
        </div>
      </div>
    </div>
  );
};
