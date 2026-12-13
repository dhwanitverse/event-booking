/*
  From Uiverse.io by zeeshan_2112 - https://uiverse.io/zeeshan_2112/shy-rattlesnake-3
  MIT License, Copyright (c) zeeshan_2112 (zeeshan khan)
*/

import React from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../types';
import './CyberTicketCard.css';

interface CyberTicketCardProps {
  event: EventItem;
}

export const CyberTicketCard: React.FC<CyberTicketCardProps> = ({ event }) => {
  const dateStr = new Date(event.dateTime).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link to={`/events/${event.id}`} className="tv-ct-canvas block">
      <div className="tv-ct-wrapper">
        <div className="tv-ct-ticket">
          <div className="tv-ct-main">
            <div className="tv-ct-content">
              <div className="tv-ct-header">
                <div className="tv-ct-logo">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  TICKETVERSE
                </div>
                <div className="tv-ct-type">{event.category}</div>
              </div>

              <div className="tv-ct-title">{event.name}</div>
              <div className="tv-ct-subtitle">{event.venue}</div>

              <div className="tv-ct-details">
                <div className="tv-ct-detail-item">
                  <span className="tv-ct-label">Date</span>
                  <span className="tv-ct-value">{dateStr}</span>
                </div>
                <div className="tv-ct-detail-item">
                  <span className="tv-ct-label">Price</span>
                  <span className="tv-ct-value">${Number(event.ticketPrice).toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div
              className="tv-ct-perforation"
              style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', transform: 'translateY(50%)' }}
            >
              <div className="tv-ct-perf-line" />
            </div>
          </div>

          <div className="tv-ct-stub">
            <div className="tv-ct-barcode-container">
              <div className="tv-ct-barcode" />
              <div className="tv-ct-barcode-id">{event.eventCode}</div>
            </div>
            <div className="tv-ct-admit">
              <div className="tv-ct-admit-text">Seats</div>
              <div className="tv-ct-admit-num">{event.seatsAvailable}</div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};
