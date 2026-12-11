export type Role = 'USER' | 'ADMIN';
export type EventCategory = 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: number;
  totalSeats: number;
  description: string | null;
  createdById: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BookingItem {
  id: string;
  tickets: number;
  unitPrice: string;
  totalPrice: string;
  bookedAt: string;
  cancelledAt: string | null;
  status: BookingStatus;
  canCancel?: boolean;
  event: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    dateTime: string;
  };
}
