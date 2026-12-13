import { useEffect, useState } from 'react';
import { Ticket, DollarSign, TrendingUp, Users } from 'lucide-react';
import { AdminAnalyticsData, fetchAdminAnalytics } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StatCard } from '../../components/admin/StatCard';
import { AnalyticsChart } from '../../components/admin/AnalyticsChart';
import { LoadingSkeleton } from '../../components/admin/LoadingSkeleton';

export function AdminAnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const res = await fetchAdminAnalytics(range);
        if (active) setData(res);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err, 'Failed to load analytics'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <AdminLayout
      title="Analytics"
      subtitle="Booking, revenue, and category performance from live database records"
      actions={
        <div className="inline-flex rounded-lg border border-[#27272A] bg-[#18181B] p-1">
          {(['7d', '30d', '90d', 'all'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                range === r
                  ? 'bg-[#8B5CF6] text-white'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {r === 'all' ? 'All Time' : r.toUpperCase()}
            </button>
          ))}
        </div>
      }
    >
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Confirmed Bookings"
              value={data.summary.totalBookings}
              icon={Ticket}
              hint={`${data.summary.cancelledBookings} cancelled`}
            />
            <StatCard
              title="Total Revenue"
              value={`$${data.summary.totalRevenue.toFixed(2)}`}
              icon={DollarSign}
            />
            <StatCard
              title="Avg. Booking Value"
              value={`$${data.summary.averageBookingValue.toFixed(2)}`}
              icon={TrendingUp}
            />
            <StatCard
              title="Tickets Sold"
              value={data.summary.totalTicketsSold}
              icon={Users}
            />
          </div>

          <p className="text-xs text-[#A1A1AA]">
            Revenue definition: {data.revenueDefinition}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsChart
              title="Revenue Trends"
              subtitle="Daily confirmed booking revenue"
              data={data.trends.map((t) => ({
                label: t.date,
                value: t.revenue,
                sublabel: `${t.bookings} bookings`,
              }))}
              formatValue={(v) => `$${v.toFixed(2)}`}
              accentColor="#8B5CF6"
            />
            <AnalyticsChart
              title="Best-Performing Categories"
              subtitle="Revenue by event category"
              data={data.categoryPerformance.map((c) => ({
                label: c.category,
                value: c.revenue,
                sublabel: `${c.tickets} tickets`,
              }))}
              formatValue={(v) => `$${v.toFixed(2)}`}
              accentColor="#A78BFA"
            />
            <AnalyticsChart
              title="Most Popular Events"
              subtitle="By total tickets sold"
              data={data.popularEvents.map((e) => ({
                label: e.name,
                value: e.tickets,
                sublabel: `$${e.revenue.toFixed(0)}`,
              }))}
              formatValue={(v) => `${v} tickets`}
              accentColor="#10B981"
            />
            <AnalyticsChart
              title="Cancellation Trends"
              subtitle="Cancelled bookings per day"
              data={data.trends.map((t) => ({
                label: t.date,
                value: t.cancellations,
              }))}
              accentColor="#EF4444"
            />
          </div>
        </>
      ) : null}
    </AdminLayout>
  );
}
