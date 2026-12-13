/*
  From Uiverse.io by ilkhoeri - https://uiverse.io/ilkhoeri/swift-panda-38
  MIT License, Copyright (c) ilkhoeri (ilkhoeri)
*/

import React from 'react';
import { Link } from 'react-router-dom';
import './VenuzaOrbitCarousel.css';

const ORBIT_ITEMS = [
  { label: 'Concerts', cat: 'CONCERT', color: '181, 243, 109', img: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=400&q=80' },
  { label: 'Tech Summits', cat: 'CONFERENCE', color: '85, 214, 190', img: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=400&q=80' },
  { label: 'Sports', cat: 'SPORTS', color: '167, 139, 250', img: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=400&q=80' },
  { label: 'Theatre', cat: 'THEATRE', color: '252, 208, 142', img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=400&q=80' },
  { label: 'Festivals', cat: 'CONCERT', color: '142, 249, 252', img: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=400&q=80' },
  { label: 'Workshops', cat: 'CONFERENCE', color: '215, 252, 142', img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80' },
  { label: 'Comedy', cat: 'THEATRE', color: '252, 142, 239', img: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=400&q=80' },
  { label: 'Live Tours', cat: 'CONCERT', color: '142, 252, 204', img: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80' },
  { label: 'Arenas', cat: 'SPORTS', color: '204, 142, 252', img: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=400&q=80' },
  { label: 'Keynotes', cat: 'CONFERENCE', color: '142, 202, 252', img: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=400&q=80' },
];

export const VenuzaOrbitCarousel: React.FC = () => (
  <div className="tv-ilk-wrapper">
    <div
      className="tv-ilk-inner"
      style={{ '--quantity': ORBIT_ITEMS.length } as React.CSSProperties}
    >
      {ORBIT_ITEMS.map((item, idx) => (
        <Link
          key={item.label}
          to={`/events?category=${item.cat}`}
          className="tv-ilk-card"
          style={
            {
              '--index': idx,
              '--color-card': item.color,
            } as React.CSSProperties
          }
        >
          <div className="tv-ilk-img">
            <img
              src={item.img}
              alt={item.label}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-transparent to-transparent" />
            <span className="absolute bottom-2 left-2 right-2 text-[11px] font-bold uppercase tracking-wider text-[#F5F5F5]">
              {item.label}
            </span>
          </div>
        </Link>
      ))}
    </div>
  </div>
);
