import { useState, useEffect, useCallback } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { EventCategory, EventItem, PaginationMeta } from '../types';
import { fetchUpcomingEvents, searchEvents } from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { Navbar } from '../components/Navbar';
import { EventCard } from '../components/EventCard';
import { BookModal } from '../components/BookModal';

export function DashboardPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState<EventCategory | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const hasFilters = Boolean(name || venue || category || startDate || endDate || minPrice || maxPrice);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = hasFilters
        ? await searchEvents({
            name: name || undefined,
            venue: venue || undefined,
            category: category || undefined,
            startDate: startDate ? new Date(startDate).toISOString() : undefined,
            endDate: endDate ? new Date(endDate).toISOString() : undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            page,
            limit: 12,
          })
        : await fetchUpcomingEvents(page, 12);
      setEvents(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, [hasFilters, name, venue, category, startDate, endDate, minPrice, maxPrice, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadEvents();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadEvents]);

  const handleReset = () => {
    setName('');
    setVenue('');
    setCategory('');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F5F5F5]">
      <Navbar />

      <div className="relative overflow-hidden bg-gradient-to-br from-[#08090D] via-[#11131A] to-[#171226] py-10 px-4 sm:px-6 lg:px-8 border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#B5F36D] mb-2">
              Every event has a story. Every ticket gets you inside.
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              FIND YOUR NEXT{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B5F36D] via-[#55D6BE] to-[#A78BFA]">
                UNFORGETTABLE MOMENT.
              </span>
            </h1>
            <p className="text-sm text-[#9295A1] mt-3">
              Concerts, conferences, sports, and theatre — instant digital passes with zero overbooking.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              {(['', 'CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const).map((cat) => (
                <button
                  key={cat || 'ALL'}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-[#B5F36D] text-[#050608] font-bold shadow'
                      : 'bg-[#11131A] text-[#9295A1] border border-zinc-800 hover:border-[#A78BFA]'
                  }`}
                >
                  {cat || 'All Events'}
                </button>
              ))}
            </div>
          </div>

          <div className="hidden lg:block w-80 shrink-0 bg-[#050608] border border-[#B5F36D]/50 rounded-3xl p-4 shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-300">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#55D6BE] border-b border-zinc-800 pb-2 mb-3">
              <span>★ TICKETVERSE PASS</span>
              <span>VIP ACCESS</span>
            </div>
            <p className="font-display font-bold text-lg text-white mb-1">LIVE EXPERIENCES</p>
            <p className="text-xs text-[#9295A1] mb-3">Instant QR &amp; Atomic Seat Lock</p>
            <div className="h-6 w-full bg-[repeating-linear-gradient(90deg,#B5F36D_0px,#B5F36D_2px,transparent_2px,transparent_5px)] opacity-80 rounded-sm" />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <section
          aria-label="Search and filter events"
          className="bg-[#141821] rounded-2xl border border-slate-800 p-4 sm:p-5 mb-6 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                aria-label="Search by event name"
                placeholder="Event name..."
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <input
              type="text"
              aria-label="Filter by venue"
              placeholder="Venue..."
              value={venue}
              onChange={(e) => {
                setVenue(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as EventCategory | '');
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Categories</option>
              <option value="CONCERT">Concert</option>
              <option value="CONFERENCE">Conference</option>
              <option value="SPORTS">Sports</option>
              <option value="THEATRE">Theatre</option>
            </select>

            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                aria-label="Minimum price"
                placeholder="Min $"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="w-1/2 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                min="0"
                aria-label="Maximum price"
                placeholder="Max $"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-1/2 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {meta ? `${meta.total} event${meta.total === 1 ? '' : 's'} found` : ''}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse p-5"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-6 text-center text-rose-700"
          >
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
            <p className="text-slate-600 font-medium">No upcoming events match your criteria.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((ev) => (
                <EventCard key={ev.id} event={ev} onBookClick={setSelectedEvent} />
              ))}
            </div>

            {meta && meta.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {meta.page} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {selectedEvent && (
        <BookModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={loadEvents}
        />
      )}
    </div>
  );
}
