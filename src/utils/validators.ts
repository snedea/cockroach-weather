/**
 * Input validation utilities
 */

/**
 * Validate latitude (-90 to 90)
 */
export function isValidLatitude(lat: number): boolean {
  return !isNaN(lat) && lat >= -90 && lat <= 90;
}

/**
 * Validate longitude (-180 to 180)
 */
export function isValidLongitude(lon: number): boolean {
  return !isNaN(lon) && lon >= -180 && lon <= 180;
}

/**
 * Validate coordinates
 */
export function isValidCoordinates(lat: number, lon: number): boolean {
  return isValidLatitude(lat) && isValidLongitude(lon);
}

/**
 * Validate US zip code
 */
export function isValidUSZipCode(zip: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(zip.trim());
}

/**
 * Validate city name
 */
export function isValidCityName(city: string): boolean {
  const trimmed = city.trim();
  return trimmed.length >= 2 && trimmed.length <= 100 && /^[a-zA-Z\s\-'.]+$/.test(trimmed);
}

/**
 * Sanitize search input
 */
export function sanitizeSearchInput(input: string): string {
  return input.trim().replace(/[^\w\s\-',.]/g, '');
}

/**
 * Detect if input is a zip code
 */
export function isZipCode(input: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(input.trim());
}

/**
 * Parse coordinates from string (e.g., "40.7128, -74.0060")
 */
export function parseCoordinates(input: string): { lat: number; lon: number } | null {
  const trimmed = input.trim();
  const match = trimmed.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);

  if (!match) return null;

  const lat = parseFloat(match[1] ?? '');
  const lon = parseFloat(match[2] ?? '');

  if (!isValidCoordinates(lat, lon)) return null;

  return { lat, lon };
}
