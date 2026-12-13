import React from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="no-print border-t border-white/10 bg-[#050608] text-[#9295A1]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link to="/" className="inline-flex items-center">
              <span className="font-display text-lg font-bold tracking-[0.14em] text-[#748BFF]">
                VENUZA
              </span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[#9295A1]">
              Every Event Has a Story. Every Ticket Gets You Inside.
            </p>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#F5F5F5]">Discover</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/events" className="hover:text-[#B5F36D] transition">Explore Events</Link></li>
              <li><Link to="/categories" className="hover:text-[#B5F36D] transition">Categories</Link></li>
              <li><Link to="/search" className="hover:text-[#B5F36D] transition">Search Events</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#B5F36D] transition">Saved Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#F5F5F5]">Support</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-[#B5F36D] transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#B5F36D] transition">Contact Us</Link></li>
              <li><Link to="/help" className="hover:text-[#B5F36D] transition">Help & Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#F5F5F5]">Legal</h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li><Link to="/terms" className="hover:text-[#B5F36D] transition">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="hover:text-[#B5F36D] transition">Privacy Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-[#B5F36D] transition">Cancellation & Refunds</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} TICKETVERSE. All rights reserved.</p>
          <p className="text-[#9295A1]">Verified Digital Passes • Instant Seat Confirmation</p>
        </div>
      </div>
    </footer>
  );
};
