import React from 'react';

export const EventCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-white/10 bg-[#15171D] p-5 animate-pulse">
    <div className="h-40 rounded-xl bg-white/5 mb-4" />
    <div className="h-4 w-24 rounded bg-white/10 mb-3" />
    <div className="h-6 w-3/4 rounded bg-white/10 mb-2" />
    <div className="h-4 w-1/2 rounded bg-white/5 mb-4" />
    <div className="flex justify-between items-center pt-3 border-t border-white/10">
      <div className="h-5 w-20 rounded bg-white/10" />
      <div className="h-9 w-24 rounded-lg bg-white/10" />
    </div>
  </div>
);

export const EventsGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <EventCardSkeleton key={i} />
    ))}
  </div>
);
