import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { EventItem } from '../types';
import { fetchEventById } from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { Navbar } from '../components/Navbar';
import { BookModal } from '../components/BookModal';

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookOpen, setBookOpen] = useState(false);

  const loadEvent = useCallback(async () => {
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
  }, [id]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  const isSoldOut = event ? event.seatsAvailable <= 0 : false;
  const isStarted = event ? new Date(event.dateTime) <= new Date() : false;
  const isDisabled = isSoldOut || isStarted;

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Link>

        {loading ? (
          <div className="h-80 rounded-3xl bg-[#18181B] border border-zinc-800 animate-pulse" />
        ) : error || !event ? (
          <div
            role="alert"
            className="rounded-2xl bg-rose-950/40 border border-rose-800 p-8 text-center text-rose-300"
          >
            {error || 'Event not found'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#18181B] via-[#1F1630] to-[#2A121D] border border-zinc-800 p-6 sm:p-8 shadow-2xl">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-600 text-white">
                    {event.category}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-mono bg-zinc-900 border border-zinc-700 text-zinc-300">
                    {event.eventCode}
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                  {event.name}
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-300">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-500" />
                    {new Date(event.dateTime).toLocaleString()}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-violet-400" />
                    {event.venue}
                  </p>
                </div>
              </div>

              <section className="rounded-2xl bg-[#18181B] border border-zinc-800 p-6">
                <h2 className="font-display text-xl font-bold mb-3 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-rose-500" />
                  About This Event
                </h2>
                <p className="text-zinc-300 text-sm leading-relaxed">
                  {event.description ||
                    'Join us for an unforgettable live experience. Instant digital e-ticket delivery upon booking confirmation.'}
                </p>
              </section>

              <section className="rounded-2xl bg-[#18181B] border border-zinc-800 p-6">
                <h2 className="font-display text-lg font-bold mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  Booking Policies
                </h2>
                <ul className="text-sm text-zinc-400 space-y-1.5 list-disc list-inside">
                  <li>Instant e-ticket confirmation with unique Booking ID.</li>
                  <li>Free cancellation anytime before the event start time.</li>
                  <li>Atomic seat reservation guarantees no overbooking.</li>
                </ul>
              </section>
            </div>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl bg-[#18181B] border border-zinc-800 p-6 shadow-xl space-y-5">
                <div>
                  <span className="text-xs uppercase tracking-wider text-zinc-400">
                    Ticket Price
                  </span>
                  <p className="font-display text-3xl font-bold text-white mt-1">
                    ${event.ticketPrice}
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm py-3 border-y border-zinc-800">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    Availability
                  </span>
                  <span className="font-semibold text-emerald-400">
                    {isSoldOut ? 'Sold Out' : `${event.seatsAvailable} / ${event.totalSeats} left`}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isDisabled}
                  onClick={() => setBookOpen(true)}
                  className="w-full py-3 rounded-xl text-sm font-bold bg-[#E11D48] hover:bg-rose-500 text-white disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed transition shadow-lg shadow-rose-600/20"
                >
                  {isStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {bookOpen && event && (
        <BookModal
          event={event}
          onClose={() => setBookOpen(false)}
          onBooked={loadEvent}
        />
      )}
    </div>
  );
}
