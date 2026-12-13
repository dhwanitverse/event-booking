import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, Ticket } from 'lucide-react';
import { loginUser } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { QRCode } from '../components/QRCode';
import { Barcode } from '../components/Barcode';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setApiError(null);
    try {
      const res = await loginUser(data);
      login(res.user, res.token);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      navigate('/');
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Invalid email or password'));
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#08090D] text-[#F5F5F5]">
      {/* Left Ticket Illustration Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#11131A] border-r border-white/10 p-12 flex-col justify-between">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#A78BFA]/20 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#B5F36D]/15 blur-[100px]" />

        <Link to="/" className="relative inline-flex items-center">
          <span className="font-display text-xl font-bold tracking-[0.14em] text-[#748BFF]">
            VENUZA
          </span>
        </Link>

        <div className="relative mx-auto w-full max-w-md rounded-3xl border border-[#B5F36D]/40 bg-[#050608] p-7 shadow-[0_24px_60px_-15px_rgba(167,139,250,0.3)]">
          <div className="h-1 w-full rounded-full bg-gradient-to-r from-[#B5F36D] via-[#55D6BE] to-[#A78BFA] mb-5" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B5F36D]">
            VIP ACCESS PASS
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F5F5]">
            Every Event Has a Story.
          </h2>
          <p className="mt-1 text-sm text-[#9295A1]">
            Sign in to access your digital tickets, wishlist, and instant checkout.
          </p>
          <div className="my-5 perforation-line-x" />
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 text-[#9295A1]/70">
              <Barcode value="TICKETVERSE-LOGIN-PASS" height={28} />
            </div>
            <QRCode value="TICKETVERSE-AUTH" size={68} />
          </div>
        </div>

        <p className="relative text-xs text-[#9295A1]">
          Every Ticket Gets You Inside.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <Link to="/" className="lg:hidden inline-flex items-center gap-2 mb-6">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B5F36D] text-[#08090D]">
                <Ticket className="h-4 w-4" />
              </div>
              <span className="font-display text-base font-bold">
                TICKET<span className="text-[#B5F36D]">VERSE</span>
              </span>
            </Link>
            <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Sign In</h1>
            <p className="mt-1.5 text-sm text-[#9295A1]">
              Welcome back. Enter your credentials to continue.
            </p>
          </div>

          {apiError && (
            <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[#9295A1] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-medium text-[#9295A1]">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs text-[#A78BFA] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register('password')}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-10 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-[#9295A1] hover:text-[#F5F5F5]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#B5F36D] py-3 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-50 transition"
            >
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-[#9295A1]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#B5F36D] hover:underline">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
