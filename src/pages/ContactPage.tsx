import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Send, Calendar, ChevronDown } from 'lucide-react';
import { branchesAPI } from '../services/api';
import { Branch } from '../types';
import { useToast } from '../context/ToastContext';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { MaskedReveal } from '../components/common/EkonMotion';

export const ContactPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialStoreId = searchParams.get('store');
  const { showToast } = useToast();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  useEffect(() => {
    let isMounted = true;
    branchesAPI
      .getAll()
      .then((data) => {
        if (isMounted && data && data.length > 0) {
          setBranches(data);
          const match = initialStoreId ? data.find((b) => b._id === initialStoreId) : null;
          const chosen = match || data[0];
          setSelectedBranch(chosen);
          setFormData((prev) => ({ ...prev, store: chosen._id }));
        }
      })
      .catch(() => {});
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
      a: 'When ordering online, select "In-Store Pickup". Your garment will be inspected, pressed, and held in an archival garment bag at your chosen boutique within 2 business hours.',
    },
    {
      q: 'Do you offer complimentary alterations and tailoring?',
      a: 'Yes. All tailored suits, overcoats, and trousers include complimentary hem alterations and sleeve adjustments by our in-house master tailors across all flagship salons.',
    },
    {
      q: 'What is your returns policy?',
      a: 'We offer 30-day complimentary returns both online via prepaid courier label and directly in-person at all physical boutiques.',
    },
    {
      q: 'Can I book a private styling consultation?',
      a: 'Yes, our styling salons offer one-on-one private appointments to curate your seasonal capsule wardrobe.',
    },
  ];

  const inputClass =
    'w-full bg-[#FAFAFA] dark:bg-[#050505] border border-black/[0.12] dark:border-white/[0.14] rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#0A0A0A] dark:focus:border-white';

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#050505] text-[#0A0A0A] dark:text-white py-6 sm:py-10 min-h-screen transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <Breadcrumbs items={[{ label: 'Boutiques & Contact' }]} />

        {/* Page Header */}
        <div className="mt-4 mb-10">
          <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
            Omni-Channel Concierge
          </span>
          <MaskedReveal immediate>
            <h1 className="text-3xl sm:text-5xl font-bold uppercase tracking-[-0.03em]">
              Flagship Boutiques &amp; Salons
            </h1>
          </MaskedReveal>
          <p className="text-xs sm:text-sm text-[#6E6E6E] dark:text-[#8E8E8E] mt-2 max-w-2xl font-light">
            Visit our physical fitting salons to experience noble textiles, enjoy complimentary tailoring, and collect your online orders.
          </p>
        </div>

        {/* Store Locator Grid */}
        <div id="stores" className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          <div className="lg:col-span-5 space-y-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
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
                  className={`p-5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#F2F2F0] dark:bg-[#111111] border-[#0A0A0A] dark:border-white shadow-md'
                      : 'bg-[#F2F2F0]/60 dark:bg-[#111111]/60 border-black/[0.1] dark:border-white/[0.12] hover:border-current'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6E6E] dark:text-[#8E8E8E]">
                      Flagship Boutique
                    </span>
                    <span className="text-[10px] text-[#6E6E6E] dark:text-[#8E8E8E] font-medium">
                      {branch.phone}
                    </span>
                  </div>
                  <h3 className="text-base font-bold mt-1">{branch.name}</h3>
                  <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">
                    {branch.address}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-6 sm:p-8 border border-black/[0.12] dark:border-white/[0.14] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#6E6E6E] dark:text-[#8E8E8E] text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Selected Boutique</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em] mb-4">
                {selectedBranch?.name || 'STYLESTORE Flagship'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-black/[0.1] dark:border-white/[0.12] text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block">
                    Address
                  </span>
                  <p className="font-medium leading-relaxed">
                    {selectedBranch?.address || 'Amir Temur Avenue 45, Tashkent'}
                  </p>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(selectedBranch?.address || 'Tashkent')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] font-semibold underline pt-1"
                  >
                    Open in Maps →
                  </a>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block">
                    Direct Concierge
                  </span>
                  <p className="font-medium">{selectedBranch?.phone || '+998 71 200 11 22'}</p>
                  <p className="text-[#6E6E6E] dark:text-[#8E8E8E]">concierge@stylestore.uz</p>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block">
                    Operating Hours
                  </span>
                  <p className="text-xs font-medium">
                    {selectedBranch?.workingHours || 'Mon - Sun: 10:00 - 22:00'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                onClick={() => {
                  const formElement = document.getElementById('concierge-form');
                  formElement?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 text-xs font-bold uppercase tracking-wider transition-opacity"
              >
                <Calendar className="w-4 h-4" />
                <span>Book In-Store Fitting</span>
              </button>
            </div>
          </div>
        </div>

        {/* Contact / Appointment Form */}
        <div
          id="concierge-form"
          className="rounded-2xl bg-[#F2F2F0] dark:bg-[#111111] p-8 sm:p-12 border border-black/[0.12] dark:border-white/[0.14] mb-16"
        >
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
                Client Service
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]">
                Connect with an Atelier Concierge
              </h2>
              <p className="text-xs text-[#6E6E6E] dark:text-[#8E8E8E] mt-1 font-light">
                Schedule a private salon fitting, inquire about bespoke tailoring, or track an order.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Katherine Laurent"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="katherine@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Inquiry Topic</label>
                  <select
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className={inputClass}
                  >
                    <option value="fitting">Private Fitting Salon Session</option>
                    <option value="tailoring">Master Tailoring &amp; Alteration</option>
                    <option value="pickup">In-Store Order Collection</option>
                    <option value="general">General Inquiries</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Preferred Boutique</label>
                  <select
                    value={formData.store}
                    onChange={(e) => setFormData({ ...formData, store: e.target.value })}
                    className={inputClass}
                  >
                    {branches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Message or Style Notes</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share details regarding your sizing, specific garment preferences, or event timing..."
                  className={inputClass}
                />
              </div>

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-[#0A0A0A] text-white dark:bg-white dark:text-[#050505] hover:opacity-85 text-xs font-bold tracking-wider uppercase transition-opacity"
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
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#6E6E6E] dark:text-[#8E8E8E] block mb-1">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[-0.02em]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl bg-[#F2F2F0] dark:bg-[#111111] border border-black/[0.1] dark:border-white/[0.12] overflow-hidden"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 text-sm font-semibold hover:opacity-75 transition-opacity"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6E6E6E] dark:text-[#8E8E8E] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 text-xs text-[#6E6E6E] dark:text-[#8E8E8E] leading-relaxed border-t border-black/[0.08] dark:border-white/[0.08] font-light">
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
