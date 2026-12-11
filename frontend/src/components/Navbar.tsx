import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Shield, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = (path: string) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      location.pathname === path
        ? 'bg-rose-600 text-white'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-[#1F2533] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight">
            <span className="p-1.5 rounded-lg bg-rose-600 text-white">
              <Ticket className="w-5 h-5" />
            </span>
            <span>
              Event<span className="text-rose-500">Pass</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <Link to="/" className={linkClass('/')}>
              Events
            </Link>
            <Link to="/my-bookings" className={linkClass('/my-bookings')}>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                My Bookings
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
          <span className="hidden sm:inline text-sm text-slate-300">
            {user?.name}{' '}
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-rose-400 font-semibold border border-slate-700">
              {user?.role}
            </span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-rose-600 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
