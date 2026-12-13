import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { fetchAdminUsers, PaginationMeta } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DataTable, Column } from '../../components/admin/DataTable';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';
import { EmptyState } from '../../components/admin/EmptyState';

export function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        role: role || undefined,
      });
      setUsers(res.data);
      setMeta(res.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to load users'), 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, role, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const columns: Column<any>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-medium text-[#FAFAFA]">{u.name}</p>
          <p className="text-xs text-[#A1A1AA]">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            u.role === 'ADMIN'
              ? 'bg-[#8B5CF6]/20 text-[#A78BFA]'
              : 'bg-[#27272A] text-[#FAFAFA]'
          }`}
        >
          {u.role}
        </span>
      ),
    },
    {
      key: 'bookings',
      header: 'Total Bookings',
      className: 'text-right',
      render: (u) => <span className="tabular-nums text-[#FAFAFA]">{u._count?.bookings ?? 0}</span>,
    },
    {
      key: 'createdAt',
      header: 'Registered',
      render: (u) => (
        <span className="text-xs text-[#A1A1AA]">
          {new Date(u.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Details',
      className: 'text-right',
      render: (u) => (
        <button
          type="button"
          onClick={() => setSelected(u)}
          className="p-1.5 rounded-md bg-[#27272A]/60 hover:bg-[#27272A] text-[#A1A1AA] hover:text-white"
          title="View user details"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="User Management" subtitle="View registered accounts and booking activity">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA] focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-lg bg-[#18181B] border border-[#27272A] text-sm text-[#FAFAFA]"
        >
          <option value="">All Roles</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="No accounts match your search criteria." />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          rowKey={(u) => u.id}
          meta={meta}
          onPageChange={setPage}
        />
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#27272A] bg-[#18181B] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#FAFAFA]">User Account</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <p><span className="text-[#A1A1AA]">Name:</span> {selected.name}</p>
              <p><span className="text-[#A1A1AA]">Email:</span> {selected.email}</p>
              <p><span className="text-[#A1A1AA]">Role:</span> {selected.role}</p>
              <p><span className="text-[#A1A1AA]">Total Bookings:</span> {selected._count?.bookings ?? 0}</p>
              <p><span className="text-[#A1A1AA]">Registered:</span> {new Date(selected.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
