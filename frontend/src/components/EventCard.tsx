import { Calendar, MapPin, Users } from 'lucide-react';
import { EventCategory, EventItem } from '../types';

const categoryColors: Record<EventCategory, string> = {
  CONCERT: 'bg-purple-100 text-purple-800',
  CONFERENCE: 'bg-sky-100 text-sky-800',
  SPORTS: 'bg-emerald-100 text-emerald-800',
  THEATRE: 'bg-amber-100 text-amber-800',
};

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

export function EventCard({ event, onBookClick }: EventCardProps) {
  const isSoldOut = event.seatsAvailable <= 0;
  const isStarted = new Date(event.dateTime) <= new Date();
  const isDisabled = isSoldOut || isStarted;

  return (
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${categoryColors[event.category]}`}
          >
            {event.category}
          </span>
          <span className="text-xs font-mono text-slate-400">{event.eventCode}</span>
        </div>

        <h2 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2">{event.name}</h2>

        <div className="space-y-1.5 text-sm text-slate-600 mb-4">
          <p className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{new Date(event.dateTime).toLocaleString()}</span>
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
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <span className="text-xs text-slate-500 block">Price</span>
          <span className="text-lg font-bold text-slate-900">${event.ticketPrice}</span>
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
          className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition"
        >
          {isStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book'}
        </button>
      </div>
    </article>
  );
}
