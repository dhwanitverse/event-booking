import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#050608] text-[#9295A1] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-[#B5F36D] text-[#050608]">
            <Ticket className="w-4 h-4" />
          </span>
          <span className="font-display font-bold text-white tracking-tight">
            TICKET<span className="text-[#B5F36D]">VERSE</span>
          </span>
          <span className="text-xs text-zinc-500 ml-2">
            Every event has a story. Every ticket gets you inside.
          </span>
        </div>

        <nav className="flex items-center gap-6 text-xs font-medium" aria-label="Footer navigation">
          <Link to="/" className="hover:text-[#B5F36D] transition">
            Explore Events
          </Link>
          <Link to="/my-bookings" className="hover:text-[#B5F36D] transition">
            My Tickets
          </Link>
          <span className="text-zinc-600">&copy; {new Date().getFullYear()} TICKETVERSE</span>
        </nav>
      </div>
    </footer>
  );
}
