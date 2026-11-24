import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User as UserIcon, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.password) {
      showToast({
        type: 'error',
        title: 'Form Incomplete',
        message: 'Please complete all required fields.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      showToast({
        type: 'success',
        title: 'Membership Created',
        message: `Welcome to STYLESTORE, ${formData.firstName}!`,
      });
      navigate('/catalog');
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      showToast({
        type: 'error',
        title: 'Registration Error',
        message: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F8F8] py-12 sm:py-20 min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-8 sm:p-10 border border-[#E5E5E5] shadow-xl">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block font-serif text-2xl tracking-[0.25em] font-bold text-[#111111] mb-1">
            STYLESTORE
          </Link>
          <div className="text-[8px] tracking-[0.3em] text-[#C5A46D] uppercase font-bold mb-4">
            CLIENT MEMBERSHIP
          </div>
          <h2 className="font-serif text-xl font-bold text-[#111111]">Create an Atelier Account</h2>
          <p className="text-xs text-[#767676] mt-1 font-light">
            Unlock complimentary alterations, priority collection access, and synchronized fitting history.
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#111111] block mb-1">First Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="Aziz"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold text-[#111111] block mb-1">Last Name</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Rahimov"
                className="w-full px-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#111111] block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="aziz@example.com"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#111111] block mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+998901234567"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-[#111111] block mb-1">Password (min 6 characters)</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#767676] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 bg-[#F8F8F8] border border-[#E5E5E5] focus:outline-none focus:border-[#111111] text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-[#111111] hover:bg-black text-white font-semibold uppercase tracking-widest text-xs transition-colors flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#C5A46D]" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#E5E5E5] text-center text-xs text-[#767676]">
          Already an Atelier member?{' '}
          <Link to="/login" className="font-semibold text-[#111111] hover:text-[#C5A46D] transition-colors">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
