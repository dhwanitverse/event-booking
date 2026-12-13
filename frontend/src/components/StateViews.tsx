import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="rounded-2xl border border-dashed border-white/15 bg-[#11131A] p-10 text-center">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-[#9295A1]">
      <Inbox className="h-6 w-6" />
    </div>
    <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">{title}</h3>
    <p className="mx-auto mt-1.5 max-w-md text-sm text-[#9295A1]">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B5F36D] px-4 py-2 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to load data',
  message,
  onRetry,
}) => (
  <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center">
    <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-500/20 text-red-400">
      <AlertTriangle className="h-5 w-5" />
    </div>
    <h3 className="font-display text-lg font-semibold text-[#F5F5F5]">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-sm text-red-200/80">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#15171D] px-4 py-2 text-sm font-medium text-[#F5F5F5] hover:bg-white/10 transition"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    )}
  </div>
);
