import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { searchEvents } from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { EventCategory, EventItem } from '../types';
import { EventCard } from '../components/EventCard';
import { EventsGridSkeleton } from '../components/LoadingSkeleton';
import { VenuzaLoader } from '../components/VenuzaLoader';
import { EmptyState, ErrorState } from '../components/StateViews';
import { useWishlist } from '../hooks/useWishlist';

const CATEGORIES: EventCategory[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

export const ExploreEventsPage: React.FC<{ title?: string }> = ({
  title = 'Explore Events',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [name, setName] = useState(searchParams.get('name') || '');
  const [venue, setVenue] = useState(searchParams.get('venue') || '');
  const [category, setCategory] = useState<EventCategory | ''>(
    (searchParams.get('category') as EventCategory) || ''
  );
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'dateTime_asc');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await searchEvents({
        name: name.trim() || undefined,
        venue: venue.trim() || undefined,
        category: category || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: 9,
      });
      setEvents(res.data);
      setTotalPages(res.meta.totalPages || 1);
      setTotal(res.meta.total || 0);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, [name, venue, category, minPrice, maxPrice, sort, page]);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams();
    if (name.trim()) next.set('name', name.trim());
    if (venue.trim()) next.set('venue', venue.trim());
    if (category) next.set('category', category);
    if (minPrice) next.set('minPrice', minPrice);
    if (maxPrice) next.set('maxPrice', maxPrice);
    if (sort) next.set('sort', sort);
    setSearchParams(next);
  };

  const resetFilters = () => {
    setName('');
    setVenue('');
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSort('dateTime_asc');
    setPage(1);
    setSearchParams({});
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F5F5F5]">{title}</h1>
            <p className="mt-1 text-sm text-[#9295A1]">
              {loading ? 'Searching...' : `${total} event${total === 1 ? '' : 's'} found`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="sm:hidden inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#15171D] px-4 py-2.5 text-sm font-medium text-[#F5F5F5]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#B5F36D]" />
            Filters
          </button>
        </div>

        {/* Search & Filter Bar */}
        <form
          onSubmit={applyFilters}
          className={`mb-8 rounded-2xl border border-white/10 bg-[#11131A] p-4 sm:p-5 space-y-4 ${
            showFilters ? 'block' : 'hidden sm:block'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Event name..."
                className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Venue or city..."
              className="w-full rounded-xl border border-white/10 bg-[#15171D] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
            />

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value as EventCategory | '');
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-white/10 bg-[#15171D] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort events"
              className="w-full rounded-xl border border-white/10 bg-[#15171D] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
            >
              <option value="dateTime_asc">Soonest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="dateTime_desc">Latest First</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Min $"
                className="w-24 rounded-xl border border-white/10 bg-[#15171D] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
              />
              <span className="text-xs text-[#9295A1]">to</span>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Max $"
                className="w-24 rounded-xl border border-white/10 bg-[#15171D] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-[#9295A1] hover:text-[#F5F5F5] transition"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B5F36D] px-4 py-2 text-xs font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                <Filter className="h-3.5 w-3.5" />
                Apply Filters
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="space-y-6">
            <VenuzaLoader />
            <EventsGridSkeleton count={6} />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No matching events"
            description="Try adjusting your search keywords, category, or price range."
            actionLabel="Clear Filters"
            onAction={resetFilters}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isWishlisted={isWishlisted(event.id)}
                  onToggleWishlist={toggleWishlist}
                  onBook={(ev) => navigate(`/events/${ev.id}`)}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-white/15 bg-[#15171D] px-4 py-2 text-sm font-medium text-[#F5F5F5] disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="px-3 text-sm text-[#9295A1]">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-xl border border-white/15 bg-[#15171D] px-4 py-2 text-sm font-medium text-[#F5F5F5] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
};
