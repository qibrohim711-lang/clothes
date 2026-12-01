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
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-12 sm:py-20 min-h-[82vh] flex items-center justify-center px-4 transition-colors duration-300">
      <div className="max-w-md w-full rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-10 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block text-xl tracking-[0.22em] font-bold uppercase mb-1">
            STYLESTORE®
          </Link>
          <div className="text-[10px] tracking-[0.22em] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase font-medium mb-4">
            CLIENT &amp; ENTERPRISE PORTAL
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-[-0.02em]">Sign In</h2>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">
            Access bespoke orders or enter the STYLESTORE retail management dashboard.
          </p>
        </div>

        {/* Quick Demo Sign-Ins for All 4 RBAC Roles */}
        <div className="mb-6 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#6E6E6E] dark:text-[#8E8E8E] mb-2">
            Quick Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemo('customer')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] hover:border-current border border-black/[0.12] dark:border-white/[0.14] text-[11px] font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span>Customer</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('super_admin')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 text-[11px] font-bold transition-opacity"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>Super Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('branch_admin')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] hover:border-current border border-black/[0.12] dark:border-white/[0.14] text-[11px] font-semibold transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span>Branch Admin</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('warehouse_manager')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] hover:border-current border border-black/[0.12] dark:border-white/[0.14] text-[11px] font-semibold transition-colors"
            >
              <Warehouse className="w-3.5 h-3.5 shrink-0 opacity-75" />
              <span>Warehouse Mgr</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold block mb-1.5">
              Email or Phone
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6E6E6E] dark:text-[#8E8E8E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="user@stylestore.uz or +998904445566"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold">
                Password
              </label>
              <span className="text-[#6E6E6E] dark:text-[#8E8E8E] text-[10px]">
                User123! / Admin123! / Branch123!
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6E6E6E] dark:text-[#8E8E8E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-current"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] hover:opacity-85 transition-opacity flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-black/[0.1] dark:border-white/[0.12] text-center text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">
          Don't have an account yet?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#0A0A0A] dark:text-white hover:underline transition-colors"
          >
            Create Membership
          </Link>
        </div>
      </div>
    </div>
  );
};
