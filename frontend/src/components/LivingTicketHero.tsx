import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export function LivingTicketHero() {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - y) * 18,
      rotateY: (x - 0.5) * 18,
      glowX: x * 100,
      glowY: y * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hidden lg:block w-80 shrink-0 [perspective:1000px]"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          backgroundImage: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(181,243,109,0.18), transparent 60%)`,
        }}
        className="relative bg-[#050608] border border-[#B5F36D]/60 rounded-3xl p-5 shadow-2xl transition-transform duration-150 ease-out"
      >
        <span className="w-4 h-4 rounded-full bg-[#08090D] absolute -left-2 top-1/2 -translate-y-1/2" />
        <span className="w-4 h-4 rounded-full bg-[#08090D] absolute -right-2 top-1/2 -translate-y-1/2" />

        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#55D6BE] border-b border-zinc-800 pb-2 mb-3">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> TICKETVERSE PASS
          </span>
          <span>VIP ACCESS</span>
        </div>

        <p className="font-display font-bold text-xl text-white mb-1">LIVE EXPERIENCES</p>
        <p className="text-xs text-[#9295A1] mb-4">Instant QR &amp; Atomic Seat Lock</p>

        <div className="h-6 w-full bg-[repeating-linear-gradient(90deg,#B5F36D_0px,#B5F36D_2px,transparent_2px,transparent_5px)] opacity-85 rounded-sm" />
      </div>
    </div>
  );
}
