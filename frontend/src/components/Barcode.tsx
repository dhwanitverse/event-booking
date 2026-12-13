import React from 'react';

interface BarcodeProps {
  value: string;
  height?: number;
  className?: string;
}

export const Barcode: React.FC<BarcodeProps> = ({ value, height = 40, className = '' }) => {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < Math.max(value.length, 16); i++) {
    const code = value.charCodeAt(i % value.length);
    const w = (code % 3) + 1;
    const gap = ((code >> 2) % 2) + 1.5;
    bars.push({ x, w });
    x += w + gap;
  }

  return (
    <svg
      viewBox={`0 0 ${x} ${height}`}
      height={height}
      className={`w-full ${className}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Barcode ${value}`}
    >
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y={0} width={b.w} height={height} fill="currentColor" />
      ))}
    </svg>
  );
};
