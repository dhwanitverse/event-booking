/*
  From Uiverse.io by JohnnyCSilva - https://uiverse.io/JohnnyCSilva/quick-chicken-16
  MIT License, Copyright (c) JohnnyCSilva (João Silva)
*/

import React from 'react';
import './VenuzaStepCard.css';

interface VenuzaStepCardProps {
  step: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export const VenuzaStepCard: React.FC<VenuzaStepCardProps> = ({
  step,
  title,
  description,
  imageUrl,
}) => (
  <div className="tv-jcs-card mx-auto">
    {imageUrl && (
      <>
        <img
          src={imageUrl}
          alt={title}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/60 to-transparent" />
      </>
    )}
    <svg
      className="tv-jcs-img"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 784.37 1277.39"
      aria-hidden="true"
    >
      <g>
        <polygon fill="#343434" points="392.07,0 383.5,29.11 383.5,873.74 392.07,882.29 784.13,650.54" />
        <polygon fill="#8C8C8C" points="392.07,0 0,650.54 392.07,882.29 392.07,472.33" />
        <polygon fill="#3C3C3B" points="392.07,956.52 387.24,962.41 387.24,1263.28 392.07,1277.38 784.37,724.89" />
        <polygon fill="#8C8C8C" points="392.07,1277.38 392.07,956.52 0,724.89" />
        <polygon fill="#141414" points="392.07,882.29 784.13,650.54 392.07,472.33" />
        <polygon fill="#393939" points="0,650.54 392.07,882.29 392.07,472.33" />
      </g>
    </svg>
    <div className="tv-jcs-textBox">
      <span className="tv-jcs-step">STEP {step}</span>
      <p className="tv-jcs-head">{title}</p>
      <p className="tv-jcs-desc">{description}</p>
    </div>
  </div>
);
