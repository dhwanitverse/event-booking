import React from 'react';
import { Calendar, MapPin, Printer, Download, Ticket as TicketIcon, CheckCircle2, XCircle } from 'lucide-react';
import { BookingItem } from '../types';
import { QRCode } from './QRCode';
import { Barcode } from './Barcode';

interface DigitalTicketProps {
  booking: BookingItem;
  holderName: string;
  onViewDetails?: () => void;
  compact?: boolean;
}

export const DigitalTicket: React.FC<DigitalTicketProps> = ({
  booking,
  holderName,
  onViewDetails,
  compact = false,
}) => {
  const isConfirmed = booking.status === 'CONFIRMED';
  const eventDate = new Date(booking.event.dateTime);
  const formattedDate = eventDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = eventDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const verificationPayload = `TICKETVERSE:${booking.id}:${booking.event.eventCode}:${booking.tickets}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const canvas = document.createElement('canvas');
    const width = 1000;
    const height = 420;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, width, height);

    // Neon border
    ctx.strokeStyle = isConfirmed ? '#B5F36D' : '#EF4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    // Top gradient bar
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, '#B5F36D');
    grad.addColorStop(0.5, '#55D6BE');
    grad.addColorStop(1, '#A78BFA');
    ctx.fillStyle = grad;
    ctx.fillRect(8, 8, width - 16, 8);

    // Perforation divider
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(680, 24);
    ctx.lineTo(680, height - 24);
    ctx.stroke();
    ctx.restore();

    // Left Section: Event Info
    ctx.fillStyle = '#B5F36D';
    ctx.font = 'bold 14px Inter, sans-serif';
    ctx.fillText(`TICKETVERSE  •  ${booking.event.eventCode}  •  ${booking.status}`, 40, 56);

    ctx.fillStyle = '#F5F5F5';
    ctx.font = 'bold 34px "Space Grotesk", Inter, sans-serif';
    ctx.fillText(booking.event.name.slice(0, 32), 40, 112);

    ctx.fillStyle = '#9295A1';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText('DATE & TIME', 40, 165);
    ctx.fillText('VENUE', 340, 165);

    ctx.fillStyle = '#F5F5F5';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText(`${formattedDate} • ${formattedTime}`, 40, 192);
    ctx.fillText(booking.event.venue.slice(0, 28), 340, 192);

    // Bottom metadata
    ctx.fillStyle = '#9295A1';
    ctx.font = '13px Inter, sans-serif';
    ctx.fillText('TICKET HOLDER', 40, 275);
    ctx.fillText('QUANTITY', 280, 275);
    ctx.fillText('TOTAL PAID', 460, 275);

    ctx.fillStyle = '#F5F5F5';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText(holderName.slice(0, 20), 40, 302);
    ctx.fillStyle = '#B5F36D';
    ctx.fillText(`${booking.tickets} ${booking.tickets === 1 ? 'Pass' : 'Passes'}`, 280, 302);
    ctx.fillStyle = '#F5F5F5';
    ctx.fillText(`$${Number(booking.totalPrice).toFixed(2)}`, 460, 302);

    ctx.fillStyle = '#9295A1';
    ctx.font = '12px monospace';
    ctx.fillText(`BOOKING ID: ${booking.id}`, 40, 370);

    // Right Stub: QR-style matrix & Barcode
    ctx.fillStyle = '#A78BFA';
    ctx.font = 'bold 12px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ADMIT ${booking.tickets} • VERIFIED PASS`, 840, 56);

    // White QR box
    const qrSize = 156;
    const qrX = 840 - qrSize / 2;
    const qrY = 80;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX, qrY, qrSize, qrSize);

    // Deterministic QR pattern
    const grid = 21;
    const cell = (qrSize - 16) / grid;
    let hash = 2166136261;
    for (let i = 0; i < verificationPayload.length; i++) {
      hash ^= verificationPayload.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    ctx.fillStyle = '#050608';
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const inFinder =
          (r < 7 && c < 7) || (r < 7 && c >= grid - 7) || (r >= grid - 7 && c < 7);
        let filled = false;
        if (inFinder) {
          const lr = r < 7 ? r : r - (grid - 7);
          const lc = c < 7 ? c : c - (grid - 7);
          filled =
            lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          hash ^= (r * 31 + c * 17) & 0xff;
          hash = Math.imul(hash, 16777619);
          filled = (hash >>> 0) % 2 === 0;
        }
        if (filled) {
          ctx.fillRect(qrX + 8 + c * cell, qrY + 8 + r * cell, cell + 0.4, cell + 0.4);
        }
      }
    }

    // Barcode on stub
    ctx.fillStyle = '#9295A1';
    let bx = 730;
    for (let i = 0; i < 28 && bx < 950; i++) {
      const code = booking.id.charCodeAt(i % booking.id.length);
      const bw = (code % 3) + 2;
      ctx.fillRect(bx, 275, bw, 44);
      bx += bw + ((code >> 2) % 3) + 2;
    }

    ctx.fillStyle = '#9295A1';
    ctx.font = '12px monospace';
    ctx.fillText(`${booking.event.eventCode}-${booking.id.slice(-6).toUpperCase()}`, 840, 345);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticketverse-${booking.event.eventCode}-${booking.id.slice(-6)}.png`;
    a.click();
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl bg-[#050608] border transition-all ${
        isConfirmed
          ? 'border-[#B5F36D]/40 shadow-[0_0_32px_-10px_rgba(181,243,109,0.25)]'
          : 'border-red-500/30 opacity-80'
      }`}
    >
      {/* Top accent bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#B5F36D] via-[#55D6BE] to-[#A78BFA]" />

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main Ticket Body */}
        <div className={`lg:col-span-8 ${compact ? 'p-5' : 'p-6 sm:p-8'} flex flex-col justify-between`}>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B5F36D]/10 border border-[#B5F36D]/30 px-3 py-1 text-xs font-semibold tracking-wider text-[#B5F36D] uppercase">
                  <TicketIcon className="h-3.5 w-3.5" />
                  {booking.event.eventCode}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isConfirmed
                      ? 'bg-[#55D6BE]/15 text-[#55D6BE] border border-[#55D6BE]/30'
                      : 'bg-red-500/15 text-red-400 border border-red-500/30'
                  }`}
                >
                  {isConfirmed ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  {booking.status}
                </span>
              </div>
              <span className="font-mono text-xs text-[#9295A1]">
                ID: {booking.id.slice(-10).toUpperCase()}
              </span>
            </div>

            <h3 className={`font-display font-bold text-[#F5F5F5] tracking-tight ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
              {booking.event.name}
            </h3>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-[#A78BFA] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9295A1]">Date & Time</p>
                  <p className="font-medium text-[#F5F5F5]">{formattedDate}</p>
                  <p className="text-xs text-[#9295A1]">{formattedTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#B5F36D] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9295A1]">Venue</p>
                  <p className="font-medium text-[#F5F5F5]">{booking.event.venue}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#9295A1]">Ticket Holder</p>
              <p className="text-sm font-semibold text-[#F5F5F5] truncate">{holderName}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#9295A1]">Quantity</p>
              <p className="text-sm font-semibold text-[#B5F36D]">
                {booking.tickets} {booking.tickets === 1 ? 'Pass' : 'Passes'}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#9295A1]">Total Paid</p>
              <p className="text-sm font-semibold text-[#F5F5F5]">
                ${Number(booking.totalPrice).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Detachable Stub */}
        <div className="lg:col-span-4 relative border-t lg:border-t-0 lg:border-l border-dashed border-white/20 bg-[#08090D]/80 p-6 flex flex-col items-center justify-between gap-4">
          {/* Perforation notches */}
          <div className="hidden lg:block absolute -left-3 top-6 h-6 w-6 rounded-full bg-[#08090D] border border-white/10" />
          <div className="hidden lg:block absolute -left-3 bottom-6 h-6 w-6 rounded-full bg-[#08090D] border border-white/10" />

          <div className="text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78BFA] mb-2">
              Admit {booking.tickets} • Verified Pass
            </p>
            <div className="inline-block rounded-xl p-1.5 bg-white/5 border border-white/10">
              <QRCode value={verificationPayload} size={compact ? 104 : 124} />
            </div>
          </div>

          <div className="w-full space-y-2">
            <div className="text-[#9295A1]/80 px-2">
              <Barcode value={booking.id} height={28} />
            </div>
            <p className="text-center font-mono text-[10px] tracking-widest text-[#9295A1]">
              {booking.event.eventCode}-{booking.id.slice(-6).toUpperCase()}
            </p>
          </div>

          {!compact && (
            <div className="no-print flex flex-wrap items-center justify-center gap-2 w-full pt-1">
              <button
                type="button"
                onClick={handlePrint}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#15171D] px-3 py-2 text-xs font-medium text-[#F5F5F5] hover:bg-white/10 transition"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B5F36D] px-3 py-2 text-xs font-semibold text-[#08090D] hover:bg-[#c5f788] transition"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              {onViewDetails && (
                <button
                  type="button"
                  onClick={onViewDetails}
                  className="w-full rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3 py-2 text-xs font-medium text-[#A78BFA] hover:bg-[#A78BFA]/20 transition"
                >
                  View Booking Details
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
