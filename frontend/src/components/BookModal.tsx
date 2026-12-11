import { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { BookingItem, EventItem } from '../types';
import { bookTickets } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: () => void;
}

export function BookModal({ event, onClose, onBooked }: BookModalProps) {
  const { showToast } = useToast();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<BookingItem | null>(null);

  const unitPrice = Number(event.ticketPrice);
  const total = (unitPrice * tickets).toFixed(2);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const booking = await bookTickets(event.id, tickets);
      setConfirmed(booking);
      showToast('Booking confirmed!');
      onBooked();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not complete booking'));
      onBooked();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmed ? (
          <div className="text-center py-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
            <h2 id="book-modal-title" className="text-xl font-bold text-slate-900 mb-1">
              Booking Confirmed
            </h2>
            <p className="text-sm text-slate-500 mb-4">Booking ID: {confirmed.id}</p>
            <div className="bg-slate-50 rounded-xl p-4 text-left text-sm space-y-1.5 mb-5">
              <p>
                <span className="font-medium text-slate-700">Event:</span> {confirmed.event.name}
              </p>
              <p>
                <span className="font-medium text-slate-700">Tickets:</span> {confirmed.tickets}
              </p>
              <p>
                <span className="font-medium text-slate-700">Total Paid:</span> $
                {confirmed.totalPrice}
              </p>
              <p>
                <span className="font-medium text-slate-700">Booked At:</span>{' '}
                {new Date(confirmed.bookedAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm}>
            <h2 id="book-modal-title" className="text-xl font-bold text-slate-900 mb-1">
              Book Tickets
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              {event.name} &middot; {event.seatsAvailable} seats available
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="ticket-qty" className="block text-sm font-medium text-slate-700 mb-1">
                Number of Tickets
              </label>
              <input
                id="ticket-qty"
                type="number"
                min={1}
                max={event.seatsAvailable}
                value={tickets}
                onChange={(e) => setTickets(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="mb-4 rounded-xl border border-dashed border-rose-300 bg-rose-50/60 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-rose-700 mb-1">
                <span>E-TICKET PREVIEW</span>
                <span className="font-mono">{event.eventCode}</span>
              </div>
              <p className="text-sm font-bold text-slate-900 truncate">{event.name}</p>
              <p className="text-xs text-slate-600 truncate">
                {event.venue} &middot; {new Date(event.dateTime).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 mb-5">
              <span className="text-sm font-medium text-slate-600">Total Price</span>
              <span className="text-xl font-bold text-slate-900" data-testid="total-price">
                ${total}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || tickets < 1 || tickets > event.seatsAvailable}
                className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
