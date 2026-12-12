export interface ReverseGeocodedAddress {
  formattedAddress: string;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
}

export type ReverseGeocodingResult =
  | { status: 'resolved'; address: ReverseGeocodedAddress }
  | { status: 'unavailable'; reason: string };

export type GeocoderLookupFn = (
  latitude: number,
  longitude: number,
) => Promise<ReverseGeocodedAddress | null>;

/**
 * Optional reverse geocoding service.
 * Never fabricates addresses and never replaces actual GPS coordinates.
 */
export class ReverseGeocodingService {
  private lookupFn: GeocoderLookupFn | null;

  constructor(lookupFn: GeocoderLookupFn | null = null) {
    this.lookupFn = lookupFn;
  }

  setLookupHandler(lookupFn: GeocoderLookupFn): void {
    this.lookupFn = lookupFn;
  }

  async resolve(latitude: number, longitude: number): Promise<ReverseGeocodingResult> {
    if (!this.lookupFn) {
      return {
        status: 'unavailable',
        reason: 'Offline or no geocoding provider configured.',
      };
    }

    try {
      const address = await this.lookupFn(latitude, longitude);
      if (!address || !address.formattedAddress.trim()) {
        return {
          status: 'unavailable',
          reason: 'No address found for these coordinates.',
        };
      }
      return { status: 'resolved', address };
    } catch {
      return {
        status: 'unavailable',
        reason: 'Address lookup failed (network or provider error).',
      };
    }
  }
}

export const reverseGeocodingService = new ReverseGeocodingService();
