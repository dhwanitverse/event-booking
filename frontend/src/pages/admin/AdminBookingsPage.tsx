import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { fetchAdminBookings, PaginationMeta } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DataTable, Column } from '../../components/admin/DataTable';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';
import { EmptyState } from '../../components/admin/EmptyState';

export function AdminBookingsPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminBookings({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: status || undefined,
        sortOrder,
      });
      setBookings(res.data);
      setMeta(res.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load bookings'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sortOrder, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: Column<any>[] = [
    {
      key: 'id',
      header: 'Booking ID',
      render: (b) => <span className="font-mono text-xs text-[#A1A1AA]">{b.id.slice(-8)}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (b) => (
        <div>
          <p className="font-medium text-[#FAFAFA]">{b.user.name}</p>
          <p className="text-xs text-[#A1A1AA]">{b.user.email}</p>
        </div>
      ),
    },
    {
      key: 'event',
      header: 'Event',
      render: (b) => <span className="text-xs text-[#FAFAFA]">{b.event.name}</span>,
    },
    {
      key: 'tickets',
      header: 'Tickets',
      className: 'text-right',
      render: (b) => <span className="tabular-nums text-[#FAFAFA]">{b.tickets}</span>,
    },
    {
      key: 'totalPrice',
      header: 'Total',
      className: 'text-right',
      render: (b) => (
        <span className="tabular-nums font-medium text-[#FAFAFA]">
          ${Number(b.totalPrice).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'bookedAt',
      header: 'Booked Date',
      render: (b) => (
        <span className="text-xs text-[#A1A1AA] whitespace-nowrap">
          {new Date(b.bookedAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            b.status === 'CONFIRMED'
              ? 'bg-emerald-500/15 text-emerald-400'
              : 'bg-red-500/15 text-red-400'
          }`}
        >
          {b.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Details',
      className: 'text-right',
      render: (b) => (
        <button
          type="button"
          onClick={() => setSelected(b)}
          className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white"
          title="View booking details"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="Booking Management" subtitle="Inspect customer reservations and statuses">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by booking ID, customer name, or email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="">All Statuses</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings found" description="Try adjusting your search or status filter." />
      ) : (
        <DataTable
          columns={columns}
          data={bookings}
          rowKey={(b) => b.id}
          meta={meta}
          onPageChange={setPage}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#27272A] bg-[#18181B] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#FAFAFA]">Booking Details</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-[#A1A1AA]">Reference:</span> <span className="font-mono text-[#FAFAFA]">{selected.id}</span></p>
              <p><span className="text-[#A1A1AA]">Customer:</span> {selected.user.name} ({selected.user.email})</p>
              <p><span className="text-[#A1A1AA]">Event:</span> {selected.event.name} ({selected.event.eventCode})</p>
              <p><span className="text-[#A1A1AA]">Venue:</span> {selected.event.venue}</p>
              <p><span className="text-[#A1A1AA]">Tickets:</span> {selected.tickets} × ${Number(selected.unitPrice).toFixed(2)} = <strong>${Number(selected.totalPrice).toFixed(2)}</strong></p>
              <p><span className="text-[#A1A1AA]">Status:</span> {selected.status}</p>
              <p><span className="text-[#A1A1AA]">Booked At:</span> {new Date(selected.bookedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
