import { describe, it, expect } from 'vitest';
import { ReverseGeocodingService } from '../ReverseGeocodingService';
import { SubscriptionEntitlementService } from '../SubscriptionEntitlementService';

describe('ReverseGeocodingService', () => {
  it('returns unavailable offline or on provider error without inventing addresses', async () => {
    const offline = new ReverseGeocodingService(null);
    const r1 = await offline.resolve(12.9716, 77.5946);
    expect(r1.status).toBe('unavailable');

    const failing = new ReverseGeocodingService(async () => {
      throw new Error('Network down');
    });
    const r2 = await failing.resolve(12.9716, 77.5946);
    expect(r2.status).toBe('unavailable');
  });

  it('resolves valid structured address when provider succeeds', async () => {
    const online = new ReverseGeocodingService(async () => ({
      formattedAddress: 'MG Road, Bengaluru, Karnataka, India',
      street: 'MG Road',
      locality: 'Ashok Nagar',
      city: 'Bengaluru',
      district: 'Bengaluru Urban',
      state: 'Karnataka',
      country: 'India',
      postalCode: '560001',
    }));
    const res = await online.resolve(12.9716, 77.5946);
    expect(res.status).toBe('resolved');
    if (res.status === 'resolved') {
      expect(res.address.city).toBe('Bengaluru');
    }
  });
});

describe('SubscriptionEntitlementService', () => {
  it('denies Pro access unless backend-verified and unexpired', () => {
    const svc = new SubscriptionEntitlementService();
    expect(svc.hasProAccess(1000)).toBe(false);

    // Unverified client-side claim must be rejected
    svc.applyVerifiedEntitlement({
      tier: 'pro',
      isVerifiedByBackend: false,
      expiresAtMs: 999_999,
    });
    expect(svc.hasProAccess(1000)).toBe(false);

    // Verified & active
    svc.applyVerifiedEntitlement({
      tier: 'pro',
      isVerifiedByBackend: true,
      expiresAtMs: 5000,
    });
    expect(svc.hasProAccess(2000)).toBe(true);
    expect(svc.hasProAccess(6000)).toBe(false); // Expired
  });
});
