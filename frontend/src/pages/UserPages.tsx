import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Shield, Ticket, User as UserIcon } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../hooks/useWishlist';
import { fetchUpcomingEvents } from '../api/events';
import { EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { EmptyState } from '../components/StateViews';
import { EventsGridSkeleton } from '../components/LoadingSkeleton';
import { VenuzaLoader } from '../components/VenuzaLoader';

export const WishlistPage: React.FC = () => {
  const { wishlistIds, isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingEvents(1, 50)
      .then((res) => setEvents(res.data.filter((ev) => wishlistIds.includes(ev.id))))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Saved Wishlist</h1>
          <p className="mt-1 text-sm text-[#9295A1]">Events you&apos;ve bookmarked for later.</p>
        </div>

        {loading ? (
          <div className="space-y-6">
            <VenuzaLoader />
            <EventsGridSkeleton count={3} />
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any event card to save it here."
            actionLabel="Explore Events"
            onAction={() => navigate('/events')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isWishlisted={isWishlisted(ev.id)}
                onToggleWishlist={toggleWishlist}
                onBook={(e) => navigate(`/events/${e.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export const ProfilePage: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [emailAlerts, setEmailAlerts] = React.useState<boolean>(() => {
    return localStorage.getItem('venuza_pref_email_alerts') !== 'false';
  });
  const [eventReminders, setEventReminders] = React.useState<boolean>(() => {
    return localStorage.getItem('venuza_pref_event_reminders') !== 'false';
  });

  const toggleEmailAlerts = () => {
    const next = !emailAlerts;
    setEmailAlerts(next);
    localStorage.setItem('venuza_pref_email_alerts', String(next));
  };

  const toggleEventReminders = () => {
    const next = !eventReminders;
    setEventReminders(next);
    localStorage.setItem('venuza_pref_event_reminders', String(next));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Profile & Account</h1>

        <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B5F36D]/15 border border-[#B5F36D]/30 text-[#B5F36D]">
              <UserIcon className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#F5F5F5]">{user?.name}</h2>
              <p className="text-sm text-[#9295A1]">{user?.email}</p>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#A78BFA]/15 border border-[#A78BFA]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#A78BFA]">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10">
            <div className="rounded-xl border border-white/10 bg-[#11131A] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#9295A1]">Full Name</div>
              <div className="mt-1 text-sm font-semibold text-[#F5F5F5] truncate">{user?.name}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11131A] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#9295A1]">Email</div>
              <div className="mt-1 text-sm font-semibold text-[#F5F5F5] truncate">{user?.email}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#11131A] p-3.5">
              <div className="text-[11px] uppercase tracking-wider text-[#9295A1]">Account Status</div>
              <div className="mt-1 text-sm font-semibold text-[#B5F36D]">Active</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              to="/my-bookings"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#11131A] py-3 text-sm font-medium text-[#F5F5F5] hover:border-[#B5F36D]/40 transition"
            >
              <Ticket className="h-4 w-4 text-[#B5F36D]" />
              My Tickets
            </Link>
            <Link
              to="/events"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#11131A] py-3 text-sm font-medium text-[#F5F5F5] hover:border-[#B5F36D]/40 transition"
            >
              Explore Events
            </Link>
            <Link
              to="/forgot-password"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#11131A] py-3 text-sm font-medium text-[#F5F5F5] hover:border-[#748BFF]/40 transition"
            >
              Change / Reset Password
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 py-3 text-sm font-medium text-[#A78BFA] hover:bg-[#A78BFA]/20 transition"
              >
                <Shield className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F5F5]">Preferences & Settings</h3>
            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#11131A] px-4 py-3">
              <div>
                <div className="text-sm font-medium text-[#F5F5F5]">Email Notifications</div>
                <div className="text-xs text-[#9295A1]">Receive booking confirmations and login alerts</div>
              </div>
              <button
                type="button"
                onClick={toggleEmailAlerts}
                className={`h-6 w-11 rounded-full transition p-0.5 ${
                  emailAlerts ? 'bg-[#B5F36D]' : 'bg-white/15'
                }`}
                aria-label="Toggle Email Notifications"
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-[#08090D] transition-transform ${
                    emailAlerts ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#11131A] px-4 py-3">
              <div>
                <div className="text-sm font-medium text-[#F5F5F5]">Event Reminders</div>
                <div className="text-xs text-[#9295A1]">Get reminded before your upcoming events</div>
              </div>
              <button
                type="button"
                onClick={toggleEventReminders}
                className={`h-6 w-11 rounded-full transition p-0.5 ${
                  eventReminders ? 'bg-[#B5F36D]' : 'bg-white/15'
                }`}
                aria-label="Toggle Event Reminders"
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-[#08090D] transition-transform ${
                    eventReminders ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h3 className="text-sm font-semibold text-[#F5F5F5]">Venuza Account</h3>
            <div className="rounded-2xl border border-[#748BFF]/30 bg-gradient-to-r from-[#171A28] via-[#15171D] to-[#1A2018] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold tracking-widest text-[#748BFF]">VENUZA ACCOUNT</div>
                <div className="mt-1 text-sm font-semibold text-[#F5F5F5]">
                  {user?.name} • Registered Account
                </div>
                <div className="text-xs text-[#9295A1]">
                  Book events, save tickets, and access QR passes anytime
                </div>
              </div>
              <span className="rounded-full bg-[#B5F36D]/15 border border-[#B5F36D]/30 px-3 py-1 text-xs font-semibold text-[#B5F36D]">
                Verified
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#9295A1]">
              <Link to="/about" className="hover:text-[#F5F5F5] transition">
                About Venuza
              </Link>
              <Link to="/terms" className="hover:text-[#F5F5F5] transition">
                Terms &amp; Conditions
              </Link>
              <Link to="/privacy" className="hover:text-[#F5F5F5] transition">
                Privacy Policy
              </Link>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/20 transition"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
