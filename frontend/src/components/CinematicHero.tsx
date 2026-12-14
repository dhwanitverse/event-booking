import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Search, Sparkles } from 'lucide-react';
import { EventCategory } from '../types';
import { Barcode } from './Barcode';
import { QRCode } from './QRCode';

interface CinematicHeroProps {
  totalEvents?: number;
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({ totalEvents }) => {
  const navigate = useNavigate();

  // Search control panel state
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<EventCategory | ''>('');

  // Subtle 3D mouse tilt & specular glare for the signature floating ticket
  const [tilt, setTilt] = useState({ rotateX: 4, rotateY: -8 });
  const [glare, setGlare] = useState({ x: 50, y: 30 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: -(py - 0.5) * 16,
      rotateY: (px - 0.5) * 18,
    });
    setGlare({ x: px * 100, y: py * 100 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 4, rotateY: -8 });
    setGlare({ x: 50, y: 30 });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('name', query.trim());
    if (location.trim()) params.set('venue', location.trim());
    if (date) params.set('startDate', date);
    if (category) params.set('category', category);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : '/events');
  };

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#08090D]">
      {/* Geometric Cube Pattern Backdrop */}
      <div className="pointer-events-none absolute inset-0 tv-cube-pattern opacity-[0.04]" />
      {/* Atmospheric Spotlights */}
      <div className="pointer-events-none absolute -top-48 left-1/4 h-[520px] w-[520px] rounded-full bg-[#A78BFA]/15 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-48 right-1/5 h-[480px] w-[480px] rounded-full bg-[#B5F36D]/10 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 lg:px-8 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* LEFT SIDE: Typography & CTAs */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#B5F36D]/30 bg-[#B5F36D]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B5F36D]">
              <span className="h-2 w-2 rounded-full bg-[#B5F36D] animate-pulse" />
              DISCOVER WHAT&apos;S HAPPENING
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-tight text-[#F5F5F5] leading-[1.02]">
              YOUR NEXT{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F5] via-[#B5F36D] to-[#55D6BE]">
                UNFORGETTABLE
              </span>{' '}
              MOMENT STARTS HERE.
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-[#9295A1] leading-relaxed">
              Discover extraordinary events, experience unforgettable moments, and get your ticket to everything worth remembering.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-1">
              <Link
                to="/events"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#B5F36D] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#08090D] shadow-[0_0_28px_-6px_rgba(181,243,109,0.55)] hover:bg-[#c5f788] transition"
              >
                EXPLORE EVENTS
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/help"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#11131A] px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-[#F5F5F5] hover:border-[#A78BFA]/50 hover:text-[#A78BFA] transition"
              >
                HOW IT WORKS
              </Link>
            </div>
          </div>

          {/* RIGHT SIDE: Cinematic Stage + Floating 3D Ticket */}
          <div
            className="lg:col-span-5 relative flex items-center justify-center py-4"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ perspective: '1200px' }}
          >
            {/* Stage backdrop */}
            <div className="pointer-events-none absolute inset-4 rounded-3xl overflow-hidden border border-white/10">
              <img
                src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1200&q=80"
                alt="Live concert stage"
                className="h-full w-full object-cover opacity-35 scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#08090D] via-[#08090D]/60 to-[#A78BFA]/20" />
            </div>

            {/* Stacked Ghost Pass Behind */}
            <div className="pointer-events-none absolute w-full max-w-md h-[340px] rounded-3xl border border-[#A78BFA]/40 bg-[#11131A]/70 -rotate-6 translate-x-3 translate-y-3 shadow-[0_20px_50px_-15px_rgba(167,139,250,0.35)]" />

            {/* Floating 3D Ticket */}
            <div
              className="relative w-full max-w-md rounded-3xl border border-[#B5F36D]/70 bg-[#050608] shadow-[0_35px_90px_-15px_rgba(181,243,109,0.35),0_20px_60px_-15px_rgba(167,139,250,0.45)] transition-transform duration-200 ease-out overflow-hidden"
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              }}
            >
              {/* Dynamic Cursor Specular Glare */}
              <div
                className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
                style={{
                  background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(181, 243, 109, 0.16), rgba(167, 139, 250, 0.08) 35%, transparent 65%)`,
                }}
              />
              {/* Top Neon Accent */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#B5F36D] via-[#55D6BE] to-[#A78BFA]" />

              <div className="p-6 sm:p-7 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#B5F36D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    LIVE EXPERIENCE
                  </span>
                  <span className="rounded-full border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#A78BFA]">
                    VIP EXPERIENCE
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F5F5]">
                    NEON NIGHTS <span className="text-[#B5F36D]">2027</span>
                  </h2>
                  <p className="mt-1 font-mono text-xs tracking-widest text-[#9295A1]">
                    ENTRY PASS — 001
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div className="flex items-center gap-2 text-[#F5F5F5]">
                    <Calendar className="h-4 w-4 text-[#A78BFA] shrink-0" />
                    <span>SATURDAY · 8:00 PM</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#F5F5F5]">
                    <MapPin className="h-4 w-4 text-[#B5F36D] shrink-0" />
                    <span>AHMEDABAD, INDIA</span>
                  </div>
                </div>
              </div>

              {/* Perforated Divider with Notches */}
              <div className="relative flex items-center">
                <div className="h-5 w-5 -ml-2.5 rounded-full bg-[#08090D] border-r border-white/15" />
                <div className="flex-1 perforation-line-x" />
                <div className="h-5 w-5 -mr-2.5 rounded-full bg-[#08090D] border-l border-white/15" />
              </div>

              {/* Detachable Stub */}
              <div className="bg-[#08090D]/90 px-6 py-5 flex items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9295A1]">
                    THE WORLD IS YOUR STAGE
                  </p>
                  <div className="text-[#9295A1]/80">
                    <Barcode value="NEON-NIGHTS-2027-001" height={26} />
                  </div>
                </div>
                <QRCode value="TICKETVERSE:NEON-NIGHTS-2027:001" size={72} />
              </div>
            </div>
          </div>
        </div>

        {/* Floating Event Search Control Panel */}
        <form
          onSubmit={handleSearch}
          className="mt-12 rounded-2xl border border-white/15 bg-[#11131A]/95 p-3 sm:p-4 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-4 relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What are you looking for?"
                aria-label="What are you looking for?"
                className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3 relative">
              <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                aria-label="Location"
                className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2 min-w-0 relative">
              <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type={date ? 'date' : 'text'}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onFocus={(e) => {
                  e.target.type = 'date';
                }}
                onBlur={(e) => {
                  if (!e.target.value) e.target.type = 'text';
                }}
                placeholder="Date"
                aria-label="Date"
                className="w-full min-w-0 appearance-none rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] [color-scheme:dark] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2 min-w-0">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory | '')}
                aria-label="Category"
                className="w-full min-w-0 rounded-xl border border-white/10 bg-[#15171D] px-3 py-2.5 text-sm text-[#F5F5F5] [color-scheme:dark] focus:border-[#B5F36D] focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="CONCERT">Concerts</option>
                <option value="CONFERENCE">Conferences</option>
                <option value="SPORTS">Sports</option>
                <option value="THEATRE">Theatre</option>
              </select>
            </div>

            <div className="lg:col-span-1">
              <button
                type="submit"
                className="w-full rounded-xl bg-[#B5F36D] py-2.5 px-4 text-sm font-bold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                Go
              </button>
            </div>
          </div>
        </form>

        {/* Social Proof / Info Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9295A1]">
          <div className="flex flex-wrap items-center gap-6">
            <span>• Discover amazing events</span>
            <span>• Explore different categories</span>
            <span>• Book your next experience</span>
          </div>
          {typeof totalEvents === 'number' && totalEvents > 0 && (
            <span className="font-medium text-[#B5F36D]">
              {totalEvents} live events available now
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
