import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Send,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import { branchesAPI } from '../services/api';
import { Branch } from '../types';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialStoreId = searchParams.get('store');
  const { showToast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  useEffect(() => {
    let isMounted = true;
    branchesAPI.getAll().then((data) => {
      if (isMounted && data && data.length > 0) {
        setBranches(data);
        const match = initialStoreId ? data.find((b) => b._id === initialStoreId) : null;
        const chosen = match || data[0];
        setSelectedBranch(chosen);
        setFormData((prev) => ({ ...prev, store: chosen._id }));
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [initialStoreId]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'fitting',
    store: '',
    date: '',
    message: '',
  });

  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      showToast({
        type: 'error',
        title: 'Form Incomplete',
        message: 'Please complete your name, email, and message.',
      });
      return;
    }

    showToast({
      type: 'success',
      title: 'Appointment Request Received',
      message: `Our concierge at ${selectedBranch?.name || 'STYLESTORE'} will contact you shortly to confirm your private salon session.`,
    });

    setFormData({
      name: '',
      email: '',
      phone: '',
      topic: 'fitting',
      store: selectedBranch?._id || '',
      date: '',
      message: '',
    });
  };

  const faqs = [
    {
      q: 'How does Complimentary In-Store Pickup work?',
      a: 'When ordering online, select "In-Store Pickup". Your garment will be inspected, pressed, and held in an archival garment bag at your chosen boutique within 3 business hours.',
    },
    {
      q: 'Do you offer complimentary alterations and tailoring?',
      a: 'Yes. All tailored suits, overcoats, and trousers include complimentary hem alterations and sleeve adjustments by our in-house master tailors across all 3 flagship salons.',
    },
    {
      q: 'What is your returns policy?',
      a: 'We offer 30-day complimentary returns both online via prepaid courier label and directly in-person at all physical boutiques.',
    },
    {
      q: 'Can I book a private styling consultation?',
      a: 'Yes, our styling salons in New York and Beverly Hills offer one-on-one appointments with champagne service to curate your seasonal capsule wardrobe.',
    },
  ];

  return (
    <div className="bg-[#F8F8F8] py-6 sm:py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'Boutiques & Contact' }]} />

        {/* Page Header */}
        <div className="mt-4 mb-10">
          <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
            Omni-Channel Concierge
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111] tracking-tight">
            Flagship Boutiques & Salons
          </h1>
          <p className="text-xs sm:text-sm text-[#767676] mt-1 max-w-2xl font-light">
            Visit our physical fitting salons to experience noble textiles, enjoy complimentary tailoring, and collect your online orders.
          </p>
        </div>

        {/* Store Locator Grid */}
        <div id="stores" className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          {/* Branch Directory (5 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#767676] block mb-1">
              Select a Boutique ({branches.length})
            </span>
            {branches.map((branch) => {
              const isSelected = selectedBranch?._id === branch._id;
              return (
                <div
                  key={branch._id}
                  onClick={() => {
                    setSelectedBranch(branch);
                    setFormData((prev) => ({ ...prev, store: branch._id }));
                  }}
                  className={`p-5 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#111111] shadow-md'
                      : 'bg-white border-[#E5E5E5] hover:border-[#111111]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-[#C5A46D] uppercase tracking-wider">
                      Flagship Boutique
                    </span>
                    <span className="text-[10px] text-[#767676] font-medium">{branch.phone}</span>
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#111111] mt-1">
                    {branch.name}
                  </h3>
                  <p className="text-xs text-[#767676] mt-1 font-light">{branch.address}</p>
                </div>
              );
            })}
          </div>

          {/* Selected Branch Detail Spotlight (7 Cols) */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 border border-[#E5E5E5] shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#C5A46D] text-[10px] font-bold uppercase tracking-widest mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Selected Boutique</span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mb-4">
                {selectedBranch?.name || 'STYLESTORE Flagship'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-[#E5E5E5] text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#767676] block">Address</span>
                  <p className="text-[#111111] font-medium leading-relaxed">
                    {selectedBranch?.address || 'Amir Temur Avenue 45, Tashkent'}
                  </p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(selectedBranch?.address || 'Tashkent')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] font-semibold text-[#C5A46D] hover:underline pt-1"
                  >
                    Open in Maps →
                  </a>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#767676] block">Direct Concierge</span>
                  <p className="text-[#111111] font-medium">{selectedBranch?.phone || '+998 71 200 11 22'}</p>
                  <p className="text-[#767676]">concierge@stylestore.uz</p>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-[#767676] block">Operating Hours</span>
                  <p className="text-xs text-[#111111] font-medium">{selectedBranch?.workingHours || 'Mon - Sun: 10:00 - 22:00'}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => {
                  const formElement = document.getElementById('concierge-form');
                  formElement?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
              >
                <Calendar className="w-4 h-4" />
                <span>Book In-Store Fitting</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contact / Appointment Form */}
        <div id="concierge-form" className="bg-white p-8 sm:p-12 border border-[#E5E5E5] shadow-xs mb-16">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
                Client Service
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
                Connect with an Atelier Concierge
              </h2>
              <p className="text-xs text-[#767676] mt-1 font-light">
                Schedule a private salon fitting, inquire about bespoke tailoring, or track an order.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Katherine Laurent"
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="katherine@example.com"
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Inquiry Topic</label>
                  <select
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  >
                    <option value="fitting">Private Fitting Salon Session</option>
                    <option value="tailoring">Master Tailoring & Alteration</option>
                    <option value="pickup">In-Store Order Collection</option>
                    <option value="general">General Inquiries</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Preferred Boutique</label>
                  <select
                    value={formData.store}
                    onChange={(e) => setFormData({ ...formData, store: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-[#111111] block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#111111] block mb-1">Message or Style Notes</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share details regarding your sizing, specific garment preferences, or event timing..."
                  className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2.5 text-xs focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#111111] hover:bg-[#222222] text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-md"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Customer Care FAQ Accordion */}
        <div className="max-w-3xl mx-auto py-8">
          <div className="text-center mb-8">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#C5A46D] block mb-1">
              FAQ
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white border border-[#E5E5E5] overflow-hidden shadow-2xs"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 font-serif text-sm font-semibold text-[#111111] hover:text-[#C5A46D] transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#767676] transition-transform ${
                        isOpen ? 'rotate-180 text-[#111111]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-1 text-xs text-[#333333] leading-relaxed border-t border-[#F8F8F8] font-light">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
