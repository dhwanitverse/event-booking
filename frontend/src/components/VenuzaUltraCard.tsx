/*
  From Uiverse.io by mihocsaszilard - https://uiverse.io/mihocsaszilard/rare-fox-73
  MIT License, Copyright (c) mihocsaszilard (Mihocsa Szilard)
*/

import React from 'react';
import './VenuzaUltraCard.css';

export const VenuzaUltraCard: React.FC = () => (
  <div className="tv-ms-container">
    <div className="tv-ms-border">
      <div className="tv-ms-card">
        <div className="tv-ms-shadow">
          <div className="tv-ms-content">
            <img
              src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80"
              alt="Live festival crowd"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#050608]/80 via-transparent to-[#A78BFA]/25" />
            <p className="tv-ms-rev">VENUZA</p>
            <p className="tv-ms-ultra-text">ALL-ACCESS PASS</p>
            <p className="tv-ms-master-text">verified</p>
            <p className="tv-ms-master tv-ms-master-one" />
            <p className="tv-ms-master" />
            <div className="tv-ms-chip" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  </div>
);
