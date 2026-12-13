import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Heart, MapPin, Minus, Plus, ShieldCheck, Ticket } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { fetchEventById } from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';
import { ErrorState } from '../components/StateViews';
import { VenuzaLoader } from '../components/VenuzaLoader';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../hooks/useWishlist';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tickets, setTickets] = useState(1);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEventById(id);
      setEvent(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load event details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-5xl px-4 py-14">
          <VenuzaLoader label="Loading event details..." />
        </div>
      </MainLayout>
    );
  }

  if (error || !event) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState message={error || 'Event not found'} onRetry={load} />
        </div>
      </MainLayout>
    );
  }

  const isSoldOut = event.seatsAvailable <= 0;
  const maxSelectable = Math.min(event.seatsAvailable, 10);
  const unitPrice = Number(event.ticketPrice);
  const totalPrice = unitPrice * tickets;
  const dateObj = new Date(event.dateTime);

  const handleProceed = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/checkout/${event.id}?tickets=${tickets}`);
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-sm text-[#9295A1] hover:text-[#B5F36D] mb-6 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Event Info */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#15171D] to-[#050608] p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                  {event.category}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#9295A1]">{event.eventCode}</span>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(event.id)}
                    aria-label="Toggle wishlist"
                    className={`rounded-full p-2 border transition ${
                      isWishlisted(event.id)
                        ? 'border-rose-400/40 bg-rose-500/20 text-rose-400'
                        : 'border-white/10 bg-white/5 text-[#9295A1] hover:text-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isWishlisted(event.id) ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
                {event.name}
              </h1>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#11131A] p-4">
                  <Calendar className="h-5 w-5 text-[#A78BFA] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#9295A1]">Date & Time</p>
                    <p className="font-medium text-[#F5F5F5]">
                      {dateObj.toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="text-xs text-[#9295A1]">
                      {dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#11131A] p-4">
                  <MapPin className="h-5 w-5 text-[#55D6BE] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#9295A1]">Venue</p>
                    <p className="font-medium text-[#F5F5F5]">{event.venue}</p>
                  </div>
                </div>
              </div>

              {event.description && (
                <div className="mt-6 pt-6 border-t border-white/10">
                  <h2 className="font-display text-lg font-semibold text-[#F5F5F5] mb-2">
                    About This Event
                  </h2>
                  <p className="text-sm leading-relaxed text-[#9295A1] whitespace-pre-line">
                    {event.description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Ticket Selection Panel */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#B5F36D]/30 bg-[#050608] p-6 sm:p-7 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9295A1]">General Admission</p>
                  <p className="font-display text-3xl font-bold text-[#F5F5F5]">
                    ${unitPrice.toFixed(2)}
                    <span className="text-sm font-normal text-[#9295A1]"> / ticket</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-[#15171D] px-3 py-1 text-xs">
                  <Ticket className="h-3.5 w-3.5 text-[#B5F36D]" />
                  <span>
                    {isSoldOut ? (
                      <span className="text-red-400 font-semibold">Sold Out</span>
                    ) : (
                      <span className="text-[#F5F5F5]">{event.seatsAvailable} left</span>
                    )}
                  </span>
                </div>
              </div>

              <div className="perforation-line-x" />

              {/* Quantity Selector */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#F5F5F5]">Select Quantity</span>
                <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-[#15171D] p-1">
                  <button
                    type="button"
                    disabled={tickets <= 1 || isSoldOut}
                    onClick={() => setTickets((t) => Math.max(1, t - 1))}
                    aria-label="Decrease quantity"
                    className="rounded-lg p-1.5 text-[#F5F5F5] hover:bg-white/10 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-display font-bold text-[#F5F5F5]">
                    {tickets}
                  </span>
                  <button
                    type="button"
                    disabled={tickets >= maxSelectable || isSoldOut}
                    onClick={() => setTickets((t) => Math.min(maxSelectable, t + 1))}
                    aria-label="Increase quantity"
                    className="rounded-lg p-1.5 text-[#F5F5F5] hover:bg-white/10 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl bg-[#11131A] p-4 text-sm">
                <div className="flex justify-between text-[#9295A1]">
                  <span>
                    {tickets} × ${unitPrice.toFixed(2)}
                  </span>
                  <span>${totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-display text-base font-bold text-[#F5F5F5] pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[#B5F36D]">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={handleProceed}
                className="w-full rounded-xl bg-[#B5F36D] py-3.5 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                {isSoldOut
                  ? 'Sold Out'
                  : isAuthenticated
                  ? 'Proceed to Checkout'
                  : 'Sign In to Book'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-xs text-[#9295A1]">
                <ShieldCheck className="h-4 w-4 text-[#55D6BE]" />
                Instant digital pass upon confirmation
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
