import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Menu,
  Search,
  Shield,
  Ticket,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Explore' },
    { to: '/categories', label: 'Categories' },
    { to: '/search', label: 'Search' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-[#08090D]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center">
          <span className="font-display text-xl font-bold tracking-[0.14em] text-[#748BFF]">
            VENUZA
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                isActive(item.to)
                  ? 'bg-white/10 text-[#B5F36D]'
                  : 'text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {isAuthenticated && (
            <>
              <Link
                to="/my-bookings"
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive('/my-bookings')
                    ? 'bg-white/10 text-[#B5F36D]'
                    : 'text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]'
                }`}
              >
                My Tickets
              </Link>
              <Link
                to="/wishlist"
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive('/wishlist')
                    ? 'bg-white/10 text-[#B5F36D]'
                    : 'text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]'
                }`}
              >
                Wishlist
              </Link>
            </>
          )}
          {isAdmin && (
            <>
              <Link
                to="/admin"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  location.pathname === '/admin'
                    ? 'bg-[#A78BFA]/20 text-[#A78BFA]'
                    : 'text-[#A78BFA]/80 hover:bg-[#A78BFA]/10 hover:text-[#A78BFA]'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
              <Link
                to="/admin/check-in"
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                  isActive('/admin/check-in')
                    ? 'bg-[#B5F36D]/20 text-[#B5F36D]'
                    : 'text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]'
                }`}
              >
                QR Check-in
              </Link>
            </>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            to="/search"
            aria-label="Search events"
            className="rounded-xl border border-white/10 bg-[#15171D] p-2 text-[#9295A1] hover:text-[#F5F5F5] transition"
          >
            <Search className="h-4 w-4" />
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#15171D] px-3 py-1.5 text-sm text-[#F5F5F5] hover:border-[#B5F36D]/40 transition"
              >
                <UserIcon className="h-4 w-4 text-[#B5F36D]" />
                <span className="max-w-[120px] truncate font-medium">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="rounded-xl border border-white/10 bg-[#15171D] p-2 text-[#9295A1] hover:border-red-500/40 hover:text-red-400 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-[#F5F5F5] hover:bg-white/5 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#B5F36D] px-4 py-2 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="md:hidden rounded-xl border border-white/10 bg-[#15171D] p-2 text-[#F5F5F5]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#11131A] px-4 py-4 space-y-2">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                isActive(item.to)
                  ? 'bg-white/10 text-[#B5F36D]'
                  : 'text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {isAuthenticated && (
            <>
              <Link
                to="/my-bookings"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]"
              >
                My Tickets
              </Link>
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]"
              >
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#9295A1] hover:bg-white/5 hover:text-[#F5F5F5]"
              >
                Profile & Settings
              </Link>
            </>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#A78BFA] hover:bg-[#A78BFA]/10"
            >
              Admin Dashboard
            </Link>
          )}
          <div className="pt-3 border-t border-white/10 flex gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-sm font-medium text-red-300"
              >
                Sign Out
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl border border-white/15 py-2.5 text-sm font-medium text-[#F5F5F5]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl bg-[#B5F36D] py-2.5 text-sm font-semibold text-[#08090D]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
