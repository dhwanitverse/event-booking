import { describe, it, expect, vi } from 'vitest';
import express from 'express';
import request from 'supertest';
import { createAdminRouter } from '../../src/modules/admin/admin.routes';
import { errorHandler } from '../../src/middleware/errorHandler';

describe('Admin Routes Authorization', () => {
  const mockController = {
    dashboard: vi.fn((_req, res) => res.json({ data: { ok: true } })),
    analytics: vi.fn((_req, res) => res.json({ data: { ok: true } })),
    events: vi.fn((_req, res) => res.json({ data: [] })),
    bookings: vi.fn((_req, res) => res.json({ data: [] })),
    bookingById: vi.fn((_req, res) => res.json({ data: {} })),
    users: vi.fn((_req, res) => res.json({ data: [] })),
    userById: vi.fn((_req, res) => res.json({ data: {} })),
    changePassword: vi.fn((_req, res) => res.json({ data: {} })),
  };

  function buildApp(role: 'USER' | 'ADMIN' | null) {
    const app = express();
    app.use(express.json());
    const fakeAuth = (req: any, res: any, next: any) => {
      if (!role) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'No token' } });
      req.user = { id: 'u1', email: 'test@example.com', name: 'Test', role };
      next();
    };
    app.use('/api/admin', createAdminRouter(mockController as never, fakeAuth));
    app.use(errorHandler);
    return app;
  }

  it('rejects unauthenticated requests with 401', async () => {
    const app = buildApp(null);
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
  });

  it('rejects non-admin USER role with 403', async () => {
    const app = buildApp('USER');
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(403);
  });

  it('allows ADMIN role to access admin endpoints', async () => {
    const app = buildApp('ADMIN');
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.data.ok).toBe(true);
  });
});
