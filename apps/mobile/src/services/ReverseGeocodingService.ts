export interface ReverseGeocodedAddress {
  formattedAddress: string;
  street: string | null;
  locality: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
}

export type ReverseGeocodingResult =
  | { status: 'resolved'; address: ReverseGeocodedAddress }
  | { status: 'unavailable'; reason: string };

export type GeocoderLookupFn = (
  latitude: number,
  longitude: number,
) => Promise<ReverseGeocodedAddress | null>;

const nativeGeocoderLookup: GeocoderLookupFn = async (latitude, longitude) => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const rn = require('react-native') as {
      NativeModules?: {
        GeoSnapLocation?: {
          reverseGeocode?: (lat: number, lon: number) => Promise<ReverseGeocodedAddress | null>;
        };
      };
    };
    const fn = rn.NativeModules?.GeoSnapLocation?.reverseGeocode;
    if (!fn) return null;
    return await fn(latitude, longitude);
  } catch {
    return null;
  }
};

/**
 * Optional reverse geocoding service.
 * Never fabricates addresses and never replaces actual GPS coordinates.
 */
export class ReverseGeocodingService {
  private lookupFn: GeocoderLookupFn | null;

  constructor(lookupFn: GeocoderLookupFn | null = nativeGeocoderLookup) {
    this.lookupFn = lookupFn;
  }

  setLookupHandler(lookupFn: GeocoderLookupFn | null): void {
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
      if (!address || !address.formattedAddress || !address.formattedAddress.trim()) {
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
