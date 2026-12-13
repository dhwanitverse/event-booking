import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Armchair, Eye } from 'lucide-react';
import { fetchAdminEvents, PaginationMeta } from '../../api/admin';
import { addEventSeats, deleteEvent } from '../../api/events';
import { getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DataTable, Column } from '../../components/admin/DataTable';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';
import { EmptyState } from '../../components/admin/EmptyState';

export function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seatsTarget, setSeatsTarget] = useState<any | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminEvents({
        page,
        limit: 10,
        search: search.trim() || undefined,
        category: category || undefined,
        status: status || undefined,
        sortOrder,
      });
      setEvents(res.data);
      setMeta(res.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load events'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status, sortOrder, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Cannot delete event with existing bookings'), 'error');
    } finally {
      setDeleting(false);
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
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add seats'), 'error');
    }
  };

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'Event',
      render: (ev) => (
        <div>
          <p className="font-medium text-[#FAFAFA]">{ev.name}</p>
          <p className="text-xs text-[#A1A1AA] font-mono">{ev.eventCode}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (ev) => (
        <span className="px-2 py-0.5 rounded-md text-xs bg-[#27272A] text-[#FAFAFA]">
          {ev.category}
        </span>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date',
      render: (ev) => (
        <span className="text-xs text-[#A1A1AA] whitespace-nowrap">
          {new Date(ev.dateTime).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'venue',
      header: 'Venue',
      render: (ev) => <span className="text-xs text-[#A1A1AA]">{ev.venue}</span>,
    },
    {
      key: 'price',
      header: 'Price',
      className: 'text-right',
      render: (ev) => (
        <span className="tabular-nums font-medium text-[#FAFAFA]">
          ${Number(ev.ticketPrice).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'seats',
      header: 'Seats',
      className: 'text-right',
      render: (ev) => (
        <span className="tabular-nums text-xs text-[#FAFAFA]">
          {ev.seatsAvailable} / {ev.totalSeats}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (ev) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            ev.status === 'SOLD_OUT'
              ? 'bg-red-500/15 text-red-400'
              : ev.status === 'PAST'
              ? 'bg-zinc-700/40 text-zinc-400'
              : 'bg-emerald-500/15 text-emerald-400'
          }`}
        >
          {ev.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (ev) => (
        <div className="inline-flex items-center gap-1.5">
          <Link
            to={`/events/${ev.id}`}
            title="View event"
            className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => {
              setSeatsTarget(ev);
              setSeatsToAdd('10');
            }}
            title="Add seats"
            className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-[#27272A] text-[#A78BFA]"
          >
            <Armchair className="h-3.5 w-3.5" />
          </button>
          <Link
            to={`/admin/events/${ev.id}/edit`}
            title="Edit event"
            className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(ev)}
            title="Delete event"
            className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-red-500/20 text-[#A1A1AA] hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Event Management"
      subtitle="Create, update, delete, and manage seat inventory"
      actions={
        <Link
          to="/admin/events/create"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      }
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, venue, or event code..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="">All Categories</option>
          <option value="CONCERT">CONCERT</option>
          <option value="CONFERENCE">CONFERENCE</option>
          <option value="SPORTS">SPORTS</option>
          <option value="THEATRE">THEATRE</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="">All Statuses</option>
          <option value="UPCOMING">UPCOMING</option>
          <option value="SOLD_OUT">SOLD_OUT</option>
          <option value="PAST">PAST</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="asc">Date: Earliest</option>
          <option value="desc">Date: Latest</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Try adjusting your search or filters, or create a new event."
        />
      ) : (
        <DataTable
          columns={columns}
          data={events}
          rowKey={(ev) => ev.id}
          meta={meta}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Event"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Events with existing bookings cannot be deleted.`}
        confirmLabel="Delete Event"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {seatsTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#27272A] bg-[#18181B] p-6">
            <h3 className="text-base font-semibold text-[#FAFAFA]">Add Seats</h3>
            <p className="text-xs text-[#A1A1AA] mt-1 mb-4">
              {seatsTarget.name} ({seatsTarget.seatsAvailable} available)
            </p>
            <form onSubmit={handleAddSeats} className="space-y-4">
              <input
                type="number"
                min="1"
                required
                value={seatsToAdd}
                onChange={(e) => setSeatsToAdd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-sm text-[#FAFAFA]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSeatsTarget(null)}
                  className="px-4 py-2 rounded-lg border border-[#27272A] text-xs text-[#A1A1AA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#8B5CF6] text-xs font-semibold text-white"
                >
                  Add Seats
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
