import { Calendar, MapPin, Users, Flame } from 'lucide-react';
import { EventCategory, EventItem } from '../types';

const categoryBanners: Record<EventCategory, string> = {
  CONCERT: 'from-rose-600 via-pink-600 to-purple-700',
  CONFERENCE: 'from-slate-800 via-indigo-800 to-sky-700',
  SPORTS: 'from-emerald-600 via-teal-600 to-cyan-700',
  THEATRE: 'from-amber-600 via-orange-600 to-rose-700',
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

  const availabilityPct =
    event.totalSeats > 0 ? Math.round((event.seatsAvailable / event.totalSeats) * 100) : 0;
  const isSellingFast = !isSoldOut && !isStarted && availabilityPct <= 25;

  const month = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const day = eventDate.getDate();

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col justify-between group">
      <div>
        <div
          className={`h-28 bg-gradient-to-r ${categoryBanners[event.category]} p-4 flex items-start justify-between relative`}
        >
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-black/30 text-white backdrop-blur-sm w-fit">
              {event.category}
            </span>
            {isSellingFast && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 shadow-sm w-fit">
                <Flame className="w-3 h-3" />
                Selling Fast
              </span>
            )}
          </div>
          <div className="bg-white text-slate-900 rounded-xl px-2.5 py-1 text-center shadow-sm">
            <span className="block text-[10px] font-bold text-rose-600 leading-tight">{month}</span>
            <span className="block text-base font-extrabold leading-tight">{day}</span>
          </div>
        </div>

        <div className="p-5">
          <span className="text-[11px] font-mono text-slate-400">{event.eventCode}</span>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5 mb-3 line-clamp-2 group-hover:text-rose-600 transition-colors">
            {event.name}
          </h2>

          <div className="space-y-1.5 text-sm text-slate-600 mb-4">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{eventDate.toLocaleString()}</span>
            </p>
            <p className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {isSoldOut ? (
                  <span className="text-rose-600 font-semibold">Sold out</span>
                ) : (
                  `${event.seatsAvailable} / ${event.totalSeats} seats left`
                )}
              </span>
            </p>
          </div>

          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isSoldOut
                  ? 'bg-rose-500'
                  : isSellingFast
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${availabilityPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 block">Starting from</span>
          <span className="text-xl font-extrabold text-slate-900">${event.ticketPrice}</span>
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
          className="px-5 py-2.5 rounded-xl text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 shadow-sm disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition"
        >
          {isStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </article>
  );
}
