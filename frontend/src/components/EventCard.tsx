import { ArrowUpRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventItem } from '../types';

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
    <article className="relative bg-[#11131A] text-[#F5F5F5] rounded-2xl p-6 shadow-xl hover:-translate-y-1 transition-all duration-200 border border-zinc-800 hover:border-[#B5F36D]/60 flex flex-col justify-between overflow-hidden group">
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
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-[#B5F36D]/50 text-[#B5F36D]">
            {event.category}
          </span>
          <span className="text-[11px] font-mono text-[#9295A1]">{event.eventCode}</span>
        </div>

        <h2 className="font-display text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-[#B5F36D] transition-colors">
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
