/*
  From Uiverse.io by dexter-st - https://uiverse.io/dexter-st/slippery-bird-76
  MIT License, Copyright (c) dexter-st
*/

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Heart, MapPin, Sparkles, Ticket } from 'lucide-react';
import { EventItem } from '../types';
import { Barcode } from './Barcode';
import { QRCode } from './QRCode';
import './HolographicTicket.css';

interface HolographicTicketProps {
  event: EventItem;
  isWishlisted?: boolean;
  onToggleWishlist?: (eventId: string) => void;
  onBook?: (event: EventItem) => void;
}

export const HolographicTicket: React.FC<HolographicTicketProps> = ({
  event,
  isWishlisted = false,
  onToggleWishlist,
  onBook,
}) => {
  const isSoldOut = event.seatsAvailable <= 0;
  const dateObj = new Date(event.dateTime);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="tv-holo-wrapper">
      <div className="tv-holo-ticket">
        <div className="tv-holo-surface">
          <div className="tv-holo-shimmer" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12">
            {/* Main Ticket Section */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B5F36D] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#08090D]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {event.category}
                  </span>
                  <span className="font-mono text-xs text-[#9295A1]">{event.eventCode}</span>
                </div>

                {onToggleWishlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(event.id)}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className={`rounded-full p-2 border transition ${
                      isWishlisted
                        ? 'border-rose-400/50 bg-rose-500/20 text-rose-400'
                        : 'border-white/15 bg-white/5 text-[#F5F5F5] hover:border-[#B5F36D]/60'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>
                )}
              </div>

              <div>
                <Link to={`/events/${event.id}`} className="group block">
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F5F5] group-hover:text-[#B5F36D] transition-colors">
                    {event.name}
                  </h3>
                </Link>
                {event.description && (
                  <p className="mt-2 text-sm text-[#9295A1] line-clamp-2">{event.description}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="h-4 w-4 text-[#A78BFA] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#9295A1]">Date & Time</p>
                    <p className="font-medium text-[#F5F5F5]">
                      {formattedDate} • {formattedTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#55D6BE] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#9295A1]">Venue</p>
                    <p className="font-medium text-[#F5F5F5]">{event.venue}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Perforated Detachable Stub */}
            <div className="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-white/20 bg-[#08090D]/80 p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#9295A1]">Starting At</p>
                  <p className="font-display text-2xl font-bold text-[#B5F36D]">
                    ${Number(event.ticketPrice).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[#9295A1]">
                  <Ticket className="h-3.5 w-3.5 text-[#A78BFA]" />
                  <span>{isSoldOut ? 'Sold Out' : `${event.seatsAvailable} left`}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 text-[#9295A1]/70">
                  <Barcode value={event.eventCode} height={28} />
                </div>
                <QRCode value={`TICKETVERSE:${event.id}:${event.eventCode}`} size={64} />
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/events/${event.id}`}
                  className="flex-1 text-center rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-[#F5F5F5] hover:bg-white/10 transition"
                >
                  View Event
                </Link>
                {onBook && (
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => onBook(event)}
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#B5F36D] py-2.5 text-xs font-bold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-40 transition"
                  >
                    {isSoldOut ? 'Sold Out' : 'Book Now'}
                    {!isSoldOut && <ArrowRight className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
