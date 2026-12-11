import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <h1 className="text-5xl font-extrabold text-indigo-600 mb-2">404</h1>
      <p className="text-lg text-slate-700 mb-6">Page not found</p>
      <Link
        to="/"
        className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
      >
        Back to Events
      </Link>
    </div>
  );
}
