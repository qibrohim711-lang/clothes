import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Mail, Phone, User as UserIcon, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';

const fieldClass = 'w-full px-3 py-2.5 rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white text-xs';
const labelClass = 'text-[10px] uppercase tracking-[0.16em] text-[#6E6E6E] dark:text-[#8E8E8E] font-semibold block mb-1.5';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' });
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [otpError, setOtpError] = useState('');
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const { acceptAuthResponse } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/catalog';

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [step, secondsLeft]);

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await authAPI.sendRegistrationOtp({ ...formData, email: formData.email.trim().toLowerCase() });
      setFormData((current) => ({ ...current, email: current.email.trim().toLowerCase() }));
      setOtp(['', '', '', '', '', '']); setOtpError(''); setSecondsLeft(300); setStep('otp');
      window.setTimeout(() => refs.current[0]?.focus(), 100);
      showToast({ type: 'success', title: 'Check Your Email', message: 'Your verification code is on its way.' });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Could not send the verification code.';
      showToast({ type: 'error', title: 'Registration Error', message });
    } finally { setIsSubmitting(false); }
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join('');
    if (!/^\d{6}$/.test(code)) { setOtpError('Enter all 6 digits to continue.'); return; }
    setIsSubmitting(true); setOtpError('');
    try {
      const response = await authAPI.verifyRegistrationOtp(formData.email, code);
      acceptAuthResponse(response);
      showToast({ type: 'success', title: 'Membership Created', message: `Welcome to STYLESTORE, ${formData.firstName}!` });
      navigate(redirect, { replace: true });
    } catch (error: unknown) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'Noto\'gri kod kiritildi';
      setOtpError(message); setOtp(['', '', '', '', '', '']); refs.current[0]?.focus();
    } finally { setIsSubmitting(false); }
  };

  const updateDigit = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '');
    if (!digits) { setOtp((old) => old.map((d, i) => i === index ? '' : d)); return; }
    const next = [...otp];
    for (let i = 0; i < digits.length && index + i < 6; i++) next[index + i] = digits[i];
    setOtp(next); setOtpError(''); refs.current[Math.min(index + digits.length, 5)]?.focus();
  };

  const countdown = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  return <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-12 sm:py-20 min-h-[82vh] flex items-center justify-center px-4 transition-colors duration-300">
    <div className="max-w-md w-full rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-10 border border-black/[0.12] dark:border-white/[0.14] shadow-2xl">
      <div className="text-center mb-8">
        <Link to="/" className="inline-block text-xl tracking-[0.22em] font-bold uppercase mb-1">STYLESTORE®</Link>
        <div className="text-[10px] tracking-[0.22em] text-[#6E6E6E] dark:text-[#8E8E8E] uppercase font-medium mb-4">CLIENT MEMBERSHIP</div>
        <h2 className="text-2xl font-bold uppercase tracking-[-0.02em]">{step === 'details' ? 'Create Account' : 'Verify Your Email'}</h2>
        <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-2 font-light">{step === 'details' ? 'Join STYLESTORE and enjoy a personal shopping experience.' : `Biz ${formData.email} manziliga 6 xonali tasdiqlash kodini yubordik`}</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {step === 'details' ? <motion.form key="details" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} onSubmit={sendCode} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3"><div><label className={labelClass}>First Name</label><div className="relative"><UserIcon className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input className={`${fieldClass} pl-9`} required minLength={2} value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} autoComplete="given-name" /></div></div><div><label className={labelClass}>Last Name</label><input className={fieldClass} required minLength={2} value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} autoComplete="family-name" /></div></div>
          <div><label className={labelClass}>Gmail Address</label><div className="relative"><Mail className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input className={`${fieldClass} pl-9`} type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="you@gmail.com" autoComplete="email" /></div></div>
          <div><label className={labelClass}>Phone Number</label><div className="relative"><Phone className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input className={`${fieldClass} pl-9`} type="tel" required minLength={7} value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+998901234567" autoComplete="tel" /></div></div>
          <div><label className={labelClass}>Password (minimum 6 characters)</label><div className="relative"><Lock className="w-4 h-4 text-[#6E6E6E] absolute left-3 top-1/2 -translate-y-1/2" /><input className={`${fieldClass} pl-9 pr-10`} type={showPassword ? 'text' : 'password'} required minLength={6} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} autoComplete="new-password" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E]">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div>
          <button type="submit" disabled={isSubmitting} className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] flex items-center justify-center gap-2 mt-2 disabled:opacity-50">{isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" />Sending Code...</> : 'Continue & Send Code'}</button>
        </motion.form> : <motion.form key="otp" initial={{ opacity: 0, x: 12 }} animate={otpError ? { opacity: 1, x: [0, -5, 5, -4, 4, 0] } : { opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} onSubmit={verifyCode} className="text-center">
          <div className="flex justify-center gap-2 sm:gap-3 mb-4" onPaste={(e) => { const value = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (value) { e.preventDefault(); setOtp(value.padEnd(6, ' ').slice(0, 6).split('').map((d) => d.trim())); refs.current[Math.min(value.length, 5)]?.focus(); } }}>
            {otp.map((digit, i) => <input key={i} ref={(el) => { refs.current[i] = el; }} aria-label={`Verification digit ${i + 1}`} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} value={digit} onChange={(e) => updateDigit(i, e.target.value)} onKeyDown={(e) => { if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus(); }} className="w-11 h-12 sm:w-12 sm:h-14 text-center text-lg font-semibold rounded-lg bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.15] dark:border-white/[0.18] focus:outline-none focus:border-black dark:focus:border-white" />)}
          </div>
          <p aria-live="polite" className="min-h-5 text-xs text-red-600 mb-3">{otpError}</p>
          <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mb-5">Code expires in <span className="font-semibold text-current">{countdown}</span></p>
          <button type="submit" disabled={isSubmitting || otp.join('').length !== 6} className="w-full py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] font-bold uppercase tracking-[0.18em] text-[11px] flex items-center justify-center gap-2 disabled:opacity-50">{isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" />Verifying...</> : 'Verify & Complete Registration'}</button>
          <button type="button" disabled={secondsLeft > 0 || isSubmitting} onClick={() => void sendCode({ preventDefault: () => {} } as React.FormEvent)} className="mt-4 text-xs font-semibold underline disabled:opacity-40 disabled:no-underline">Kodni qayta yuborish{secondsLeft > 0 ? ` (${countdown})` : ''}</button>
          <button type="button" onClick={() => { setStep('details'); setOtp(['', '', '', '', '', '']); setOtpError(''); }} className="mt-3 flex items-center justify-center gap-1 mx-auto text-xs text-[#6E6E6E] dark:text-[#8E8E8E]"><ArrowLeft className="w-3.5 h-3.5" />Emailni o'zgartirish</button>
        </motion.form>}
      </AnimatePresence>
      <div className="mt-6 pt-6 border-t border-black/[0.1] dark:border-white/[0.12] text-center text-xs text-[#6E6E6E] dark:text-[#8E8E8E]">Already a member? <Link to="/login" className="font-semibold text-[#0A0A0A] dark:text-white hover:underline">Sign In Here</Link></div>
    </div>
  </div>;
};
