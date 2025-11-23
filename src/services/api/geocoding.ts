/**
 * Geocoding API Client
 * Convert city names and zip codes to coordinates
 */

import { cacheManager } from '../cache/cache-manager';

export interface GeocodingResult {
  name: string;
  local_names?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

class GeocodingAPI {
  private apiKey: string;
  private geoUrl: string;
  private pendingRequests: Map<string, Promise<unknown>>;

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || '';
    this.geoUrl = import.meta.env.VITE_OPENWEATHER_GEO_URL || 'https://api.openweathermap.org/geo/1.0';
    this.pendingRequests = new Map();
  }

  /**
   * Search for locations by city name
   */
  async searchByCity(query: string, limit: number = 5): Promise<GeocodingResult[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const cacheKey = `geocode_city_${query.toLowerCase().trim()}_${limit}`;

    // Check cache first
    const cached = await cacheManager.get<GeocodingResult[]>(cacheKey);
    if (cached) {
      return cached.data;
    }

    // Request deduplication
    const existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      return existingRequest as Promise<GeocodingResult[]>;
    }

    const url = `${this.geoUrl}/direct?q=${encodeURIComponent(query)}&limit=${limit}&appid=${this.apiKey}`;

    const request = (async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Geocoding API Error: ${response.status}`);
        }

        const data: GeocodingResult[] = await response.json();

        // Cache results for 24 hours (locations don't change)
        await cacheManager.set(cacheKey, data, 24 * 60 * 60 * 1000);

        return data;
      } catch (error) {
        console.error('Failed to search by city:', error);
        return [];
      }
    })();

    this.pendingRequests.set(cacheKey, request);

    try {
      const data = await request;
      return data;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  /**
   * Search by zip code
   */
  async searchByZipCode(zipCode: string, countryCode: string = 'US'): Promise<GeocodingResult | null> {
    if (!zipCode || zipCode.trim().length === 0) {
      return null;
    }

    const cacheKey = `geocode_zip_${zipCode}_${countryCode}`;

    // Check cache first
    const cached = await cacheManager.get<GeocodingResult>(cacheKey);
    if (cached) {
      return cached.data;
    }

    // Request deduplication
    const existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      return existingRequest as Promise<GeocodingResult | null>;
    }

    const url = `${this.geoUrl}/zip?zip=${encodeURIComponent(zipCode)},${countryCode}&appid=${this.apiKey}`;

    const request = (async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          if (response.status === 404) {
            return null; // Zip code not found
          }
          throw new Error(`Geocoding API Error: ${response.status}`);
        }

        const data: GeocodingResult = await response.json();

        // Cache results for 24 hours
        await cacheManager.set(cacheKey, data, 24 * 60 * 60 * 1000);

        return data;
      } catch (error) {
        console.error('Failed to search by zip code:', error);
        return null;
      }
    })();

    this.pendingRequests.set(cacheKey, request);

    try {
      const data = await request;
      return data;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  /**
   * Reverse geocoding - get location name from coordinates
   */
  async reverseGeocode(lat: number, lon: number): Promise<GeocodingResult | null> {
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const cacheKey = `geocode_reverse_${roundedLat}_${roundedLon}`;

    // Check cache first
    const cached = await cacheManager.get<GeocodingResult>(cacheKey);
    if (cached) {
      return cached.data;
    }

    const url = `${this.geoUrl}/reverse?lat=${roundedLat}&lon=${roundedLon}&limit=1&appid=${this.apiKey}`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Reverse Geocoding API Error: ${response.status}`);
      }

      const data: GeocodingResult[] = await response.json();

      if (data.length === 0) {
        return null;
      }

      const result = data[0];

      // Cache results for 24 hours
      await cacheManager.set(cacheKey, result, 24 * 60 * 60 * 1000);

      return result;
    } catch (error) {
      console.error('Failed to reverse geocode:', error);
      return null;
    }
  }

  /**
   * Format location for display
   */
  formatLocation(result: GeocodingResult): string {
    const parts = [result.name];

    if (result.state) {
      parts.push(result.state);
    }

    parts.push(result.country);

    return parts.join(', ');
  }
}

// Export singleton instance
export const geocodingAPI = new GeocodingAPI();
