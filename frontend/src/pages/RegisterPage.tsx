import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, Ticket, User as UserIcon } from 'lucide-react';
import { registerUser } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { QRCode } from '../components/QRCode';
import { Barcode } from '../components/Barcode';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    acceptTerms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the Terms & Conditions' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

  useEffect(() => {
    if (!turnstileSiteKey || !turnstileRef.current) return;

    const renderWidget = () => {
      const win = window as unknown as {
        turnstile?: {
          render: (
            el: HTMLElement,
            opts: { sitekey: string; theme?: string; callback: (token: string) => void }
          ) => string;
          remove?: (id: string) => void;
          reset?: (id: string) => void;
        };
      };
      if (!win.turnstile || !turnstileRef.current) return undefined;
      return win.turnstile.render(turnstileRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'dark',
        callback: (token: string) => setTurnstileToken(token),
      });
    };

    if ((window as unknown as { turnstile?: unknown }).turnstile) {
      widgetIdRef.current = renderWidget();
    } else {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        widgetIdRef.current = renderWidget();
      };
      document.body.appendChild(script);
    }

    return () => {
      const win = window as unknown as { turnstile?: { remove?: (id: string) => void } };
      if (widgetIdRef.current && win.turnstile?.remove) {
        win.turnstile.remove(widgetIdRef.current);
      }
    };
  }, [turnstileSiteKey]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setApiError(null);
    if (turnstileSiteKey && !turnstileToken) {
      setApiError('Please complete the CAPTCHA verification.');
      return;
    }
    try {
      const res = await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
        turnstileToken: turnstileToken || undefined,
      });
      login(res.user, res.token);
      showToast('Account created! Welcome to VENUZA.', 'success');
      navigate('/');
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Registration failed'));
      setTurnstileToken('');
      const win = window as unknown as { turnstile?: { reset?: (id: string) => void } };
      if (widgetIdRef.current && win.turnstile?.reset) {
        win.turnstile.reset(widgetIdRef.current);
      }
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#08090D] text-[#F5F5F5]">
      {/* Left Ticket Illustration Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#11131A] border-r border-white/10 p-12 flex-col justify-between">
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#B5F36D]/15 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#A78BFA]/20 blur-[100px]" />

        <Link to="/" className="relative inline-flex items-center">
          <span className="font-display text-xl font-bold tracking-[0.14em] text-[#748BFF]">
            VENUZA
          </span>
        </Link>

        <div className="relative mx-auto w-full max-w-md rounded-3xl border border-[#A78BFA]/40 bg-[#050608] p-7 shadow-[0_24px_60px_-15px_rgba(181,243,109,0.2)]">
          <div className="h-1 w-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#55D6BE] to-[#B5F36D] mb-5" />
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            NEW MEMBER PASS
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F5F5]">
            Unlock Instant Booking.
          </h2>
          <p className="mt-1 text-sm text-[#9295A1]">
            Create your free account to book seats, save favorite events, and manage digital passes.
          </p>
          <div className="my-5 perforation-line-x" />
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 text-[#9295A1]/70">
              <Barcode value="VENUZA-NEW-MEMBER" height={28} />
            </div>
            <QRCode value="VENUZA-REGISTER" size={68} />
          </div>
        </div>

        <p className="relative text-xs text-[#9295A1]">
          Verified Digital Passes • Instant Seat Confirmation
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
            <h1 className="font-display text-3xl font-bold text-[#F5F5F5]">Create Account</h1>
            <p className="mt-1.5 text-sm text-[#9295A1]">
              Join VENUZA and get inside the best live events.
            </p>
          </div>

          {apiError && (
            <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-[#9295A1] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="name"
                  type="text"
                  {...register('name')}
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[#9295A1] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-[#9295A1] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  placeholder="Minimum 8 characters"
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

            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-medium text-[#9295A1] mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  {...register('confirmPassword')}
                  placeholder="Repeat password"
                  className="w-full rounded-xl border border-white/10 bg-[#15171D] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-[#9295A1] focus:border-[#B5F36D] focus:outline-none"
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#9295A1] cursor-pointer">
              <input
                type="checkbox"
                {...register('acceptTerms')}
                className="mt-0.5 rounded border-white/20 bg-[#15171D] text-[#B5F36D]"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="text-[#B5F36D] hover:underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-[#B5F36D] hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptTerms && (
              <p className="text-xs text-red-400">{errors.acceptTerms.message}</p>
            )}

            {turnstileSiteKey && <div ref={turnstileRef} className="my-2" />}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#B5F36D] py-3 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-50 transition"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-[#9295A1]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#B5F36D] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
