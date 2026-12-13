import React, { useState } from 'react';
import { MainLayout } from '../layouts/MainLayout';
import { useToast } from '../context/ToastContext';

export const AboutPage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">About TICKETVERSE</h1>
      <p className="text-[#9295A1] leading-relaxed">
        TICKETVERSE is a modern event ticketing platform built for live music, conferences, sports, and theatre.
        Every booking generates a verifiable digital pass with real-time seat inventory and instant confirmation.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        {[
          { label: 'Instant Passes', value: '100% Digital' },
          { label: 'Seat Accuracy', value: 'Real-Time Sync' },
          { label: 'Security', value: 'JWT + Verified IDs' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-white/10 bg-[#15171D] p-5">
            <p className="text-xs uppercase tracking-wider text-[#9295A1]">{stat.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-[#B5F36D]">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  </MainLayout>
);

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    showToast('Thanks for reaching out! Our support team will respond shortly.', 'success');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Contact Us</h1>
        <p className="mt-2 text-sm text-[#9295A1]">
          Questions about an event, booking, or organizer partnership? Send us a message.
        </p>
        <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-[#15171D] p-6">
          <div>
            <label className="block text-xs font-medium text-[#9295A1] mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#11131A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9295A1] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#11131A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9295A1] mb-1.5">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#11131A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#B5F36D] px-6 py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
          >
            Send Message
          </button>
        </form>
      </div>
    </MainLayout>
  );
};

export const HelpPage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Help & Support</h1>
      <div className="space-y-4">
        {[
          {
            q: 'Where do I find my digital ticket?',
            a: 'Go to My Tickets in the top navigation bar. Click View Digital Ticket on any confirmed booking to print or download your pass.',
          },
          {
            q: 'Can I cancel a booking?',
            a: 'Yes, eligible confirmed bookings can be cancelled from My Tickets before the event starts, returning seats to availability.',
          },
          {
            q: 'How is my ticket verified at the venue?',
            a: 'Each digital ticket includes a unique Booking ID, barcode, and verification QR code tied to your account.',
          },
        ].map((faq) => (
          <div key={faq.q} className="rounded-2xl border border-white/10 bg-[#15171D] p-5">
            <h3 className="font-display text-base font-semibold text-[#F5F5F5]">{faq.q}</h3>
            <p className="mt-1.5 text-sm text-[#9295A1]">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  </MainLayout>
);

export const TermsPage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Terms & Conditions</h1>
      <p className="text-sm text-[#9295A1] leading-relaxed">
        By using TICKETVERSE, you agree to provide accurate account information, respect venue entry rules, and refrain from unauthorized ticket resale or automated scraping.
      </p>
    </div>
  </MainLayout>
);

export const PrivacyPage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Privacy Policy</h1>
      <p className="text-sm text-[#9295A1] leading-relaxed">
        TICKETVERSE stores only the account and booking data required to issue and verify your event passes. Passwords are hashed and never stored in plain text.
      </p>
    </div>
  </MainLayout>
);

export const RefundPolicyPage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Cancellation & Refund Policy</h1>
      <p className="text-sm text-[#9295A1] leading-relaxed">
        Eligible confirmed bookings can be cancelled from My Tickets before the event start time, restoring seats to event availability. Business-specific refund timelines and payment gateway settlement terms are subject to organizer and business approval.
      </p>
    </div>
  </MainLayout>
);

export const MaintenancePage: React.FC = () => (
  <MainLayout>
    <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-4">
      <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Scheduled Maintenance</h1>
      <p className="text-sm text-[#9295A1]">
        TICKETVERSE is currently performing system updates. Please check back shortly.
      </p>
    </div>
  </MainLayout>
);
