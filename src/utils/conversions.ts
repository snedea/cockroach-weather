/**
 * Unit conversion utilities for temperature, wind speed, and pressure
 */

export type TemperatureUnit = 'C' | 'F';
export type WindSpeedUnit = 'ms' | 'mph' | 'kmh';
export type PressureUnit = 'hPa' | 'inHg';

/**
 * Convert temperature between Celsius and Fahrenheit
 */
export function convertTemperature(value: number, from: TemperatureUnit, to: TemperatureUnit): number {
  if (from === to) return value;

  if (from === 'C' && to === 'F') {
    return (value * 9) / 5 + 32;
  }

  if (from === 'F' && to === 'C') {
    return ((value - 32) * 5) / 9;
  }

  return value;
}

/**
 * Format temperature with unit symbol
 */
export function formatTemperature(value: number, unit: TemperatureUnit, decimals: number = 0): string {
  return `${value.toFixed(decimals)}°${unit}`;
}

/**
 * Convert wind speed between m/s, mph, and km/h
 */
export function convertWindSpeed(value: number, from: WindSpeedUnit, to: WindSpeedUnit): number {
  if (from === to) return value;

  // Convert to m/s first
  let ms = value;
  if (from === 'mph') {
    ms = value * 0.44704;
  } else if (from === 'kmh') {
    ms = value / 3.6;
  }

  // Convert from m/s to target unit
  if (to === 'mph') {
    return ms / 0.44704;
  } else if (to === 'kmh') {
    return ms * 3.6;
  }

  return ms;
}

/**
 * Format wind speed with unit
 */
export function formatWindSpeed(value: number, unit: WindSpeedUnit, decimals: number = 1): string {
  const unitLabels = {
    ms: 'm/s',
    mph: 'mph',
    kmh: 'km/h'
  };

  return `${value.toFixed(decimals)} ${unitLabels[unit]}`;
}

/**
 * Convert pressure between hPa and inHg
 */
export function convertPressure(value: number, from: PressureUnit, to: PressureUnit): number {
  if (from === to) return value;

  if (from === 'hPa' && to === 'inHg') {
    return value * 0.02953;
  }

  if (from === 'inHg' && to === 'hPa') {
    return value / 0.02953;
  }

  return value;
}

/**
 * Format pressure with unit
 */
export function formatPressure(value: number, unit: PressureUnit, decimals: number = 0): string {
  return `${value.toFixed(decimals)} ${unit}`;
}

/**
 * Convert wind direction degrees to cardinal direction
 */
export function degreesToCardinal(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index] ?? 'N';
}

/**
 * Convert meters to miles
 */
export function metersToMiles(meters: number): number {
  return meters / 1609.344;
}

/**
 * Convert meters to kilometers
 */
export function metersToKilometers(meters: number): number {
  return meters / 1000;
}

/**
 * Format visibility
 */
export function formatVisibility(meters: number, imperial: boolean = false): string {
  if (imperial) {
    const miles = metersToMiles(meters);
    return `${miles.toFixed(1)} mi`;
  }

  const km = metersToKilometers(meters);
  return `${km.toFixed(1)} km`;
}

/**
 * Round to specified decimal places
 */
export function roundTo(value: number, decimals: number): number {
  const multiplier = Math.pow(10, decimals);
  return Math.round(value * multiplier) / multiplier;
}

/**
 * Convert UV index to risk level
 */
export function uvIndexToRisk(uvi: number): { level: string; color: string } {
  if (uvi <= 2) return { level: 'Low', color: 'text-green-600' };
  if (uvi <= 5) return { level: 'Moderate', color: 'text-yellow-600' };
  if (uvi <= 7) return { level: 'High', color: 'text-orange-600' };
  if (uvi <= 10) return { level: 'Very High', color: 'text-red-600' };
  return { level: 'Extreme', color: 'text-purple-600' };
}

/**
 * Convert AQI to risk level and color (EPA standard)
 */
export function aqiToRisk(aqi: number): { level: string; color: string; textColor: string } {
  if (aqi === 1) return { level: 'Good', color: 'bg-green-500', textColor: 'text-white' };
  if (aqi === 2) return { level: 'Fair', color: 'bg-yellow-400', textColor: 'text-gray-900' };
  if (aqi === 3) return { level: 'Moderate', color: 'bg-orange-500', textColor: 'text-white' };
  if (aqi === 4) return { level: 'Poor', color: 'bg-red-500', textColor: 'text-white' };
  if (aqi === 5) return { level: 'Very Poor', color: 'bg-purple-600', textColor: 'text-white' };
  return { level: 'Unknown', color: 'bg-gray-400', textColor: 'text-white' };
}

/**
 * Calculate feels like temperature description
 */
export function getFeelsLikeDescription(temp: number, feelsLike: number): string {
  const diff = Math.abs(temp - feelsLike);

  if (diff < 2) return 'Similar to actual';
  if (feelsLike > temp) return `Feels ${Math.round(diff)}° warmer`;
  return `Feels ${Math.round(diff)}° cooler`;
}
