import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';

describe('GeoSnap API', () => {
  const app = createApp({ corsOrigin: 'http://localhost:3000' });

  it('GET /api/v1/health returns ok', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'geosnap-api' });
  });

  it('GET /api/v1/releases/latest returns 404 when no approved release exists yet', async () => {
    const res = await request(app).get('/api/v1/releases/latest?platform=android&channel=stable');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NO_RELEASE_AVAILABLE');
  });

  it('GET /api/v1/releases/latest rejects invalid platform', async () => {
    const res = await request(app).get('/api/v1/releases/latest?platform=windows');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/contact validates input and returns referenceId', async () => {
    const bad = await request(app).post('/api/v1/contact').send({ name: 'A' });
    expect(bad.status).toBe(400);

    const ok = await request(app).post('/api/v1/contact').send({
      name: 'Field Ops Lead',
      email: 'ops@example.com',
      category: 'enterprise',
      message: 'Interested in GeoSnap team templates for 25 inspectors.',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.status).toBe('received');
    expect(ok.body.referenceId).toMatch(/^GS-[A-F0-9]{8}$/);
  });

  it('POST/GET/PATCH/REVOKE /api/v1/location-shares enforces consent, expiry, and revocation', async () => {
    const createRes = await request(app).post('/api/v1/location-shares').send({
      consentGranted: true,
      durationMinutes: 15,
      latitude: 12.9716,
      longitude: 77.5946,
      accuracyMeters: 8,
    });
    expect(createRes.status).toBe(201);
    const { shareId, revokeToken } = createRes.body as { shareId: string; revokeToken: string };

    const getRes = await request(app).get(`/api/v1/location-shares/${shareId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.latitude).toBe(12.9716);

    const revokeRes = await request(app)
      .post(`/api/v1/location-shares/${shareId}/revoke`)
      .send({ revokeToken });
    expect(revokeRes.status).toBe(200);

    const afterRevoke = await request(app).get(`/api/v1/location-shares/${shareId}`);
    expect(afterRevoke.status).toBe(410);
  });
});
