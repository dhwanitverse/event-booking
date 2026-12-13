import { Request, Response } from 'express';
import { BookingStatus } from '@prisma/client';
import { BookingsService } from './bookings.service';

export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  book = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingsService.bookTickets(
      req.user!.id,
      String(req.params.id),
      req.body.tickets
    );
    res.status(201).json({ data: booking });
  };

  myBookings = async (req: Request, res: Response): Promise<void> => {
    const status = req.query.status as BookingStatus | undefined;
    const bookings = await this.bookingsService.getMyBookings(req.user!.id, status);
    res.status(200).json({ data: bookings });
  };

  cancel = async (req: Request, res: Response): Promise<void> => {
    const booking = await this.bookingsService.cancelBooking(req.user!.id, String(req.params.id));
    res.status(200).json({ data: booking });
  };

  verify = async (req: Request, res: Response): Promise<void> => {
    const code = typeof req.body?.code === 'string' ? req.body.code : '';
    const result = await this.bookingsService.verifyTicket(code);
    res.status(200).json({ data: result });
  };
}
