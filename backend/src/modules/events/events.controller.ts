import { Request, Response } from 'express';
import { EventsService } from './events.service';

export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const event = await this.eventsService.createEvent(req.body, req.user!.id);
    res.status(201).json({ data: event });
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const { page, limit } = req.query as unknown as { page: number; limit: number };
    const result = await this.eventsService.listUpcoming(page, limit);
    res.status(200).json({ data: result.items, meta: result.meta });
  };

  search = async (req: Request, res: Response): Promise<void> => {
    const result = await this.eventsService.searchUpcoming(req.query as any);
    res.status(200).json({ data: result.items, meta: result.meta });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const event = await this.eventsService.getEventById(String(req.params.id));
    res.status(200).json({ data: event });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const event = await this.eventsService.updateEvent(String(req.params.id), req.body);
    res.status(200).json({ data: event });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    await this.eventsService.deleteEvent(String(req.params.id));
    res.status(204).send();
  };

  addSeats = async (req: Request, res: Response): Promise<void> => {
    const event = await this.eventsService.addSeats(String(req.params.id), req.body.seats);
    res.status(200).json({ data: event });
  };
}
