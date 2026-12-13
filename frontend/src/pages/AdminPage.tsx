import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Armchair,
  LayoutDashboard,
  CalendarDays,
  Search,
  ExternalLink,
  Ticket,
  TrendingUp,
  AlertTriangle,
  X,
} from 'lucide-react';
import { EventCategory, EventItem } from '../types';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  fetchUpcomingEvents,
  updateEvent,
} from '../api/events';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface EventFormState {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
  description: string;
}

const emptyForm: EventFormState = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'CONCERT',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
  description: '',
};

const CATEGORIES: Array<EventCategory | 'ALL'> = [
  'ALL',
  'CONCERT',
  'CONFERENCE',
  'SPORTS',
  'THEATRE',
  'OTHER',
];

export function AdminPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<EventCategory | 'ALL'>('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');

  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchUpcomingEvents(1, 50);
      setEvents(res.data);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load events'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesCat = categoryFilter === 'ALL' || ev.category === categoryFilter;
      const matchesQuery =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.eventCode.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [events, searchQuery, categoryFilter]);

  const stats = useMemo(() => {
    const totalEvents = events.length;
    const totalSeats = events.reduce((acc, ev) => acc + ev.seatsAvailable, 0);
    const lowStock = events.filter((ev) => ev.seatsAvailable <= 10).length;
    const avgPrice =
      totalEvents > 0
        ? events.reduce((acc, ev) => acc + Number(ev.ticketPrice), 0) / totalEvents
        : 0;
    return { totalEvents, totalSeats, lowStock, avgPrice };
  }, [events]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setForm({
      eventCode: ev.eventCode,
      name: ev.name,
      venue: ev.venue,
      category: ev.category,
      dateTime: new Date(ev.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(ev.ticketPrice),
      seatsAvailable: String(ev.seatsAvailable),
      description: ev.description || '',
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      const payload = {
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
        description: form.description.trim() || undefined,
      };
      if (editingId) {
        await updateEvent(editingId, payload);
        showToast('Event updated');
      } else {
        await createEvent(payload);
        showToast('Event created');
      }
      setFormOpen(false);
      await loadEvents();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to save event'));
    } finally {
      setSaving(false);
    }
  };

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seatsTarget) return;
    const count = Number(seatsToAdd);
    if (!Number.isInteger(count) || count < 1) {
      showToast('Enter a valid whole number of seats', 'error');
      return;
    }
    try {
      await addEventSeats(seatsTarget.id, count);
      showToast(`Added ${count} seats to ${seatsTarget.name}`);
      setSeatsTarget(null);
      await loadEvents();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add seats'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteEvent(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadEvents();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete event'), 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#08090D] text-zinc-100 flex">
      {/* Admin Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-zinc-800/80 bg-[#0C0D12] shrink-0">
        <div className="h-16 px-6 flex items-center justify-between border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#B5F36D] text-zinc-950 font-black flex items-center justify-center text-sm">
              V
            </div>
            <div>
              <span className="font-bold tracking-tight text-white block leading-none">
                VENUZA
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B5F36D]">
                Admin Portal
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Management
          </div>
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#B5F36D]/10 text-[#B5F36D] border border-[#B5F36D]/20 text-sm font-medium"
          >
            <CalendarDays className="h-4 w-4" />
            Events & Inventory
          </button>
          <Link
            to="/dashboard"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 text-sm font-medium transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Site
          </Link>
        </nav>

        <div className="p-4 border-t border-zinc-800/80">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-[#B5F36D]">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name || 'Admin'}</p>
              <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 px-6 border-b border-zinc-800/80 bg-[#0C0D12]/80 backdrop-blur flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-5 w-5 text-[#B5F36D] lg:hidden" />
            <h1 className="text-lg font-semibold text-white tracking-tight">
              Events Management
            </h1>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
              {filteredEvents.length} events
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-700 text-xs font-medium text-zinc-300 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B5F36D] hover:bg-[#a3e658] text-zinc-950 font-semibold text-sm transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-zinc-800 bg-[#111218] p-4">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Total Upcoming Events</span>
                <CalendarDays className="h-4 w-4 text-[#B5F36D]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white tabular-nums">
                {stats.totalEvents}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#111218] p-4">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Available Seats</span>
                <Ticket className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white tabular-nums">
                {stats.totalSeats.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#111218] p-4">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Low Stock / Sold Out</span>
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white tabular-nums">
                {stats.lowStock}
              </p>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#111218] p-4">
              <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
                <span>Avg. Ticket Price</span>
                <TrendingUp className="h-4 w-4 text-emerald-400" />
              </div>
              <p className="mt-2 text-2xl font-bold text-white tabular-nums">
                ${stats.avgPrice.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by code, name, or venue..."
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#111218] border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#B5F36D]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    categoryFilter === cat
                      ? 'bg-[#B5F36D] text-zinc-950 font-semibold'
                      : 'bg-[#111218] text-zinc-400 border border-zinc-800 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Admin Data Table */}
          <div className="rounded-xl border border-zinc-800 bg-[#111218] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#0C0D12] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-3.5 px-4">Code</th>
                    <th className="py-3.5 px-4">Event & Venue</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Date & Time</th>
                    <th className="py-3.5 px-4 text-right">Price</th>
                    <th className="py-3.5 px-4">Seats</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70 text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-500">
                        Loading events...
                      </td>
                    </tr>
                  ) : filteredEvents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-500">
                        No events match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((ev) => {
                      const total = ev.totalSeats || ev.seatsAvailable || 1;
                      const pct = Math.min(100, Math.round((ev.seatsAvailable / total) * 100));
                      return (
                        <tr
                          key={ev.id}
                          className="hover:bg-zinc-800/30 transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-xs text-zinc-400 whitespace-nowrap">
                            {ev.eventCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-white">{ev.name}</p>
                            <p className="text-xs text-zinc-400">{ev.venue}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                              {ev.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-zinc-300 whitespace-nowrap tabular-nums">
                            {new Date(ev.dateTime).toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3.5 px-4 text-right font-medium text-white tabular-nums">
                            ${Number(ev.ticketPrice).toFixed(2)}
                          </td>
                          <td className="py-3.5 px-4 min-w-[140px]">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span
                                className={`font-medium tabular-nums ${
                                  ev.seatsAvailable === 0
                                    ? 'text-red-400'
                                    : ev.seatsAvailable <= 10
                                    ? 'text-amber-400'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {ev.seatsAvailable} left
                              </span>
                              <span className="text-zinc-500 tabular-nums">{pct}%</span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  ev.seatsAvailable === 0
                                    ? 'bg-red-500'
                                    : ev.seatsAvailable <= 10
                                    ? 'bg-amber-400'
                                    : 'bg-[#B5F36D]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSeatsTarget(ev);
                                  setSeatsToAdd('10');
                                }}
                                title="Add seats"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition-colors"
                              >
                                <Armchair className="h-3.5 w-3.5 text-[#B5F36D]" />
                                + Seats
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(ev)}
                                title="Edit event"
                                className="p-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(ev)}
                                title="Delete event"
                                className="p-1.5 rounded-md bg-zinc-800 hover:bg-red-500/20 text-zinc-300 hover:text-red-400 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Create / Edit Event Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#111218] p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">
                {editingId ? 'Edit Event' : 'Create New Event'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Event Code
                  </label>
                  <input
                    required
                    value={form.eventCode}
                    onChange={(e) => setForm({ ...form, eventCode: e.target.value })}
                    placeholder="CONC-2027-01"
                    className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as EventCategory })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                  >
                    <option value="CONCERT">CONCERT</option>
                    <option value="CONFERENCE">CONFERENCE</option>
                    <option value="SPORTS">SPORTS</option>
                    <option value="THEATRE">THEATRE</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Event Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Venue
                </label>
                <input
                  required
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Date & Time
                  </label>
                  <input
                    required
                    type="datetime-local"
                    value={form.dateTime}
                    onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Price ($)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.ticketPrice}
                    onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Seats
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.seatsAvailable}
                    onChange={(e) => setForm({ ...form, seatsAvailable: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Description (optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-zinc-700 text-sm text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#B5F36D] hover:bg-[#a3e658] text-zinc-950 font-semibold text-sm disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Seats Modal */}
      {seatsTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#111218] p-6 shadow-2xl">
            <h2 className="text-base font-semibold text-white mb-1">Add Seats</h2>
            <p className="text-xs text-zinc-400 mb-4">
              {seatsTarget.name} (currently {seatsTarget.seatsAvailable} available)
            </p>
            <form onSubmit={handleAddSeats} className="space-y-4">
              <input
                type="number"
                min="1"
                required
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#08090D] border border-zinc-800 text-sm text-white focus:outline-none focus:border-[#B5F36D]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSeatsTarget(null)}
                  className="px-4 py-2 rounded-lg border border-zinc-700 text-sm text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#B5F36D] hover:bg-[#a3e658] text-zinc-950 font-semibold text-sm"
                >
                  Add Seats
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#111218] p-6 shadow-2xl">
            <h2 className="text-base font-semibold text-white mb-1">Delete Event?</h2>
            <p className="text-xs text-zinc-400 mb-5">
              Are you sure you want to delete <strong className="text-white">{deleteTarget.name}</strong>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-zinc-700 text-sm text-zinc-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
