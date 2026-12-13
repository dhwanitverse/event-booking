import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Ticket, Users, DollarSign, Plus } from 'lucide-react';
import { AdminDashboardData, fetchAdminDashboard } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatCard } from '../../components/admin/StatCard';
import { AnalyticsChart } from '../../components/admin/AnalyticsChart';
import { RecentActivity } from '../../components/admin/RecentActivity';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';
import { EmptyState } from '../../components/admin/EmptyState';

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetchAdminDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AdminLayout
      title="Welcome back, Admin"
      subtitle={`Here's what's happening with Venuza today · ${today}`}
      actions={
        <Link
          to="/admin/events/create"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-semibold text-white transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      }
    >
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      ) : !data ? (
        <EmptyState title="No dashboard data" description="Unable to load overview metrics." />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Events" value={data.stats.totalEvents} icon={CalendarDays} />
            <StatCard
              title="Total Bookings"
              value={data.stats.totalBookings}
              icon={Ticket}
              hint="Confirmed bookings"
            />
            <StatCard title="Total Users" value={data.stats.totalUsers} icon={Users} />
            <StatCard
              title="Total Revenue"
              value={`$${data.stats.totalRevenue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`}
              icon={DollarSign}
              hint="From confirmed bookings"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsChart
              title="Booking Trends"
              subtitle="Confirmed bookings over recent days"
              data={data.trends.map((t) => ({
                label: t.date,
                value: t.bookings,
                sublabel: `$${t.revenue.toFixed(0)}`,
              }))}
              accentColor="#8B5CF6"
            />

            <AnalyticsChart
              title="Category Distribution"
              subtitle="Confirmed bookings by event category"
              data={data.categoryDistribution.map((c) => ({
                label: c.category,
                value: c.bookings,
                sublabel: `$${c.revenue.toFixed(0)}`,
              }))}
              accentColor="#A78BFA"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-xl border border-[#27272A] bg-[#18181B] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[#FAFAFA]">Upcoming Events</h3>
                <Link
                  to="/admin/events"
                  className="text-xs font-medium text-[#A78BFA] hover:underline"
                >
                  View all
                </Link>
              </div>

              {data.upcomingEvents.length === 0 ? (
                <p className="text-xs text-[#A1A1AA] py-6 text-center">No upcoming events.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#27272A] text-[#A1A1AA]">
                        <th className="pb-2.5 font-medium">Event</th>
                        <th className="pb-2.5 font-medium">Date</th>
                        <th className="pb-2.5 font-medium text-right">Sold</th>
                        <th className="pb-2.5 font-medium text-right">Remaining</th>
                        <th className="pb-2.5 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#27272A]/60">
                      {data.upcomingEvents.map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-3 pr-3">
                            <p className="font-medium text-[#FAFAFA]">{ev.name}</p>
                            <p className="text-[11px] text-[#A1A1AA]">{ev.venue}</p>
                          </td>
                          <td className="py-3 pr-3 text-[#A1A1AA] whitespace-nowrap">
                            {new Date(ev.dateTime).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-3 text-right tabular-nums text-[#FAFAFA]">
                            {ev.ticketsSold}
                          </td>
                          <td className="py-3 pr-3 text-right tabular-nums text-[#FAFAFA]">
                            {ev.seatsAvailable}
                          </td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                                ev.status === 'SOLD_OUT'
                                  ? 'bg-red-500/15 text-red-400'
                                  : 'bg-emerald-500/15 text-emerald-400'
                              }`}
                            >
                              {ev.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <RecentActivity activity={data.recentActivity} />
          </div>
        </>
      )}
    </AdminLayout>
  );
}
