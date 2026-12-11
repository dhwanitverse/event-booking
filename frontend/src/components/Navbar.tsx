import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Menu, Shield, Ticket, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const linkClass = (path: string) =>
    `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-[#B5F36D] text-[#050608] font-bold'
        : 'text-[#9295A1] hover:bg-[#11131A] hover:text-[#F5F5F5]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#08090D]/95 backdrop-blur border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-xl tracking-tight">
              <span className="p-1.5 rounded-lg bg-[#B5F36D] text-[#050608]">
                <Ticket className="w-5 h-5" />
              </span>
              <span>
                TICKET<span className="text-[#B5F36D]">VERSE</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              <Link to="/" className={linkClass('/')}>
                Explore Events
              </Link>
              <Link to="/my-bookings" className={linkClass('/my-bookings')}>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  My Tickets
                </span>
              </Link>
              {isAdmin && (
                <Link to="/admin" className={linkClass('/admin')}>
                  <span className="inline-flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    Admin
                  </span>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-sm text-[#9295A1]">
              {user?.name}{' '}
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#11131A] text-[#A78BFA] font-semibold border border-zinc-800">
                {user?.role}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-[#9295A1] hover:bg-rose-600/20 hover:text-rose-400 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open full menu"
              className="p-2 rounded-lg border border-zinc-800 text-zinc-300 hover:border-[#FF5C1B] hover:text-[#FF5C1B] transition"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Editorial Navigation Menu"
          className="fixed inset-0 z-50 bg-gradient-to-br from-[#FF5C1B] via-[#FF6A1A] to-[#FF8A1E] text-[#050608] flex flex-col justify-between p-6 sm:p-12"
        >
          <div className="flex items-center justify-between border-b border-black/20 pb-4">
            <span className="font-display font-bold text-xl tracking-tight">TICKETVERSE</span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="w-11 h-11 rounded-full border border-black/40 flex items-center justify-center hover:bg-black hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col items-end gap-3 my-auto">
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="font-display text-4xl sm:text-6xl font-bold text-white/90 hover:text-black transition"
            >
              Explore Events
            </Link>
            <Link
              to="/my-bookings"
              onClick={() => setMenuOpen(false)}
              className="font-display text-4xl sm:text-6xl font-bold text-white/90 hover:text-black transition"
            >
              My Tickets
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="font-display text-4xl sm:text-6xl font-bold text-white/90 hover:text-black transition"
              >
                Admin
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="font-display text-4xl sm:text-6xl font-bold text-black/80 hover:text-white transition"
            >
              Logout
            </button>
          </nav>

          <p className="text-xs font-medium text-black/70">
            Every event has a story. Every ticket gets you inside.
          </p>
        </div>
      )}
    </>
  );
}
