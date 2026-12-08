import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const configuredGoogleClientId = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID?.trim();
const googleClientId = configuredGoogleClientId && !configuredGoogleClientId.toLowerCase().includes('your-client-id') ? configuredGoogleClientId : '';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, acceptAuthResponse } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/catalog';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const user = await login(identifier, password);
      showToast({ type: 'success', title: 'Welcome Back', message: `Signed in as ${user.firstName}.` });
      navigate(user.role === 'warehouse_manager' ? '/admin/inventory' : user.role === 'super_admin' || user.role === 'branch_admin' ? '/admin' : redirect, { replace: true });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Invalid email or password.';
      showToast({ type: 'error', title: 'Authentication Failed', message });
    } finally { setIsSubmitting(false); }
  };

  const handleGoogle = async (credential?: string) => {
    if (!credential) return;
    setIsSubmitting(true);
    try {
      const data = await authAPI.googleLogin(credential);
      acceptAuthResponse(data);
      navigate(redirect, { replace: true });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Google sign-in could not be verified.';
      showToast({ type: 'error', title: 'Authentication Failed', message });
    } finally { setIsSubmitting(false); }
  };

  const form = (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-12 sm:py-20 min-h-[82vh] flex items-center justify-center px-4 transition-colors duration-300">
      <div className="max-w-md w-full rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-10 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block text-xl tracking-[0.22em] font-bold uppercase mb-1">STYLESTORE®</Link>
          <div className="text-[10px] tracking-[0.22em] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase font-medium mb-4">CLIENT &amp; ENTERPRISE PORTAL</div>
          <h2 className="text-2xl font-bold uppercase tracking-[-0.02em]">Sign In</h2>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">Access your STYLESTORE account.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div><label className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold block mb-1.5">Email</label>
            <div className="relative"><Mail className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input type="email" required autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="you@example.com" className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs" /></div>
          </div>
          <div><div className="flex justify-between items-center mb-1.5"><label className="text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold">Password</label></div>
            <div className="relative"><Lock className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] dark:text-[#8E8E8E] hover:text-current">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] hover:opacity-85 transition-opacity flex items-center justify-center gap-2 mt-4 disabled:opacity-50">{isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Authenticating...</span></> : <span>Sign In</span>}</button>
        </form>
        {googleClientId && <div className="mt-5 flex justify-center"><GoogleLogin onSuccess={(response) => void handleGoogle(response.credential)} onError={() => showToast({ type: 'error', title: 'Google Sign-In Failed', message: 'Please try again.' })} /></div>}
        <div className="mt-6 pt-6 border-t border-black/[0.1] dark:border-white/[0.12] text-center text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">Don't have an account yet? <Link to="/register" className="font-semibold text-[#0A0A0A] dark:text-white hover:underline transition-colors">Create Membership</Link></div>
      </div>
    </div>
  );
  return googleClientId ? <GoogleOAuthProvider clientId={googleClientId}>{form}</GoogleOAuthProvider> : form;
};
