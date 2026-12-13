import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, QrCode, Search, XCircle } from 'lucide-react';
import { MainLayout } from '../layouts/MainLayout';
import { TicketVerificationResult, verifyTicketCode } from '../api/bookings';
import { getApiErrorMessage } from '../api/client';

export const QrCheckinPage: React.FC = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TicketVerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleVerify = async (value: string) => {
    if (!value.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await verifyTicketCode(value.trim());
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Verification failed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!scanning) return;
    let stream: MediaStream | null = null;
    let rafId = 0;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (el: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
        if (!Detector) {
          setError('Live camera QR detection is not supported in this browser. Use manual entry below.');
          setScanning(false);
          return;
        }

        const detector = new Detector({ formats: ['qr_code'] });
        const tick = async () => {
          if (videoRef.current && videoRef.current.readyState === 4) {
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                setCode(codes[0].rawValue);
                setScanning(false);
                handleVerify(codes[0].rawValue);
                return;
              }
            } catch {
              // ignore frame errors
            }
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setError('Unable to access camera. Please allow camera permission or use manual entry.');
        setScanning(false);
      }
    };

    startCamera();

    return () => {
      cancelAnimationFrame(rafId);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [scanning]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B5F36D]/30 bg-[#B5F36D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#B5F36D]">
            <QrCode className="h-3.5 w-3.5" />
            Admin Check-In
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#F5F5F5]">
            QR Ticket Scanner
          </h1>
          <p className="mt-1 text-sm text-[#9295A1]">
            Scan a guest&apos;s QR code or enter their Booking ID to verify entry.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#15171D] p-6 space-y-5">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setScanning((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#A78BFA]/40 bg-[#A78BFA]/15 px-4 py-2.5 text-sm font-semibold text-[#A78BFA] hover:bg-[#A78BFA]/25 transition"
            >
              <Camera className="h-4 w-4" />
              {scanning ? 'Stop Camera' : 'Scan with Camera'}
            </button>
          </div>

          {scanning && (
            <div className="overflow-hidden rounded-2xl border border-[#B5F36D]/40 bg-black">
              <video ref={videoRef} className="w-full max-h-72 object-cover" muted playsInline />
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify(code);
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9295A1]" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste QR payload or Booking ID..."
                className="w-full rounded-xl border border-white/10 bg-[#11131A] pl-10 pr-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#B5F36D] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="rounded-xl bg-[#B5F36D] px-6 py-2.5 text-sm font-bold text-[#08090D] hover:bg-[#c5f788] disabled:opacity-40 transition"
            >
              {loading ? 'Verifying...' : 'Verify Ticket'}
            </button>
          </form>

          {error && (
            <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {result && (
            <div
              className={`rounded-2xl border p-5 space-y-3 ${
                result.valid
                  ? 'border-[#B5F36D]/40 bg-[#B5F36D]/10'
                  : 'border-red-500/40 bg-red-500/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {result.valid ? (
                  <CheckCircle2 className="h-6 w-6 text-[#B5F36D]" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-400" />
                )}
                <div>
                  <p className="font-display text-lg font-bold text-[#F5F5F5]">
                    {result.valid ? 'VALID PASS' : result.status}
                  </p>
                  <p className="text-xs text-[#9295A1]">{result.message}</p>
                </div>
              </div>

              {result.booking && (
                <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#9295A1]">Event:</span>{' '}
                    <span className="font-semibold text-[#F5F5F5]">{result.booking.event.name}</span>
                  </div>
                  <div>
                    <span className="text-[#9295A1]">Tickets:</span>{' '}
                    <span className="font-semibold text-[#B5F36D]">{result.booking.tickets}</span>
                  </div>
                  {result.booking.holder && (
                    <div>
                      <span className="text-[#9295A1]">Holder:</span>{' '}
                      <span className="font-semibold text-[#F5F5F5]">{result.booking.holder.name}</span>
                    </div>
                  )}
                  <div>
                    <span className="text-[#9295A1]">Venue:</span>{' '}
                    <span className="font-semibold text-[#F5F5F5]">{result.booking.event.venue}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};
