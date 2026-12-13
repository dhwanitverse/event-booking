import React from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { Flame, Heart, MapPin, Ticket } from 'lucide-react';
import { EventItem } from '../types';
import { Barcode } from './Barcode';

interface EventCardProps {
  event: EventItem;
  onBook?: (event: EventItem) => void;
  onBookClick?: (event: EventItem) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (eventId: string) => void;
}

const categoryImages: Record<string, string[]> = {
  CONCERT: [
    'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=900&q=80',
  ],
  CONFERENCE: [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=80',
  ],
  SPORTS: [
    'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80',
  ],
  THEATRE: [
    'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=900&q=80',
  ],
};

function getEventImage(category: string, id: string): string {
  const list = categoryImages[category] || categoryImages.CONCERT;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return list[hash % list.length];
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onBook,
  onBookClick,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const handleBook = onBook ?? onBookClick;
  const inRouter = useInRouterContext();
  const isSoldOut = event.seatsAvailable <= 0;
  const isPast = new Date(event.dateTime) <= new Date();
  const isDisabled = isSoldOut || isPast;
  const isSellingFast =
    !isSoldOut && event.totalSeats > 0 && event.seatsAvailable / event.totalSeats <= 0.2;

  const dateObj = new Date(event.dateTime);
  const monthStr = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const dayStr = dateObj.toLocaleDateString('en-US', { day: '2-digit' });
  const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const TitleContent = (
    <h3 className="font-display text-xl font-bold text-[#F5F5F5] line-clamp-2 leading-tight group-hover:text-[#B5F36D] transition-colors">
      {event.name}
    </h3>
  );

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#050608] transition-all duration-300 hover:-translate-y-1 hover:border-[#B5F36D]/60 hover:shadow-[0_20px_50px_-15px_rgba(181,243,109,0.25)]">
      {/* Large Cinematic Event Poster */}
      <div className="relative h-52 overflow-hidden bg-[#11131A]">
        <img
          src={getEventImage(event.category, event.id)}
          alt={event.name}
          className="h-full w-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/40 to-transparent" />

        {/* Top Bar: Neon Lime Category + Wishlist */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[#B5F36D] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#08090D] shadow-md">
            {event.category}
          </span>

          <div className="flex items-center gap-2">
            {isSellingFast && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#A78BFA]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#08090D]">
                <Flame className="h-3 w-3" />
                Selling Fast
              </span>
            )}
            {onToggleWishlist && (
              <button
                type="button"
                onClick={() => onToggleWishlist(event.id)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`rounded-full p-2 border backdrop-blur-md transition ${
                  isWishlisted
                    ? 'border-rose-400/50 bg-rose-500/25 text-rose-400'
                    : 'border-white/20 bg-black/50 text-[#F5F5F5] hover:border-[#B5F36D]/60'
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Floating Date Badge */}
        <div className="absolute bottom-4 right-4 rounded-2xl border border-white/15 bg-[#08090D]/90 backdrop-blur-md px-3 py-2 text-center shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#B5F36D]">{monthStr}</p>
          <p className="font-display text-xl font-bold leading-none text-[#F5F5F5]">{dayStr}</p>
        </div>
      </div>

      {/* Main Ticket Body */}
      <div className="px-5 pt-4 pb-4 space-y-3">
        {inRouter ? (
          <Link to={`/events/${event.id}`} className="block">
            {TitleContent}
          </Link>
        ) : (
          TitleContent
        )}

        <div className="flex items-center justify-between gap-3 text-xs text-[#9295A1]">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 text-[#55D6BE] shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <span className="shrink-0 font-mono text-[11px] text-[#9295A1]">{timeStr}</span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#9295A1]">
          <Ticket className="h-3.5 w-3.5 text-[#A78BFA] shrink-0" />
          {isSoldOut ? (
            <span className="font-semibold text-red-400">Sold Out</span>
          ) : (
            <span>
              <strong className="text-[#F5F5F5]">{event.seatsAvailable}</strong> of {event.totalSeats} seats left
            </span>
          )}
        </div>
      </div>

      {/* Perforated Divider with Side Notches */}
      <div className="relative flex items-center">
        <div className="h-5 w-5 -ml-2.5 rounded-full bg-[#08090D] border-r border-white/15" />
        <div className="flex-1 perforation-line-x" />
        <div className="h-5 w-5 -mr-2.5 rounded-full bg-[#08090D] border-l border-white/15" />
      </div>

      {/* Detachable Ticket Stub */}
      <div className="bg-[#08090D]/90 px-5 py-4 flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-[#9295A1]">{event.eventCode}</p>
          <p className="font-display text-xl font-bold text-[#F5F5F5]">
            ${Number(event.ticketPrice).toFixed(2)}
          </p>
        </div>

        <div className="hidden sm:block w-20 text-[#9295A1]/40">
          <Barcode value={event.eventCode} height={22} />
        </div>

        <div className="flex items-center gap-2">
          {handleBook && (
            <button
              type="button"
              disabled={isDisabled}
              onClick={() => handleBook(event)}
              className="rounded-xl bg-[#B5F36D] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#08090D] hover:bg-[#c5f788] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {isSoldOut ? 'Sold Out' : isPast ? 'Started' : 'Book'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
