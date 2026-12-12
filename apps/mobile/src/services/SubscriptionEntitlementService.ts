export type SubscriptionTier = 'free' | 'pro' | 'business';

export interface EntitlementState {
  tier: SubscriptionTier;
  isVerifiedByBackend: boolean;
  expiresAtMs: number | null;
}

/**
 * Subscription entitlement service.
 * Never unlocks Pro/Business features using unverified client-side flags.
 */
export class SubscriptionEntitlementService {
  private state: EntitlementState = {
    tier: 'free',
    isVerifiedByBackend: false,
    expiresAtMs: null,
  };

  getState(): EntitlementState {
    return this.state;
  }

  hasProAccess(nowMs: number = Date.now()): boolean {
    if (!this.state.isVerifiedByBackend) return false;
    if (this.state.tier !== 'pro' && this.state.tier !== 'business') return false;
    if (this.state.expiresAtMs !== null && this.state.expiresAtMs <= nowMs) return false;
    return true;
  }

  applyVerifiedEntitlement(entitlement: EntitlementState): void {
    this.state = entitlement;
  }

  resetToFree(): void {
    this.state = {
      tier: 'free',
      isVerifiedByBackend: false,
      expiresAtMs: null,
    };
  }
}

export const subscriptionEntitlementService = new SubscriptionEntitlementService();
