import { useState, useEffect, useCallback } from 'react';
import { Calendar, MapPin, AlertTriangle, Download, Printer } from 'lucide-react';
import { BookingItem } from '../types';
import { cancelBooking, fetchMyBookings } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { Navbar } from '../components/Navbar';
import { useToast } from '../context/ToastContext';

export function MyBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      showToast('Booking cancelled and seats restored');
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not cancel booking'), 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadIcs = (b: BookingItem) => {
    const start = new Date(b.event.dateTime);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TICKETVERSE//EventPass//EN',
      'BEGIN:VEVENT',
      `UID:${b.id}@ticketverse`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${b.event.name} (${b.tickets}x)`,
      `LOCATION:${b.event.venue}`,
      `DESCRIPTION:Booking ID: ${b.id} | Code: ${b.event.eventCode}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.event.eventCode}-ticket.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-6">My Bookings</h1>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-6 text-rose-700">
            {error}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center text-slate-600">
            You have no bookings yet.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <article
                key={b.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{b.event.eventCode}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{b.event.name}</h2>
                  <p className="text-sm text-slate-600 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    {b.event.venue}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    {new Date(b.event.dateTime).toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-400">
                    Booked on {new Date(b.bookedAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-slate-600">
                      {b.tickets} ticket{b.tickets === 1 ? '' : 's'}
                    </p>
                    <p className="text-xl font-bold text-slate-900">${b.totalPrice}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.status === 'CONFIRMED' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDownloadIcs(b)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-zinc-700 text-zinc-200 hover:border-[#B5F36D] hover:text-[#B5F36D] transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          .ics
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold border border-zinc-700 text-zinc-200 hover:border-[#A78BFA] hover:text-[#A78BFA] transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Print
                        </button>
                      </>
                    )}
                    {b.canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(b)}
                        className="px-4 py-2 rounded-lg text-sm font-semibold border border-rose-500/60 text-rose-400 hover:bg-rose-950/50 transition"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
        >
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
            <div className="flex items-center gap-3 mb-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h2 id="cancel-dialog-title" className="text-lg font-bold text-slate-900">
                Cancel Booking?
              </h2>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Are you sure you want to cancel your {cancelTarget.tickets} ticket(s) for{' '}
              <strong>{cancelTarget.event.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="flex-1 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="flex-1 rounded-lg bg-rose-600 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
