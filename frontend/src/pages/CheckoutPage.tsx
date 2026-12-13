import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Ticket } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { fetchEventById } from '../api/events';
import { bookTickets } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ErrorState } from '../components/StateViews';
import { VenuzaLoader } from '../components/VenuzaLoader';

export const CheckoutPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const initialTickets = Math.max(1, Math.min(10, Number(searchParams.get('tickets')) || 1));
  const [tickets] = useState(initialTickets);
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
    setLoading(true);
    fetchEventById(eventId)
      .then(setEvent)
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load checkout details')))
      .finally(() => setLoading(false));
  }, [eventId]);

  const handleConfirmBooking = async () => {
    if (!event || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const booking = await bookTickets(event.id, tickets);
      showToast('Booking confirmed! Your digital ticket is ready.', 'success');
      navigate(`/booking-confirmation/${booking.id}`, { state: { booking } });
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Booking failed');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl px-4 py-14">
          <VenuzaLoader label="Loading checkout..." />
        </div>
      </MainLayout>
    );
  }

  if (error && !event) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState message={error} />
        </div>
      </MainLayout>
    );
  }

  if (!event) return null;

  const unitPrice = Number(event.ticketPrice);
  const total = unitPrice * tickets;

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to={`/events/${event.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-[#9295A1] hover:text-[#B5F36D] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event
        </Link>

        <h1 className="font-display text-3xl font-bold text-[#F5F5F5] mb-8">Checkout</h1>

        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#15171D] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">Attendee Details</h2>
              <div className="text-sm text-[#9295A1] space-y-1">
                <p>
                  Name: <span className="text-[#F5F5F5] font-medium">{user?.name}</span>
                </p>
                <p>
                  Email: <span className="text-[#F5F5F5] font-medium">{user?.email}</span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#15171D] p-6 space-y-3">
              <h2 className="font-display text-lg font-semibold text-[#F5F5F5]">Booking Confirmation</h2>
              <p className="text-xs text-[#9295A1]">
                Confirming reserves your seats immediately in the TICKETVERSE database and issues your verifiable digital pass.
              </p>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="rounded-2xl border border-[#B5F36D]/30 bg-[#050608] p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B5F36D]">
                <Ticket className="h-4 w-4" />
                Order Summary
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#F5F5F5]">{event.name}</h3>
                <p className="text-xs text-[#9295A1] mt-1">{event.venue}</p>
              </div>
              <div className="perforation-line-x" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#9295A1]">
                  <span>Tickets ({tickets})</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-display text-lg font-bold text-[#F5F5F5] pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-[#B5F36D]">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={submitting || event.seatsAvailable < tickets}
                onClick={handleConfirmBooking}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B5F36D] py-3 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-40 transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#9295A1]">
                <Lock className="h-3.5 w-3.5" />
                Protected by server-side seat verification
              </p>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
