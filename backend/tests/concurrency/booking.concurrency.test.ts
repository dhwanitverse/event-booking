import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from '../helpers/app';
import { resetDatabase, testPrisma } from '../helpers/db';
import { EventCategory, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const app = createTestApp();

describe('Booking Concurrency (PostgreSQL)', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await testPrisma.$disconnect();
  });

  it('prevents overbooking when parallel requests compete for limited seats', async () => {
    const adminHash = await bcrypt.hash('AdminPass1', 4);
    const admin = await testPrisma.user.create({
      data: { name: 'Admin', email: 'admin@test.com', passwordHash: adminHash, role: Role.ADMIN },
    });

    const event = await testPrisma.event.create({
      data: {
        eventCode: 'CONC-RACE',
        name: 'Limited Concert',
        venue: 'Small Club',
        category: EventCategory.CONCERT,
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 50,
        seatsAvailable: 5,
        totalSeats: 5,
        createdById: admin.id,
      },
    });

    const tokens: string[] = [];
    for (let i = 0; i < 10; i++) {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: `User ${i}`, email: `user${i}@test.com`, password: 'Password1' });
      tokens.push(res.body.data.token);
    }

    const results = await Promise.all(
      tokens.map((token) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 1 })
      )
    );

    const successes = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);

    expect(successes).toHaveLength(5);
    expect(conflicts).toHaveLength(5);

    const updatedEvent = await testPrisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updatedEvent.seatsAvailable).toBe(0);
  });

  it('restores seats only once on parallel double-cancel', async () => {
    const adminHash = await bcrypt.hash('AdminPass1', 4);
    const admin = await testPrisma.user.create({
      data: { name: 'Admin', email: 'admin@test.com', passwordHash: adminHash, role: Role.ADMIN },
    });

    const event = await testPrisma.event.create({
      data: {
        eventCode: 'CANCEL-RACE',
        name: 'Race Event',
        venue: 'Hall',
        category: EventCategory.CONFERENCE,
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 30,
        seatsAvailable: 10,
        totalSeats: 10,
        createdById: admin.id,
      },
    });

    const regRes = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Booker', email: 'booker@test.com', password: 'Password1' });
    const token = regRes.body.data.token;

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    const bookingId = bookRes.body.data.id;

    const [c1, c2] = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${token}`),
    ]);

    const statuses = [c1.status, c2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const updatedEvent = await testPrisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(updatedEvent.seatsAvailable).toBe(10);
  });
});
