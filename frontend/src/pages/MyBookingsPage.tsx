import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, XCircle } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { cancelBooking, fetchMyBookings } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { BookingItem, BookingStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DigitalTicket } from '../components/DigitalTicket';
import { EmptyState, ErrorState } from '../components/StateViews';
import { VenuzaLoader } from '../components/VenuzaLoader';

export const MyBookingsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [filter, setFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings(filter === 'ALL' ? undefined : filter);
      setBookings(
        filter === 'ALL' ? data.filter((b) => b.status !== 'CANCELLED') : data
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      await cancelBooking(id);
      showToast('Booking cancelled and seats restored.', 'success');
      load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to cancel booking'), 'error');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <MainLayout>
      <div className="relative overflow-hidden min-h-[70vh]">
        <div className="pointer-events-none absolute inset-0 tv-grid-pattern opacity-15" />
        <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">My Tickets</h1>
            <p className="mt-1 text-sm text-[#9295A1]">
              View your digital passes, upcoming events, and booking history.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#11131A] p-1">
            {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  filter === status
                    ? 'bg-[#B5F36D] text-[#08090D] font-semibold'
                    : 'text-[#9295A1] hover:text-[#F5F5F5]'
                }`}
              >
                {status === 'ALL' ? 'All' : status === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <VenuzaLoader label="Loading your tickets..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : bookings.length === 0 ? (
          <EmptyState
            title="No tickets found"
            description="You haven't booked any events matching this filter yet."
            actionLabel="Explore Events"
            onAction={() => navigate('/events')}
          />
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div key={booking.id} className="space-y-2">
                <DigitalTicket
                  booking={booking}
                  holderName={user?.name || 'Ticket Holder'}
                  compact
                />
                <div className="flex flex-wrap items-center justify-end gap-3 px-2">
                  {booking.status === 'CONFIRMED' && (
                    <Link
                      to={`/booking-confirmation/${booking.id}`}
                      state={{ booking }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5F36D] hover:underline"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      Open Full Pass / Print
                    </Link>
                  )}
                  {booking.status === 'CONFIRMED' && booking.canCancel !== false && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-40"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </MainLayout>
  );
};
