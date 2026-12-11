import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventCategory, EventItem } from '../types';

const categoryImages: Record<EventCategory, string> = {
  CONCERT: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=800&q=80',
  CONFERENCE: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
  SPORTS: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  THEATRE: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
};

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const eventDate = new Date(event.dateTime);
  const isStarted = eventDate <= new Date();
  const isDisabled = isSoldOut || isStarted;

  return (
    <article className="relative w-full h-full bg-[#11131A] text-[#F5F5F5] rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-200 border border-zinc-800 hover:border-[#B5F36D]/60 flex flex-col justify-between overflow-hidden group">
      {/* Subtle scalloped top & bottom ticket perforations */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-2 bg-[radial-gradient(circle_at_8px_0,#08090D_5px,transparent_5.5px)] bg-[length:16px_8px]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-2 bg-[radial-gradient(circle_at_8px_8px,#08090D_5px,transparent_5.5px)] bg-[length:16px_8px]"
      />

      <div className="pt-2">
        <div className="relative h-36 -mx-6 -mt-8 mb-4 overflow-hidden">
          <img
            src={categoryImages[event.category]}
            alt={event.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-[#11131A]/30 to-transparent" />
          <span className="absolute top-4 left-4 text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#08090D]/80 backdrop-blur border border-[#B5F36D]/60 text-[#B5F36D]">
            {event.category}
          </span>
          <span className="absolute top-4 right-4 text-[11px] font-mono px-2 py-0.5 rounded bg-[#08090D]/80 text-zinc-300">
            {event.eventCode}
          </span>
        </div>

        <h2 className="font-display text-xl font-bold text-white mb-2 line-clamp-2 min-h-[3.5rem] group-hover:text-[#B5F36D] transition-colors">
          {event.name}
        </h2>

        <p className="font-display text-3xl font-extrabold text-white tabular-nums mb-4">
          ${event.ticketPrice}
          <span className="text-xs font-normal text-[#9295A1] ml-1">/ ticket</span>
        </p>

        <div className="border-t border-zinc-800 pt-4 space-y-2 text-xs text-[#9295A1] mb-6">
          <p className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#55D6BE] shrink-0" />
            <span className="truncate text-zinc-300">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#A78BFA] shrink-0" />
            <span className="text-zinc-300">{eventDate.toLocaleString()}</span>
          </p>
          <p className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#B5F36D] shrink-0" />
            <span className="tabular-nums text-zinc-300">
              {isSoldOut ? (
                <span className="text-rose-400 font-semibold">Sold out</span>
              ) : (
                `${event.seatsAvailable} / ${event.totalSeats} seats left`
              )}
            </span>
          </p>
        </div>
      </div>

      <button
        type="button"
        disabled={isDisabled}
        onClick={() => onBookClick(event)}
        title={
          isStarted
            ? 'Event has already started'
            : isSoldOut
              ? 'This event is sold out'
              : 'Book tickets'
        }
        className="w-full py-2.5 px-4 rounded-full border border-zinc-700 bg-[#08090D] hover:bg-[#B5F36D] hover:text-[#050608] hover:border-[#B5F36D] text-sm font-bold text-white flex items-center justify-between transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span>{isStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Get a ticket'}</span>
        <span className="w-7 h-7 rounded-full bg-[#B5F36D] text-[#050608] flex items-center justify-center">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </button>
    </article>
  );
}
