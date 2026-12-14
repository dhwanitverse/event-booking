import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { fetchUpcomingEvents } from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { EventCategory, EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { EventsGridSkeleton } from '../components/LoadingSkeleton';
import { EmptyState, ErrorState } from '../components/StateViews';
import { useWishlist } from '../hooks/useWishlist';
import { CinematicHero } from '../components/CinematicHero';
import { HolographicTicket } from '../components/HolographicTicket';
import { CyberTicketCard } from '../components/CyberTicketCard';
import { VenuzaLoader } from '../components/VenuzaLoader';
import { VenuzaStepCard } from '../components/VenuzaStepCard';
import { VenuzaUltraCard } from '../components/VenuzaUltraCard';
import { VenuzaOrbitCarousel } from '../components/VenuzaOrbitCarousel';

const CATEGORIES: { key: EventCategory; label: string; desc: string; accent: string }[] = [
  { key: 'CONCERT', label: 'Concerts & Music', desc: 'Live tours, arenas & festivals', accent: 'from-[#A78BFA]/20 to-transparent border-[#A78BFA]/30' },
  { key: 'CONFERENCE', label: 'Tech & Conferences', desc: 'Summits, keynotes & workshops', accent: 'from-[#55D6BE]/20 to-transparent border-[#55D6BE]/30' },
  { key: 'SPORTS', label: 'Sports & Arenas', desc: 'Championships & live matches', accent: 'from-[#B5F36D]/20 to-transparent border-[#B5F36D]/30' },
  { key: 'THEATRE', label: 'Theatre & Arts', desc: 'Stage productions & comedy', accent: 'from-amber-400/20 to-transparent border-amber-400/30' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isWishlisted, toggleWishlist } = useWishlist();

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchUpcomingEvents(1, 9);
      setEvents(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load upcoming events'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <MainLayout>
      <CinematicHero totalEvents={events.length} />

      {/* Featured Holographic Pass */}
      {!loading && !error && events.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Featured Spotlight</h2>
            <p className="text-sm text-[#9295A1]">Don&apos;t miss our top upcoming live experience</p>
          </div>
          <HolographicTicket
            event={events[0]}
            isWishlisted={isWishlisted(events[0].id)}
            onToggleWishlist={toggleWishlist}
            onBook={(ev) => navigate(`/events/${ev.id}`)}
          />
        </section>
      )}

      {/* Trending Events Slider */}
      {!loading && !error && events.length > 1 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-5">
            <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Trending Events</h2>
            <p className="text-sm text-[#9295A1]">Popular events happening soon</p>
          </div>
          <div className="overflow-hidden py-2">
            <div className="tv-marquee-track gap-6">
              {[...events.slice(1, 8), ...events.slice(1, 8)].map((ev, idx) => (
                <div key={`${ev.id}-${idx}`} className="shrink-0">
                  <CyberTicketCard event={ev} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Browse by Category</h2>
            <p className="text-sm text-[#9295A1]">Find experiences tailored to your vibe</p>
          </div>
          <Link
            to="/categories"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#B5F36D] hover:underline"
          >
            All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              to={`/events?category=${cat.key}`}
              className={`rounded-2xl border bg-gradient-to-br ${cat.accent} bg-[#15171D] p-5 hover:scale-[1.01] transition`}
            >
              <h3 className="font-display text-lg font-bold text-[#F5F5F5]">{cat.label}</h3>
              <p className="mt-1 text-xs text-[#9295A1]">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="relative overflow-hidden border-t border-white/10">
        <div className="pointer-events-none absolute inset-0 tv-grid-pattern opacity-15" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Upcoming Events</h2>
            <p className="text-sm text-[#9295A1]">Live tickets available right now</p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#B5F36D] hover:underline"
          >
            Explore All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-6">
            <VenuzaLoader />
            <EventsGridSkeleton count={6} />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={loadEvents} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No upcoming events yet"
            description="Check back soon for new concerts, conferences, sports, and theatre shows."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isWishlisted={isWishlisted(event.id)}
                onToggleWishlist={toggleWishlist}
                onBook={(ev) => navigate(`/events/${ev.id}`)}
              />
            ))}
          </div>
        )}
        </div>
      </section>

      {/* Platform Description */}
      <section className="relative overflow-hidden border-t border-white/10">
        <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#B5F36D]/10 blur-[120px]" />
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#B5F36D]/30 bg-[#B5F36D]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B5F36D]">
                WHY VENUZA
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F5F5] leading-[1.08]">
                Built for Live Culture.{' '}
                <span className="text-[#B5F36D]">Engineered for Instant Access.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#9295A1] leading-relaxed">
                VENUZA is a modern event discovery and digital ticketing platform designed to connect audiences with concerts, conferences, sports, and theatre—without clutter or hidden friction.
              </p>
              <p className="text-sm sm:text-base text-[#9295A1] leading-relaxed">
                Every booking syncs with real-time seat inventory and issues a verifiable digital pass with a unique QR code and barcode, ready to download or print the moment you confirm.
              </p>
            </div>
            <div className="lg:col-span-6 flex items-center justify-center">
              <VenuzaUltraCard />
            </div>
          </div>
        </div>
      </section>

      {/* How VENUZA Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">How VENUZA Works</h2>
          <p className="mt-2 text-sm text-[#9295A1]">From discovery to venue entry in three simple steps</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Discover Events',
              desc: 'Search by category, city, date, or price to find live experiences near you.',
              img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=700&q=80',
            },
            {
              step: '02',
              title: 'Reserve Your Seats',
              desc: 'Pick your ticket quantity with real-time seat availability and instant confirmation.',
              img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=700&q=80',
            },
            {
              step: '03',
              title: 'Scan & Get Inside',
              desc: 'Download your digital pass with a unique QR code and barcode for fast entry.',
              img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=700&q=80',
            },
          ].map((item) => (
            <VenuzaStepCard
              key={item.step}
              step={item.step}
              title={item.title}
              description={item.desc}
              imageUrl={item.img}
            />
          ))}
        </div>
      </section>

      {/* Experience Highlights */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Instant Digital Passes', desc: 'Get your QR & barcode pass immediately after booking.', accent: 'border-[#B5F36D]/30 hover:border-[#B5F36D]' },
            { title: 'Real-Time Seat Sync', desc: 'Live seat availability updated directly from our database.', accent: 'border-[#A78BFA]/30 hover:border-[#A78BFA]' },
            { title: 'Easy Cancellations', desc: 'Cancel eligible bookings anytime from My Tickets.', accent: 'border-[#55D6BE]/30 hover:border-[#55D6BE]' },
            { title: 'Download & Print', desc: 'Save your pass as a PNG image or print-ready PDF.', accent: 'border-white/15 hover:border-[#B5F36D]' },
          ].map((feat) => (
            <div key={feat.title} className={`rounded-2xl border bg-[#11131A] p-6 space-y-2 transition ${feat.accent}`}>
              <h3 className="font-display text-base font-bold text-[#F5F5F5]">{feat.title}</h3>
              <p className="text-xs text-[#9295A1] leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Live Experiences */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
              CURATED EXPERIENCES
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
              Pick Your Atmosphere
            </h2>
          </div>
          <Link to="/categories" className="text-xs font-semibold text-[#B5F36D] hover:underline">
            View All Categories →
          </Link>
        </div>
        <VenuzaOrbitCarousel />
      </section>

      {/* Venuza Pro & Pro Plus Promo Ad */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#B5F36D]/30 bg-gradient-to-r from-[#141827] via-[#15171D] to-[#172016] p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#B5F36D]/15 border border-[#B5F36D]/30 px-3 py-1 text-[11px] font-bold tracking-wider text-[#B5F36D]">
                VENUZA PRO &amp; PRO PLUS
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5]">
                Unlock 0% Booking Fees, Early Drops &amp; VIP Lounge Access
              </h2>
              <p className="text-sm text-[#A0A4B0]">
                Go beyond standard tickets. Get 24-hour early access to sold-out shows, free ticket transfers, and fast-track venue entry starting at ₹299/month.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/membership"
                className="rounded-xl bg-[#B5F36D] px-6 py-3 text-sm font-bold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                Explore Pro &amp; Pro Plus →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick FAQ */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#F5F5F5]">Common Questions</h2>
              <p className="text-sm text-[#9295A1]">Everything you need to know before booking</p>
            </div>
            <Link to="/help" className="text-xs font-semibold text-[#B5F36D] hover:underline">
              Visit Help Center →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                q: 'How do I receive my ticket?',
                a: 'Immediately after confirming your booking, your digital pass appears in My Tickets with a unique QR code and barcode.',
              },
              {
                q: 'Can I download my ticket?',
                a: 'Yes! Open any confirmed pass and click Download to save it as a high-resolution PNG image, or Print to save as PDF.',
              },
              {
                q: 'What if my plans change?',
                a: 'You can cancel eligible confirmed bookings directly from My Tickets before the event starts.',
              },
            ].map((item) => (
              <div key={item.q} className="rounded-2xl border border-white/10 bg-[#08090D] p-5 space-y-2 hover:border-[#A78BFA]/40 transition">
                <h3 className="font-display text-sm font-bold text-[#F5F5F5]">{item.q}</h3>
                <p className="text-xs text-[#9295A1] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#B5F36D]/50 bg-[#050608] p-8 sm:p-12 shadow-[0_30px_80px_-20px_rgba(167,139,250,0.4)]">
          <img
            src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80"
            alt="Concert stage lights"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050608] via-[#050608]/80 to-[#A78BFA]/20" />
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center lg:text-left">
              <span className="inline-flex items-center rounded-full border border-[#B5F36D]/40 bg-[#B5F36D]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#B5F36D]">
                ALL-ACCESS PASS
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F5F5] leading-tight">
                Ready for your next{' '}
                <span className="text-[#B5F36D]">live experience?</span>
              </h2>
              <p className="max-w-xl text-sm sm:text-base text-[#9295A1]">
                Browse all concerts, conferences, sports, and theatre shows on VENUZA.
              </p>
            </div>
            <Link
              to="/events"
              className="shrink-0 inline-flex items-center gap-2.5 rounded-2xl bg-[#B5F36D] px-8 py-4 text-sm font-bold uppercase tracking-wider text-[#08090D] shadow-[0_0_36px_-6px_rgba(181,243,109,0.65)] hover:scale-105 hover:bg-[#c5f788] transition-all"
            >
              Explore All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};
