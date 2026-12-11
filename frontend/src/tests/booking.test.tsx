import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventCard } from '../components/EventCard';
import { BookModal } from '../components/BookModal';
import { ToastProvider } from '../context/ToastContext';
import { EventItem } from '../types';

const futureEvent: EventItem = {
  id: 'ev-1',
  eventCode: 'CONC-01',
  name: 'Jazz Night',
  venue: 'Blue Note',
  category: 'CONCERT',
  dateTime: new Date(Date.now() + 86400000).toISOString(),
  ticketPrice: '25.00',
  seatsAvailable: 5,
  totalSeats: 10,
  description: null,
  createdById: 'admin-1',
};

describe('EventCard & BookModal', () => {
  it('disables Book button when event is sold out', () => {
    render(<EventCard event={{ ...futureEvent, seatsAvailable: 0 }} onBookClick={vi.fn()} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables Book button when event has already started', () => {
    render(
      <EventCard
        event={{ ...futureEvent, dateTime: new Date(Date.now() - 60000).toISOString() }}
        onBookClick={vi.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('updates total price live when ticket quantity changes in BookModal', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <BookModal event={futureEvent} onClose={vi.fn()} onBooked={vi.fn()} />
      </ToastProvider>
    );

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '3');

    expect(screen.getByTestId('total-price')).toHaveTextContent('$75.00');
  });
});
