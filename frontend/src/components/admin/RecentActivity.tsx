import { Ticket, UserPlus, CalendarPlus, XCircle } from 'lucide-react';
import { AdminDashboardData } from '../../api/admin';

interface RecentActivityProps {
  activity: AdminDashboardData['recentActivity'];
}

export function RecentActivity({ activity }: RecentActivityProps) {
  const items = [
    ...activity.bookings.map((b) => ({
      id: `b-${b.id}`,
      type: b.status === 'CANCELLED' ? 'cancel' : 'booking',
      title:
        b.status === 'CANCELLED'
          ? `${b.user.name} cancelled ${b.tickets} ticket(s)`
          : `${b.user.name} booked ${b.tickets} ticket(s)`,
      subtitle: `${b.event.name} · $${Number(b.totalPrice).toFixed(2)}`,
      timestamp: b.cancelledAt || b.bookedAt,
    })),
    ...activity.users.map((u) => ({
      id: `u-${u.id}`,
      type: 'user',
      title: `New user registered: ${u.name}`,
      subtitle: u.email,
      timestamp: u.createdAt,
    })),
    ...activity.events.map((e) => ({
      id: `e-${e.id}`,
      type: 'event',
      title: `Event created: ${e.name}`,
      subtitle: `${e.eventCode} · ${e.category}`,
      timestamp: e.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 8);

  return (
    <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-5">
      <h3 className="text-sm font-semibold text-[#FAFAFA] mb-4">Recent Activity</h3>

      {items.length === 0 ? (
        <p className="text-xs text-[#A1A1AA] py-6 text-center">No recent activity yet.</p>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => {
            const Icon =
              item.type === 'cancel'
                ? XCircle
                : item.type === 'user'
                ? UserPlus
                : item.type === 'event'
                ? CalendarPlus
                : Ticket;
            const iconClass =
              item.type === 'cancel'
                ? 'text-red-400 bg-red-500/10 border-red-500/20'
                : item.type === 'user'
                ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                : item.type === 'event'
                ? 'text-[#A78BFA] bg-[#8B5CF6]/10 border-[#8B5CF6]/20'
                : 'text-sky-400 bg-sky-500/10 border-sky-500/20';

            return (
              <div key={item.id} className="flex items-start gap-3">
                <div
                  className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#FAFAFA] truncate">{item.title}</p>
                  <p className="text-[11px] text-[#A1A1AA] truncate">{item.subtitle}</p>
                </div>
                <span className="text-[11px] text-[#A1A1AA] whitespace-nowrap tabular-nums">
                  {new Date(item.timestamp).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
