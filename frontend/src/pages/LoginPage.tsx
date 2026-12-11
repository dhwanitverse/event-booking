import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Sparkles, Ticket } from 'lucide-react';
import { loginUser } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const { user, token } = await loginUser(values);
      login(user, token);
      showToast(`Welcome back, ${user.name}!`);
      const from = (location.state as { from?: string } | null)?.from || '/';
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid email or password'));
    }
  };

  return (
    <div className="min-h-screen bg-[#08090D] text-[#F5F5F5] grid grid-cols-1 lg:grid-cols-2">
      {/* Left Cinematic Ticket Showcase */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#08090D] via-[#121024] to-[#1B1330] border-r border-zinc-800/80 relative overflow-hidden">
        <div className="flex items-center gap-2.5 font-display font-bold text-2xl tracking-tight">
          <span className="p-2 rounded-xl bg-[#B5F36D] text-[#050608]">
            <Ticket className="w-6 h-6" />
          </span>
          <span>
            TICKET<span className="text-[#B5F36D]">VERSE</span>
          </span>
        </div>

        <div className="my-auto space-y-8">
          <div>
            <h1 className="font-display text-5xl font-bold tracking-tight leading-tight">
              WELCOME <span className="text-[#B5F36D]">BACK.</span>
            </h1>
            <p className="text-[#9295A1] mt-3 text-base max-w-md">
              Your next unforgettable experience is waiting.
            </p>
          </div>

          <div className="relative bg-[#050608] border border-[#B5F36D]/50 rounded-3xl p-5 max-w-md shadow-2xl -rotate-1 hover:rotate-0 transition-transform duration-300">
            <span className="w-5 h-5 rounded-full bg-[#121024] absolute -left-2.5 top-1/2 -translate-y-1/2" />
            <span className="w-5 h-5 rounded-full bg-[#121024] absolute -right-2.5 top-1/2 -translate-y-1/2" />
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#55D6BE] border-b border-zinc-800 pb-2 mb-3">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> TICKETVERSE PASS
              </span>
              <span>ALL ACCESS</span>
            </div>
            <p className="font-display text-xl font-bold text-white mb-1">
              LIVE CONCERTS &amp; EVENTS
            </p>
            <p className="text-xs text-[#9295A1] mb-4">Instant Digital Entry &middot; Atomic Seat Lock</p>
            <div className="h-6 w-full bg-[repeating-linear-gradient(90deg,#B5F36D_0px,#B5F36D_2px,transparent_2px,transparent_5px)] opacity-80 rounded-sm" />
          </div>
        </div>

        <p className="text-xs text-[#9295A1]">
          Every event has a story. Every ticket gets you inside.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md bg-[#11131A] rounded-3xl shadow-2xl border border-zinc-800 p-8">
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <span className="p-2 rounded-xl bg-[#B5F36D] text-[#050608]">
              <Ticket className="w-5 h-5" />
            </span>
            <span className="font-display font-bold text-xl">
              TICKET<span className="text-[#B5F36D]">VERSE</span>
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-white mb-1">Sign in</h2>
          <p className="text-sm text-[#9295A1] mb-6">Access your tickets and upcoming events</p>

          {serverError && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-rose-950/50 border border-rose-800 px-4 py-3 text-sm text-rose-300"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className="w-full rounded-xl bg-[#08090D] border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#B5F36D]"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  className="w-full rounded-xl bg-[#08090D] border border-zinc-700 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#B5F36D]"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#B5F36D] py-2.5 text-sm font-extrabold text-[#050608] hover:bg-[#a3e655] focus:outline-none focus:ring-2 focus:ring-[#B5F36D] disabled:opacity-60 transition"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#9295A1]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#B5F36D] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
