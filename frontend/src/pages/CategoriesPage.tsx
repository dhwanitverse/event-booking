import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic2, Music, Sparkles, Theater, Trophy } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { fetchUpcomingEvents } from '../api/events';
import { EventCategory, EventItem } from '../types';
import { VenuzaLoader } from '../components/VenuzaLoader';

const CATEGORY_CARDS: {
  key: EventCategory;
  title: string;
  description: string;
  highlights: string[];
  image: string;
  icon: React.ReactNode;
  accent: string;
}[] = [
  {
    key: 'CONCERT',
    title: 'Concerts & Music',
    description: 'Arena tours, indie showcases, electronic nights, and live music festivals.',
    highlights: ['Live Bands & DJs', 'Stadium & Club Venues', 'VIP & General Passes'],
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=900&q=80',
    icon: <Music className="h-6 w-6 text-[#A78BFA]" />,
    accent: 'border-[#A78BFA]/30 hover:border-[#A78BFA]',
  },
  {
    key: 'CONFERENCE',
    title: 'Tech & Conferences',
    description: 'Developer summits, AI keynotes, product workshops, and networking.',
    highlights: ['Keynote Speakers', 'Hands-on Workshops', 'Networking Lounges'],
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    icon: <Mic2 className="h-6 w-6 text-[#55D6BE]" />,
    accent: 'border-[#55D6BE]/30 hover:border-[#55D6BE]',
  },
  {
    key: 'SPORTS',
    title: 'Sports & Arenas',
    description: 'Championship finals, stadium fixtures, and live athletic events.',
    highlights: ['Championship Matches', 'Arena Seating', 'Instant Entry Passes'],
    image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    icon: <Trophy className="h-6 w-6 text-[#B5F36D]" />,
    accent: 'border-[#B5F36D]/30 hover:border-[#B5F36D]',
  },
  {
    key: 'THEATRE',
    title: 'Theatre & Arts',
    description: 'Stage dramas, stand-up comedy specials, musicals, and cultural shows.',
    highlights: ['Stand-up Comedy', 'Stage Productions', 'Evening Performances'],
    image: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80',
    icon: <Theater className="h-6 w-6 text-amber-300" />,
    accent: 'border-amber-400/30 hover:border-amber-400',
  },
];

export const CategoriesPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingEvents(1, 50)
      .then((res) => setEvents(res.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, []);

  const countFor = (cat: EventCategory) => events.filter((e) => e.category === cat).length;

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#B5F36D]/30 bg-[#B5F36D]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#B5F36D]">
            <Sparkles className="h-3.5 w-3.5" />
            Explore by Vibe
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#F5F5F5]">
            Event Categories
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[#9295A1]">
            Choose a category to explore live events, compare venues, and book verified digital passes.
          </p>
        </div>

        {loading ? (
          <VenuzaLoader />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CATEGORY_CARDS.map((cat) => {
              const count = countFor(cat.key);
              return (
                <Link
                  key={cat.key}
                  to={`/events?category=${cat.key}`}
                  className={`group relative overflow-hidden rounded-3xl border bg-[#050608] transition-all duration-300 hover:-translate-y-1 ${cat.accent}`}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="h-full w-full object-cover opacity-65 group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/40 to-transparent" />
                    <div className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#08090D]/85 border border-white/15 backdrop-blur-md">
                      {cat.icon}
                    </div>
                    <span className="absolute top-4 right-4 rounded-full bg-[#08090D]/85 border border-white/15 px-3 py-1 text-xs font-semibold text-[#B5F36D]">
                      {count} {count === 1 ? 'Event' : 'Events'}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-2xl font-bold text-[#F5F5F5] group-hover:text-[#B5F36D] transition-colors">
                        {cat.title}
                      </h2>
                      <ArrowRight className="h-5 w-5 text-[#9295A1] group-hover:text-[#B5F36D] group-hover:translate-x-1 transition-all" />
                    </div>
                    <p className="text-sm text-[#9295A1]">{cat.description}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {cat.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-full border border-white/10 bg-[#15171D] px-3 py-1 text-[11px] text-[#F5F5F5]"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="rounded-3xl border border-white/10 bg-[#15171D] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-xl font-bold text-[#F5F5F5]">
              Not sure what you&apos;re looking for?
            </h3>
            <p className="mt-1 text-sm text-[#9295A1]">
              Search across all categories, cities, dates, and price ranges.
            </p>
          </div>
          <Link
            to="/events"
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#B5F36D] px-6 py-3 text-sm font-bold text-[#08090D] hover:bg-[#c5f788] transition"
          >
            Explore All Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </MainLayout>
  );
};
