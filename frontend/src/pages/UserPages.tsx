import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Pencil, Shield, Ticket, User as UserIcon } from 'lucide-react';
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
  const [editing, setEditing] = React.useState(false);
  const [displayName, setDisplayName] = React.useState<string>(
    () => localStorage.getItem('venuza_custom_name') || user?.name || ''
  );
  const [nameInput, setNameInput] = React.useState<string>(displayName);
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

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setDisplayName(trimmed);
    localStorage.setItem('venuza_custom_name', trimmed);
    setEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Profile &amp; Account</h1>
            <p className="text-sm text-[#9295A1]">Manage your personal details, preferences, and membership</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Identity & Membership */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#B5F36D]/15 border border-[#B5F36D]/30 text-[#B5F36D]">
                  <UserIcon className="h-7 w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold text-[#F5F5F5] break-words">
                    {displayName || user?.name}
                  </h2>
                  <p className="text-xs text-[#9295A1] break-all">{user?.email}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#748BFF]/30 bg-gradient-to-br from-[#171A28] via-[#15171D] to-[#172016] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-widest text-[#748BFF]">VENUZA PASS</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5F5F5]">
                  Free Tier
                </span>
              </div>
              <p className="text-xs text-[#A0A4B0] leading-relaxed">
                Upgrade to <strong className="text-[#F5F5F5]">Pro</strong> or{' '}
                <strong className="text-[#F5F5F5]">Pro Plus</strong> for 0% booking fees, early ticket drops, and VIP lounge access.
              </p>
              <Link
                to="/membership"
                className="block w-full text-center rounded-xl bg-[#B5F36D] py-2.5 text-xs font-bold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                Upgrade Plan →
              </Link>
            </div>
          </div>

          {/* Right Column: Account Details, Actions & Settings */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#F5F5F5]">Account Details</h3>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setNameInput(displayName || user?.name || '');
                      setEditing(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#11131A] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#B5F36D]/40 transition"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#B5F36D]" />
                    Edit
                  </button>
                )}
              </div>

              {editing ? (
                <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Full Name"
                    className="flex-1 rounded-xl border border-white/15 bg-[#11131A] px-3.5 py-2 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-[#B5F36D] px-4 py-2 text-xs font-bold text-[#08090D] hover:bg-[#c5f788] transition"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNameInput(displayName || user?.name || '');
                        setEditing(false);
                      }}
                      className="rounded-xl border border-white/15 px-4 py-2 text-xs text-[#9295A1] hover:text-[#F5F5F5] transition"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-[#11131A] p-3.5">
                    <div className="text-[11px] uppercase tracking-wider text-[#9295A1]">Full Name</div>
                    <div className="mt-1 text-sm font-semibold text-[#F5F5F5] break-words">
                      {displayName || user?.name}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-[#11131A] p-3.5">
                    <div className="text-[11px] uppercase tracking-wider text-[#9295A1]">Email</div>
                    <div className="mt-1 text-sm font-semibold text-[#F5F5F5] break-all">
                      {user?.email}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#F5F5F5]">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/my-bookings"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11131A] p-4 hover:border-[#B5F36D]/40 transition"
                >
                  <Ticket className="h-5 w-5 text-[#B5F36D]" />
                  <div>
                    <div className="text-sm font-semibold text-[#F5F5F5]">My Tickets</div>
                    <div className="text-xs text-[#9295A1]">View &amp; download QR passes</div>
                  </div>
                </Link>
                <Link
                  to="/events"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11131A] p-4 hover:border-[#B5F36D]/40 transition"
                >
                  <span className="text-lg">🎟️</span>
                  <div>
                    <div className="text-sm font-semibold text-[#F5F5F5]">Explore Events</div>
                    <div className="text-xs text-[#9295A1]">Find concerts, sports &amp; more</div>
                  </div>
                </Link>
                <Link
                  to="/forgot-password"
                  className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#11131A] p-4 hover:border-[#748BFF]/40 transition"
                >
                  <span className="text-lg">🔒</span>
                  <div>
                    <div className="text-sm font-semibold text-[#F5F5F5]">Reset Password</div>
                    <div className="text-xs text-[#9295A1]">Update your account security</div>
                  </div>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 rounded-2xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 p-4 hover:bg-[#A78BFA]/20 transition"
                  >
                    <Shield className="h-5 w-5 text-[#A78BFA]" />
                    <div>
                      <div className="text-sm font-semibold text-[#A78BFA]">Admin Dashboard</div>
                      <div className="text-xs text-[#A78BFA]/80">Manage events &amp; users</div>
                    </div>
                  </Link>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#F5F5F5]">Preferences &amp; Settings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11131A] px-4 py-3.5">
                  <div>
                    <div className="text-sm font-medium text-[#F5F5F5]">Email Notifications</div>
                    <div className="text-xs text-[#9295A1]">Receive booking confirmations and login alerts</div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleEmailAlerts}
                    className={`h-6 w-11 shrink-0 rounded-full transition p-0.5 ${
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

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#11131A] px-4 py-3.5">
                  <div>
                    <div className="text-sm font-medium text-[#F5F5F5]">Event Reminders</div>
                    <div className="text-xs text-[#9295A1]">Get reminded before your upcoming events</div>
                  </div>
                  <button
                    type="button"
                    onClick={toggleEventReminders}
                    className={`h-6 w-11 shrink-0 rounded-full transition p-0.5 ${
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
            </div>

            <div className="flex flex-wrap items-center gap-5 px-2 text-xs text-[#9295A1]">
              <Link to="/about" className="hover:text-[#F5F5F5] transition">About Venuza</Link>
              <Link to="/terms" className="hover:text-[#F5F5F5] transition">Terms &amp; Conditions</Link>
              <Link to="/privacy" className="hover:text-[#F5F5F5] transition">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export const MembershipPage: React.FC = () => {
  const tiers = [
    {
      name: 'Registered',
      price: 'Free',
      period: 'Forever',
      badge: 'Current Plan',
      accent: 'border-white/10',
      benefits: [
        'Browse all live concerts, sports & theatre',
        'Instant digital QR tickets',
        'Wishlist & event reminders',
        'Standard customer support',
      ],
      cta: 'Active Plan',
      disabled: true,
    },
    {
      name: 'Venuza Pro',
      price: '₹299',
      period: '/ month',
      badge: 'Popular',
      accent: 'border-[#748BFF]/40',
      benefits: [
        '24-hour early access to ticket drops',
        '0% convenience & platform fees',
        'Priority email & chat support',
        'Instant seat upgrade alerts',
      ],
      cta: 'Upgrade to Pro',
      disabled: false,
    },
    {
      name: 'Venuza Pro Plus',
      price: '₹599',
      period: '/ month',
      badge: 'Best Value',
      accent: 'border-[#B5F36D]/50',
      benefits: [
        'Everything in Venuza Pro',
        'VIP lounge & fast-track venue entry',
        'Free ticket transfers & flexible rescheduling',
        'Exclusive backstage & meet-and-greet drops',
      ],
      cta: 'Upgrade to Pro Plus',
      disabled: false,
    },
  ];

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="inline-block rounded-full bg-[#B5F36D]/15 border border-[#B5F36D]/30 px-3 py-1 text-xs font-semibold text-[#B5F36D]">
            VENUZA MEMBERSHIP
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">
            Upgrade Your Event Experience
          </h1>
          <p className="text-sm text-[#9295A1] max-w-xl mx-auto">
            Unlock early ticket access, zero booking fees, and VIP venue perks with Venuza Pro &amp; Pro Plus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-3xl border ${tier.accent} bg-[#15171D] p-6 flex flex-col justify-between space-y-6`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold text-[#F5F5F5]">{tier.name}</h2>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#F5F5F5]">
                    {tier.badge}
                  </span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold text-[#F5F5F5]">{tier.price}</span>
                  <span className="text-xs text-[#9295A1]">{tier.period}</span>
                </div>
                <ul className="space-y-2.5 text-sm text-[#A0A4B0]">
                  {tier.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="text-[#B5F36D] font-bold">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={tier.disabled}
                onClick={() => alert(`${tier.name} checkout coming soon!`)}
                className={`w-full rounded-xl py-3 text-sm font-bold transition ${
                  tier.disabled
                    ? 'bg-white/10 text-[#9295A1] cursor-not-allowed'
                    : 'bg-[#B5F36D] text-[#08090D] hover:bg-[#c5f788]'
                }`}
              >
                {tier.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};
