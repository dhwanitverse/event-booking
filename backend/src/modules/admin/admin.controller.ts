import { Request, Response } from 'express';
import { AdminService } from './admin.service';

export class AdminController {
  constructor(private readonly service: AdminService) {}

  dashboard = async (_req: Request, res: Response) => {
    const data = await this.service.getDashboardData();
    res.status(200).json({ data });
  };

  analytics = async (req: Request, res: Response) => {
    const { range } = req.query as { range: '7d' | '30d' | '90d' | 'all' };
    const data = await this.service.getAnalytics(range);
    res.status(200).json({ data });
  };

  events = async (req: Request, res: Response) => {
    const result = await this.service.listEvents(req.query as never);
    res.status(200).json(result);
  };

  bookings = async (req: Request, res: Response) => {
    const result = await this.service.listBookings(req.query as never);
    res.status(200).json(result);
  };

  bookingById = async (req: Request, res: Response) => {
    const data = await this.service.getBookingById(String(req.params.id));
    res.status(200).json({ data });
  };

  users = async (req: Request, res: Response) => {
    const result = await this.service.listUsers(req.query as never);
    res.status(200).json(result);
  };

  userById = async (req: Request, res: Response) => {
    const data = await this.service.getUserById(String(req.params.id));
    res.status(200).json({ data });
  };

  changePassword = async (req: Request, res: Response) => {
    const data = await this.service.changePassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.newPassword
    );
    res.status(200).json({ data });
  };
}
