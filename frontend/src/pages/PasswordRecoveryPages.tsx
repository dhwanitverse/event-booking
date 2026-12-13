import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { forgotPassword, resetPassword } from '../api/auth';
import { getApiErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 2) return { label: 'Weak', score, color: 'bg-red-500' };
  if (score <= 4) return { label: 'Fair', score, color: 'bg-amber-400' };
  return { label: 'Strong', score, color: 'bg-[#B5F36D]' };
}

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await forgotPassword(email.trim());
      setSentMessage(data.message);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to process your request. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090D] px-4 text-[#F5F5F5]">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#15171D] p-8 space-y-6 shadow-[0_24px_60px_-15px_rgba(167,139,250,0.2)]">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[#9295A1] hover:text-[#F5F5F5]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Login
        </Link>

        <div>
          <span className="font-display text-sm font-bold tracking-[0.14em] text-[#748BFF]">
            VENUZA
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold">Forgot Your Password?</h1>
          <p className="mt-1.5 text-sm text-[#9295A1]">
            Don&apos;t worry. Enter your registered email address and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {sentMessage ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#55D6BE]/30 bg-[#55D6BE]/10 p-4 text-sm text-[#F5F5F5]">
              {sentMessage}
            </div>
            <Link
              to="/login"
              className="block w-full text-center rounded-xl border border-white/15 bg-[#11131A] py-2.5 text-sm font-medium text-[#F5F5F5] hover:bg-white/10 transition"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#11131A] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#A78BFA] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#B5F36D] py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-50 transition"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const strength = getPasswordStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError('Missing or invalid password reset token.');
      return;
    }
    if (strength.score < 5) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
      );
      return;
    }
    if (newPassword !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ token, newPassword });
      setDone(true);
      showToast('Password updated! You can now sign in.', 'success');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid, expired, or already-used reset link.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090D] px-4 text-[#F5F5F5]">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#15171D] p-8 space-y-6 shadow-[0_24px_60px_-15px_rgba(167,139,250,0.2)]">
        <div>
          <span className="font-display text-sm font-bold tracking-[0.14em] text-[#748BFF]">
            VENUZA
          </span>
          <h1 className="mt-2 font-display text-2xl font-bold">Reset Password</h1>
        </div>

        {!token ? (
          <div className="space-y-4">
            <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
              This password reset link is missing a token.
            </div>
            <Link
              to="/forgot-password"
              className="block w-full text-center rounded-xl bg-[#B5F36D] py-2.5 text-sm font-semibold text-[#08090D]"
            >
              Request New Reset Link
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-[#55D6BE]/30 bg-[#55D6BE]/10 p-4 text-sm text-[#55D6BE]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              Your password has been reset successfully.
            </div>
            <Link
              to="/login"
              className="block w-full text-center rounded-xl bg-[#B5F36D] py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
                {error}{' '}
                <Link to="/forgot-password" className="underline text-[#A78BFA]">
                  Request a new link
                </Link>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password"
                    className="w-full rounded-xl border border-white/10 bg-[#11131A] pl-10 pr-10 py-2.5 text-sm text-[#F5F5F5] focus:border-[#A78BFA] focus:outline-none"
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
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all ${strength.color}`}
                        style={{ width: `${(strength.score / 5) * 100}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#9295A1]">Strength: {strength.label}</p>
                  </div>
                )}
              </div>

              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Confirm New Password"
                  className="w-full rounded-xl border border-white/10 bg-[#11131A] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#A78BFA] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#B5F36D] py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-50 transition"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export const EmailVerificationPage: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#08090D] px-4 text-[#F5F5F5]">
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#15171D] p-8 space-y-5 text-center">
      <h1 className="font-display text-2xl font-bold">Email Verification</h1>
      <p className="text-sm text-[#9295A1]">
        Your account is active immediately upon registration.
      </p>
      <Link
        to="/"
        className="inline-block rounded-xl bg-[#B5F36D] px-5 py-2.5 text-sm font-semibold text-[#08090D]"
      >
        Go to Home
      </Link>
    </div>
  </div>
);
