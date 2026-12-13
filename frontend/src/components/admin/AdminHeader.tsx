import { ReactNode } from 'react';
import { Menu } from 'lucide-react';

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
  onOpenMobile: () => void;
  actions?: ReactNode;
}

export function AdminHeader({ title, subtitle, onOpenMobile, actions }: AdminHeaderProps) {
  return (
    <header className="h-16 px-4 sm:px-6 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur sticky top-0 z-20 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-white"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-semibold text-[#FAFAFA] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[#A1A1AA] truncate hidden sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </header>
  );
}
