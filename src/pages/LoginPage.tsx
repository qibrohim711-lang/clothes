import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const configuredGoogleClientId = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_GOOGLE_CLIENT_ID?.trim();
const googleClientId = configuredGoogleClientId && !configuredGoogleClientId.toLowerCase().includes('your-client-id') ? configuredGoogleClientId : '';
const fieldClass = 'w-full px-3 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs';
const labelClass = 'text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold block mb-1.5';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [resendAfter, setResendAfter] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [loginMethod, setLoginMethod] = useState<'password' | 'google'>('password');
  const [googleCredential, setGoogleCredential] = useState('');
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const { acceptAuthResponse } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/catalog';

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
      setResendAfter((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  const beginOtpStep = (email: string, method: 'password' | 'google') => {
    setIdentifier(email);
    setLoginMethod(method);
    setOtp(['', '', '', '', '', '']);
    setOtpError('');
    setSecondsLeft(300);
    setResendAfter(60);
    setStep('otp');
    window.setTimeout(() => refs.current[0]?.focus(), 100);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await authAPI.login(identifier, password);
      beginOtpStep(result.email, 'password');
      showToast({ type: 'success', title: 'Check Your Email', message: 'A sign-in code was sent to your email.' });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Could not start sign-in. Check your email and password.';
      showToast({ type: 'error', title: 'Authentication Failed', message });
    } finally { setIsSubmitting(false); }
  };

  const handleGoogle = async (credential?: string) => {
    if (!credential) return;
    setIsSubmitting(true);
    try {
      const result = await authAPI.googleLogin(credential);
      setGoogleCredential(credential);
      beginOtpStep(result.email, 'google');
      showToast({ type: 'success', title: 'Check Your Email', message: 'A sign-in code was sent to your email.' });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Google sign-in could not be verified.';
      showToast({ type: 'error', title: 'Authentication Failed', message });
    } finally { setIsSubmitting(false); }
  };

  const verifyCode = async (event: React.FormEvent) => {
    event.preventDefault();
    const code = otp.join('');
    if (!/^\d{6}$/.test(code)) { setOtpError('Enter all 6 digits to continue.'); return; }
    setIsSubmitting(true); setOtpError('');
    try {
      const response = await authAPI.verifyLoginOtp(identifier, code);
      acceptAuthResponse(response);
      const user = response.user;
      showToast({ type: 'success', title: 'Welcome Back', message: `Signed in as ${user.firstName}.` });
      navigate(user.role === 'warehouse_manager' ? '/admin/inventory' : user.role === 'super_admin' || user.role === 'branch_admin' ? '/admin' : redirect, { replace: true });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Incorrect verification code.';
      setOtpError(message); setOtp(['', '', '', '', '', '']); refs.current[0]?.focus();
    } finally { setIsSubmitting(false); }
  };

  const resendCode = async () => {
    if (resendAfter > 0 || isSubmitting) return;
    setIsSubmitting(true); setOtpError('');
    try {
      const result = loginMethod === 'google'
        ? await authAPI.googleLogin(googleCredential)
        : await authAPI.login(identifier, password);
      beginOtpStep(result.email, loginMethod);
      showToast({ type: 'success', title: 'New Code Sent', message: 'Check your email for the new sign-in code.' });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Could not resend the verification code.';
      showToast({ type: 'error', title: 'Code Not Sent', message });
    } finally { setIsSubmitting(false); }
  };

  const setDigit = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) { setOtp((old) => old.map((digit, i) => i === index ? '' : digit)); return; }
    const next = [...otp];
    for (let i = 0; i < digits.length && index + i < 6; i++) next[index + i] = digits[i];
    setOtp(next); setOtpError(''); refs.current[Math.min(index + digits.length, 5)]?.focus();
  };

  const countdown = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  const content = <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-12 sm:py-20 min-h-[82vh] flex items-center justify-center px-4 transition-colors duration-300">
    <div className="max-w-md w-full rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-10 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block text-xl tracking-[0.22em] font-bold uppercase mb-1">STYLESTORE®</Link>
        <div className="text-[10px] tracking-[0.22em] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase font-medium mb-4">CLIENT &amp; ENTERPRISE PORTAL</div>
        <h2 className="text-2xl font-bold uppercase tracking-[-0.02em]">{step === 'credentials' ? 'Sign In' : 'Verify Your Email'}</h2>
        <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-2 font-light">{step === 'credentials' ? 'Access your STYLESTORE account.' : `We sent a 6-digit sign-in code to ${identifier}.`}</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {step === 'credentials' ? <motion.form key="credentials" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} onSubmit={handleLogin} className="space-y-4 text-xs">
          <div><label className={labelClass}>Email</label><div className="relative"><Mail className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input type="email" required autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="you@example.com" className={`${fieldClass} pl-9`} /></div></div>
          <div><div className="flex justify-between items-center mb-1.5"><label className={labelClass}>Password</label></div><div className="relative"><Lock className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className={`${fieldClass} pl-9 pr-10`} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] dark:text-[#8E8E8E]">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
          <button type="submit" disabled={isSubmitting} className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] flex items-center justify-center gap-2 disabled:opacity-50">{isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" />Sending Code...</> : 'Continue & Send Code'}</button>
        </motion.form> : <motion.form key="otp" initial={{ opacity: 0, x: 10 }} animate={otpError ? { opacity: 1, x: [0, -5, 5, -4, 4, 0] } : { opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} onSubmit={verifyCode} className="text-center">
          <div className="flex justify-center gap-2 sm:gap-3 mb-4" onPaste={(event) => { const value = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (value) { event.preventDefault(); setOtp(value.padEnd(6, ' ').slice(0, 6).split('').map((digit) => digit.trim())); refs.current[Math.min(value.length, 5)]?.focus(); } }}>
            {otp.map((digit, index) => <input key={index} ref={(element) => { refs.current[index] = element; }} aria-label={`Verification digit ${index + 1}`} inputMode="numeric" autoComplete={index === 0 ? 'one-time-code' : 'off'} maxLength={6} value={digit} onChange={(event) => setDigit(index, event.target.value)} onKeyDown={(event) => { if (event.key === 'Backspace' && !otp[index] && index > 0) refs.current[index - 1]?.focus(); }} className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg font-semibold rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.15] dark:border-white/[0.18] focus:outline-none focus:border-black dark:focus:border-white" />)}
          </div>
          <p aria-live="polite" className="min-h-5 text-xs text-red-600 mb-3">{otpError}</p>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-5">Code expires in <span className="font-semibold text-current">{countdown}</span></p>
          <button type="submit" disabled={isSubmitting || otp.join('').length !== 6 || secondsLeft === 0} className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] flex items-center justify-center gap-2 disabled:opacity-50">{isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" />Verifying...</> : 'Verify & Sign In'}</button>
          <button type="button" disabled={resendAfter > 0 || isSubmitting} onClick={() => void resendCode()} className="mt-4 text-xs font-semibold underline disabled:opacity-40 disabled:no-underline">Resend sign-in code{resendAfter > 0 ? ` (${resendAfter}s)` : ''}</button>
          <button type="button" onClick={() => { setStep('credentials'); setOtp(['', '', '', '', '', '']); setOtpError(''); }} className="mt-3 flex items-center justify-center gap-1 mx-auto text-xs text-[#6E6E6E] dark:text-[#8E8E8E]"><ArrowLeft className="w-3.5 h-3.5" />Change email</button>
        </motion.form>}
      </AnimatePresence>
      {step === 'credentials' && googleClientId && <div className="mt-5 flex justify-center"><GoogleLogin onSuccess={(response) => void handleGoogle(response.credential)} onError={() => showToast({ type: 'error', title: 'Google Sign-In Failed', message: 'Please try again.' })} /></div>}
      <div className="mt-6 pt-6 border-t border-black/[0.1] dark:border-white/[0.12] text-center text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">Don't have an account yet? <Link to="/register" className="font-semibold text-[#0A0A0A] dark:text-white hover:underline">Create Membership</Link></div>
    </div>
  </div>;
  return googleClientId ? <GoogleOAuthProvider clientId={googleClientId}>{content}</GoogleOAuthProvider> : content;
};
