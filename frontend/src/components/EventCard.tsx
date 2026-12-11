import { Sparkles, MapPin } from 'lucide-react';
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

  const month = eventDate.toLocaleString('en-US', { month: 'long' });
  const day = eventDate.getDate();
  const timeStr = eventDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className="relative bg-[#050608] text-[#F5F5F5] rounded-3xl p-3.5 shadow-xl hover:-translate-y-1 transition-all duration-200 border border-zinc-800 hover:border-[#B5F36D]/50 overflow-hidden">
      {/* Outer left & right ticket notches */}
      <span className="w-5 h-5 rounded-full bg-[#08090D] absolute -left-2.5 top-1/2 -translate-y-1/2 z-10" />
      <span className="w-5 h-5 rounded-full bg-[#08090D] absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />

      <div className="flex flex-col sm:flex-row items-stretch">
        {/* Main Ticket Body */}
        <div className="flex-1 border border-emerald-400/50 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-center gap-2 text-[10px] tracking-[0.2em] uppercase text-emerald-300/90 border-b border-emerald-400/30 pb-2 mb-3">
              <Sparkles className="w-3 h-3" />
              <span>EventPass Presents</span>
              <Sparkles className="w-3 h-3" />
            </div>

            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-base sm:text-lg font-extrabold uppercase tracking-wide border border-indigo-400/60 rounded-tr-2xl rounded-bl-2xl px-3 py-1.5 line-clamp-2 flex-1">
                {event.name}
              </h2>
              <span className="w-8 h-8 rounded-full border border-indigo-400/60 flex items-center justify-center text-rose-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] mb-3">
              <span className="px-2.5 py-0.5 rounded-full border border-orange-400/70 text-orange-300">
                {month} {day}
              </span>
              <span className="px-2.5 py-0.5 rounded-full border border-amber-400/70 text-amber-300">
                {timeStr}
              </span>
              <span className="px-2.5 py-0.5 rounded-full border border-indigo-400/70 text-indigo-300">
                {event.category}
              </span>
            </div>
          </div>

          <div className="border border-rose-400/40 rounded-xl p-2.5 text-xs grid grid-cols-3 gap-2 text-center bg-white/[0.02]">
            <div>
              <span className="block text-[10px] text-slate-400">Venue</span>
              <span className="font-semibold text-slate-200 truncate block" title={event.venue}>
                <MapPin className="w-3 h-3 inline mr-0.5 text-rose-400" />
                {event.venue}
              </span>
            </div>
            <div className="border-x border-rose-400/30 px-1">
              <span className="block text-[10px] text-slate-400">Seats</span>
              <span className="font-bold text-emerald-300 tabular-nums">
                {isSoldOut ? '0' : `${event.seatsAvailable}/${event.totalSeats}`}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-400">Price</span>
              <span className="font-extrabold text-white tabular-nums">${event.ticketPrice}</span>
            </div>
          </div>
        </div>

        {/* Dashed Tear Line */}
        <div className="hidden sm:flex flex-col items-center justify-center px-2">
          <div className="h-full border-l-2 border-dashed border-slate-700" />
        </div>

        {/* Right Ticket Stub */}
        <div className="sm:w-36 mt-3 sm:mt-0 border border-emerald-400/50 rounded-2xl p-3 flex flex-col justify-between items-center text-center">
          <div className="w-full">
            <span className="text-[10px] font-mono text-slate-400 block mb-1">
              {event.eventCode}
            </span>
            <div className="h-7 w-full bg-[repeating-linear-gradient(90deg,#fff_0px,#fff_2px,transparent_2px,transparent_5px)] opacity-80 rounded-sm mb-2" />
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
            className="w-full py-2 px-3 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[#B5F36D] text-[#050608] hover:bg-[#a3e655] disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed transition"
          >
            {isStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
          </button>
        </div>
      </div>
    </article>
  );
}
