import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#08090D] text-[#F5F5F5] px-4 text-center">
      <div className="relative bg-[#050608] border border-dashed border-zinc-700 rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <span className="w-5 h-5 rounded-full bg-[#08090D] absolute -left-2.5 top-1/2 -translate-y-1/2" />
        <span className="w-5 h-5 rounded-full bg-[#08090D] absolute -right-2.5 top-1/2 -translate-y-1/2" />
        <Ticket className="w-10 h-10 text-[#B5F36D] mx-auto mb-3 rotate-12" />
        <h1 className="font-display text-6xl font-extrabold text-[#B5F36D] mb-2">404</h1>
        <p className="text-lg font-semibold text-white mb-1">Ticket Not Found</p>
        <p className="text-sm text-[#9295A1] mb-6">
          This pass has been torn or the page doesn&apos;t exist.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-2.5 rounded-xl bg-[#B5F36D] text-[#050608] text-sm font-extrabold hover:bg-[#a3e655] transition"
        >
          Back to Events
        </Link>
      </div>
    </div>
  );
}
