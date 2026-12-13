import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
}

export function StatCard({ title, value, icon: Icon, hint }: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-4 hover:border-[#8B5CF6]/40 transition-colors">
      <div className="flex items-center justify-between text-xs font-medium text-[#A1A1AA]">
        <span>{title}</span>
        <div className="h-8 w-8 rounded-lg bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 flex items-center justify-center text-[#A78BFA]">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-2.5 text-2xl font-bold text-[#FAFAFA] tabular-nums tracking-tight">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-[#A1A1AA]">{hint}</p>}
    </div>
  );
}
