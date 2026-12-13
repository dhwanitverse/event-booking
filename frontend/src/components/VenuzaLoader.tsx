/*
  From Uiverse.io by boryanakrasteva - https://uiverse.io/boryanakrasteva/ancient-quail-68
  MIT License, Copyright (c) boryanakrasteva (Boryana)
*/

import React from 'react';
import './VenuzaLoader.css';

export const VenuzaLoader: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex flex-col items-center justify-center gap-6 py-12" role="status" aria-label={label || 'Loading'}>
    <div className="tv-hc-honeycomb">
      <div />
      <div />
      <div />
      <div />
      <div />
      <div />
      <div />
    </div>
    {label && <p className="text-xs text-[#9295A1]">{label}</p>}
  </div>
);
