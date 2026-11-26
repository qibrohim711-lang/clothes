import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, Sparkles, Shield, Building2, Warehouse, Loader2 } from 'lucide-react';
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
  const [searchParams] = useSearchParams();

  const redirectParam = searchParams.get('redirect');
  const fromState = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const customerTarget = redirectParam || fromState || '/catalog';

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
      const loggedInUser = await login(identifier, password);
      showToast({
        type: 'success',
        title: 'Welcome Back',
        message: `Signed in as ${loggedInUser.firstName} (${loggedInUser.role.replace('_', ' ')}).`,
      });

      if (loggedInUser.role === 'warehouse_manager') {
        navigate('/admin/inventory', { replace: true });
      } else if (loggedInUser.role === 'super_admin' || loggedInUser.role === 'branch_admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(customerTarget, { replace: true });
      }
    } catch (error: unknown) {
      const errObj = error as { response?: { data?: { message?: string } } };
      const errorMsg = errObj.response?.data?.message || 'Invalid credentials. Please verify your details.';
      showToast({
        type: 'error',
        title: 'Authentication Failed',
        message: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = (role: 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager') => {
    if (role === 'super_admin') {
      setIdentifier('admin@stylestore.uz');
      setPassword('Admin123!');
      showToast({
        type: 'info',
        title: 'Super Admin Credentials Loaded',
        message: 'admin@stylestore.uz / Admin123!',
      });
    } else if (role === 'branch_admin') {
      setIdentifier('branch@stylestore.uz');
      setPassword('Branch123!');
      showToast({
        type: 'info',
        title: 'Branch Admin Credentials Loaded',
        message: 'branch@stylestore.uz / Branch123!',
      });
    } else if (role === 'warehouse_manager') {
      setIdentifier('warehouse@stylestore.uz');
      setPassword('Warehouse123!');
      showToast({
        type: 'info',
        title: 'Warehouse Manager Credentials Loaded',
        message: 'warehouse@stylestore.uz / Warehouse123!',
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
            CLIENT & ENTERPRISE PORTAL
          </div>
          <h2 className="font-serif text-xl font-bold text-[#111111]">Sign In to Your Account</h2>
          <p className="text-xs text-[#767676] mt-1 font-light">
            Access bespoke orders or enter the STYLESTORE retail management dashboard.
          </p>
        </div>

        {/* Quick Demo Sign-Ins for All 4 RBAC Roles */}
        <div className="mb-6 space-y-2">
          <p className="text-[10px] uppercase tracking-widest font-bold text-[#767676] mb-1.5">
            Quick Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('customer')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 bg-[#F8F8F8] hover:bg-[#E5E5E5] border border-[#E5E5E5] text-[11px] font-semibold text-[#111111] transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('super_admin')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 bg-[#111111] hover:bg-black text-white text-[11px] font-semibold transition-colors"
            >
              <Shield className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
              <span>Super Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('branch_admin')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 bg-[#F8F8F8] hover:bg-[#E5E5E5] border border-[#E5E5E5] text-[11px] font-semibold text-[#111111] transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
              <span>Branch Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('warehouse_manager')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 bg-[#F8F8F8] hover:bg-[#E5E5E5] border border-[#E5E5E5] text-[11px] font-semibold text-[#111111] transition-colors"
            >
              <Warehouse className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
              <span>Warehouse Mgr</span>
            </button>
          </div>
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
              <span className="text-[#C5A46D] text-[10px]">User123! / Admin123! / Branch123!</span>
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
