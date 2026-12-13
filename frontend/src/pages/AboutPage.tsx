import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  GraduationCap,
  HeartHandshake,
  Laugh,
  Layers,
  Mic2,
  Music,
  QrCode,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Wrench,
} from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { Barcode } from '../components/Barcode';
import { QRCode } from '../components/QRCode';

const OFFERINGS = [
  { title: 'Music and Concerts', desc: 'Arena tours, live bands, and electronic nights.', icon: <Music className="h-5 w-5 text-[#A78BFA]" /> },
  { title: 'Comedy Shows', desc: 'Stand-up specials, open mics, and theatre laughs.', icon: <Laugh className="h-5 w-5 text-[#B5F36D]" /> },
  { title: 'Sports Events', desc: 'Championships, stadium matches, and live tournaments.', icon: <Trophy className="h-5 w-5 text-[#55D6BE]" /> },
  { title: 'College Festivals', desc: 'Campus fests, cultural nights, and competitions.', icon: <GraduationCap className="h-5 w-5 text-amber-300" /> },
  { title: 'Technology Events', desc: 'Developer conferences, AI summits, and hackathons.', icon: <Cpu className="h-5 w-5 text-[#55D6BE]" /> },
  { title: 'Workshops and Meetups', desc: 'Hands-on sessions, creative labs, and networking.', icon: <Wrench className="h-5 w-5 text-[#A78BFA]" /> },
];

const WHY_ITEMS = [
  { title: 'Easy Event Discovery', desc: 'Search by name, venue, date, price, or category in seconds.', icon: <Compass className="h-5 w-5 text-[#B5F36D]" /> },
  { title: 'Simple Ticket Booking', desc: 'Select your quantity, review your order, and confirm without friction.', icon: <Ticket className="h-5 w-5 text-[#A78BFA]" /> },
  { title: 'Digital QR Tickets', desc: 'Every confirmed booking generates a downloadable digital pass.', icon: <QrCode className="h-5 w-5 text-[#55D6BE]" /> },
  { title: 'Convenient Booking Management', desc: 'View upcoming passes, history, and cancel eligible bookings.', icon: <Layers className="h-5 w-5 text-[#B5F36D]" /> },
  { title: 'Event Variety', desc: 'From concerts and sports to tech conferences and theatre.', icon: <Mic2 className="h-5 w-5 text-[#A78BFA]" /> },
  { title: 'Secure Ticket Verification', desc: 'JWT-authenticated accounts and unique booking IDs tied to your pass.', icon: <ShieldCheck className="h-5 w-5 text-[#55D6BE]" /> },
];

const CORE_VALUES = ['Innovation', 'Trust', 'Simplicity', 'Accessibility', 'Memorable Experiences'];

export const AboutPage: React.FC = () => {
  return (
    <MainLayout>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#08090D]">
        <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#A78BFA]/15 blur-[130px]" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#B5F36D]/30 bg-[#B5F36D]/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#B5F36D]">
                <Sparkles className="h-3.5 w-3.5" />
                About TICKETVERSE
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F5F5] leading-[1.05]">
                MORE THAN TICKETS.{' '}
                <span className="text-[#B5F36D]">WE CREATE EXPERIENCES.</span>
              </h1>
              <p className="max-w-xl text-base sm:text-lg text-[#9295A1] leading-relaxed">
                TICKETVERSE is an event discovery and ticket booking platform designed to bring people closer to the experiences they love.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden border border-[#B5F36D]/40 bg-[#050608] shadow-[0_24px_60px_-15px_rgba(167,139,250,0.3)]">
                <img
                  src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1000&q=80"
                  alt="Live concert crowd"
                  className="h-48 w-full object-cover opacity-70"
                />
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-widest text-[#B5F36D]">
                      TICKETVERSE PASS
                    </span>
                    <span className="font-mono text-[#9295A1]">EST. 2026</span>
                  </div>
                  <div className="perforation-line-x" />
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 text-[#9295A1]/80">
                      <Barcode value="TICKETVERSE-ABOUT-PASS" height={24} />
                    </div>
                    <QRCode value="TICKETVERSE-ABOUT" size={60} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">Our Story</h2>
        <p className="text-[#9295A1] leading-relaxed">
          Finding great live events shouldn&apos;t feel cluttered or complicated. TICKETVERSE was built to unify event discovery, real-time seat availability, and instant digital ticketing into one clean, dependable platform—so you can spend less time searching and more time experiencing.
        </p>
      </section>

      {/* 3. Mission & 4. Vision */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-[#B5F36D]/30 bg-[#15171D] p-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B5F36D]">Our Mission</p>
            <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
              Making unforgettable experiences accessible to everyone.
            </h3>
          </div>
          <div className="rounded-3xl border border-[#A78BFA]/30 bg-[#15171D] p-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">Our Vision</p>
            <h3 className="font-display text-2xl font-bold text-[#F5F5F5]">
              To become a trusted destination where people discover, connect and experience the events that matter to them.
            </h3>
          </div>
        </div>
      </section>

      {/* 5. What We Offer */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">What We Offer</h2>
          <p className="mt-1 text-sm text-[#9295A1]">Every category of live entertainment in one place.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {OFFERINGS.map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-[#15171D] p-6 space-y-3 hover:border-[#B5F36D]/30 transition">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                {item.icon}
              </div>
              <h3 className="font-display text-lg font-bold text-[#F5F5F5]">{item.title}</h3>
              <p className="text-sm text-[#9295A1]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Why TICKETVERSE? */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">Why TICKETVERSE?</h2>
          <p className="mt-1 text-sm text-[#9295A1]">Built for speed, clarity, and reliable entry.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_ITEMS.map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-[#11131A] p-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                {item.icon}
                <h3 className="font-display text-base font-bold text-[#F5F5F5]">{item.title}</h3>
              </div>
              <p className="text-sm text-[#9295A1]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Core Values */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">Our Core Values</h2>
        <div className="flex flex-wrap gap-3">
          {CORE_VALUES.map((val) => (
            <span
              key={val}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#15171D] px-5 py-2.5 text-sm font-medium text-[#F5F5F5]"
            >
              <CheckCircle2 className="h-4 w-4 text-[#B5F36D]" />
              {val}
            </span>
          ))}
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#B5F36D]/30 bg-gradient-to-r from-[#11131A] via-[#15171D] to-[#050608] p-8 sm:p-12 text-center space-y-6">
          <HeartHandshake className="mx-auto h-8 w-8 text-[#B5F36D]" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            YOUR NEXT GREAT EXPERIENCE IS WAITING.
          </h2>
          <div>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B5F36D] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#08090D] hover:bg-[#c5f788] transition"
            >
              EXPLORE EVENTS
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};
