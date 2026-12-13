import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { DigitalTicket } from '../components/DigitalTicket';
import { fetchMyBookings } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';
import { BookingItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { ErrorState } from '../components/StateViews';

export const BookingConfirmationPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const { user } = useAuth();
  const stateBooking = (location.state as { booking?: BookingItem } | null)?.booking;

  const [booking, setBooking] = useState<BookingItem | null>(stateBooking || null);
  const [loading, setLoading] = useState(!stateBooking);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (booking || !bookingId) return;
    setLoading(true);
    fetchMyBookings()
      .then((list) => {
        const found = list.find((b) => b.id === bookingId);
        if (!found) {
          setError('Booking not found');
        } else {
          setBooking(found);
        }
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Failed to load booking')))
      .finally(() => setLoading(false));
  }, [booking, bookingId]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        {loading ? (
          <div className="py-16 text-center text-sm text-[#9295A1]">Loading your digital pass...</div>
        ) : error || !booking ? (
          <ErrorState message={error || 'Booking not found'} />
        ) : (
          <>
            <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#55D6BE]/30 bg-[#55D6BE]/10 p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-7 w-7 text-[#55D6BE] shrink-0" />
                <div>
                  <h1 className="font-display text-xl font-bold text-[#F5F5F5]">
                    You&apos;re In! Booking Confirmed
                  </h1>
                  <p className="text-xs text-[#9295A1]">
                    Present this digital pass at the venue entrance.
                  </p>
                </div>
              </div>
              <Link
                to="/my-bookings"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#15171D] border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10 transition"
              >
                All My Tickets
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <DigitalTicket booking={booking} holderName={user?.name || 'Guest'} />
          </>
        )}
      </div>
    </MainLayout>
  );
};
