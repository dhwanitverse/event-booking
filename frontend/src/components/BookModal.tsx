import { useState } from 'react';
import { X, CheckCircle2, Ticket } from 'lucide-react';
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
  const quickCounts = [1, 2, 3, 4, 5].filter((n) => n <= event.seatsAvailable);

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmed ? (
          <div className="py-1">
            <div className="text-center mb-4">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto mb-2" />
              <h2 id="book-modal-title" className="text-xl font-extrabold text-slate-900">
                Booking Confirmed
              </h2>
              <p className="text-xs text-slate-500">Your digital e-ticket is ready</p>
            </div>

            <div className="relative bg-gradient-to-br from-[#1F2533] to-slate-800 text-white rounded-2xl p-5 mb-5 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-400">
                  <Ticket className="w-4 h-4" />
                  EventPass E-Ticket
                </span>
                <span className="text-xs font-mono text-slate-300">
                  {confirmed.event.eventCode}
                </span>
              </div>

              <h3 className="text-lg font-bold mb-1">{confirmed.event.name}</h3>
              <p className="text-xs text-slate-300 mb-4">{confirmed.event.venue}</p>

              <div className="border-t border-dashed border-slate-600 my-3 relative">
                <span className="w-5 h-5 bg-white rounded-full absolute -left-7 -top-2.5" />
                <span className="w-5 h-5 bg-white rounded-full absolute -right-7 -top-2.5" />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <span className="text-slate-400 block">Tickets</span>
                  <span className="font-bold text-sm">{confirmed.tickets}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Total Paid</span>
                  <span className="font-bold text-sm text-rose-400">${confirmed.totalPrice}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Booking ID</span>
                  <span className="font-mono text-[11px] text-slate-200">{confirmed.id}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 transition"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm}>
            <h2 id="book-modal-title" className="text-xl font-extrabold text-slate-900 mb-1">
              How many seats?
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

            {quickCounts.length > 0 && (
              <div className="flex gap-2 mb-3">
                {quickCounts.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setTickets(n)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition ${
                      tickets === n
                        ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-rose-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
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
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 mb-5">
              <span className="text-sm font-medium text-slate-600">Total Price</span>
              <span className="text-xl font-extrabold text-slate-900" data-testid="total-price">
                ${total}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || tickets < 1 || tickets > event.seatsAvailable}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {submitting ? 'Booking...' : `Pay $${total}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
