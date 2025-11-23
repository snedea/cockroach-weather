/**
 * OpenWeatherMap API Client
 * Implements request deduplication, caching, and error handling
 */

import { cacheManager } from '../cache/cache-manager';

// Types based on OpenWeatherMap One Call API 3.0
export interface WeatherData {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  current: CurrentWeather;
  minutely?: MinutelyForecast[];
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  alerts?: WeatherAlert[];
}

export interface CurrentWeather {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: number;
  feels_like: number;
  pressure: number;
  humidity: number;
  dew_point: number;
  uvi: number;
  clouds: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface MinutelyForecast {
  dt: number;
  precipitation: number;
}

export interface HourlyForecast {
  dt: number;
  temp: number;
  feels_like: number;
  pressure: number;
  humidity: number;
  dew_point: number;
  uvi: number;
  clouds: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
  pop: number; // Probability of precipitation
}

export interface DailyForecast {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise: number;
  moonset: number;
  moon_phase: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: {
    day: number;
    night: number;
    eve: number;
    morn: number;
  };
  pressure: number;
  humidity: number;
  dew_point: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: WeatherCondition[];
  clouds: number;
  pop: number;
  rain?: number;
  snow?: number;
  uvi: number;
}

export interface WeatherAlert {
  sender_name: string;
  event: string;
  start: number;
  end: number;
  description: string;
  tags: string[];
}

export interface AirQualityData {
  coord: {
    lon: number;
    lat: number;
  };
  list: Array<{
    main: {
      aqi: number; // 1-5 scale
    };
    components: {
      co: number;
      no: number;
      no2: number;
      o3: number;
      so2: number;
      pm2_5: number;
      pm10: number;
      nh3: number;
    };
    dt: number;
  }>;
}

class OpenWeatherAPI {
  private apiKey: string;
  private baseUrl: string;
  private geoUrl: string;
  private pendingRequests: Map<string, Promise<unknown>>;

  constructor() {
    this.apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY || '';
    this.baseUrl = import.meta.env.VITE_OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/3.0';
    this.geoUrl = import.meta.env.VITE_OPENWEATHER_GEO_URL || 'https://api.openweathermap.org/geo/1.0';
    this.pendingRequests = new Map();

    this.validateApiKey();
  }

  /**
   * Validate API key format on initialization
   */
  private validateApiKey(): void {
    if (!this.apiKey) {
      console.error('OpenWeatherMap API key is missing. Please set VITE_OPENWEATHER_API_KEY in .env file');
      return;
    }

    // OpenWeatherMap API keys are 32 alphanumeric characters
    const apiKeyPattern = /^[a-zA-Z0-9]{32}$/;
    if (!apiKeyPattern.test(this.apiKey)) {
      console.warn('OpenWeatherMap API key format appears invalid. Expected 32 alphanumeric characters.');
    }
  }

  /**
   * Fetch weather data with caching and request deduplication
   */
  async fetchWeather(lat: number, lon: number): Promise<WeatherData> {
    // Round coordinates to reduce cache misses
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const cacheKey = `weather_${roundedLat}_${roundedLon}`;

    // Check cache first
    const cached = await cacheManager.get<WeatherData>(cacheKey);
    if (cached) {
      console.log(`Cache hit (${cached.metadata.source}):`, cacheKey, `Age: ${Math.round(cached.metadata.age / 1000)}s`);
      return cached.data;
    }

    // Request deduplication - check if request is already in flight
    const existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      console.log('Request deduplication:', cacheKey);
      return existingRequest as Promise<WeatherData>;
    }

    // Make new request
    const request = this.makeWeatherRequest(roundedLat, roundedLon, cacheKey);
    this.pendingRequests.set(cacheKey, request);

    try {
      const data = await request;
      return data;
    } finally {
      this.pendingRequests.delete(cacheKey);
    }
  }

  /**
   * Make actual API request with error handling
   */
  private async makeWeatherRequest(lat: number, lon: number, cacheKey: string): Promise<WeatherData> {
    const url = `${this.baseUrl}/onecall?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&exclude=minutely`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data: WeatherData = await response.json();

      // Cache successful response
      await cacheManager.set(cacheKey, data);

      return data;
    } catch (error) {
      console.error('Failed to fetch weather data:', error);

      // Try to return stale cache as fallback
      const staleCache = await cacheManager.get<WeatherData>(cacheKey);
      if (staleCache) {
        console.warn('Returning stale cache data due to API error');
        return staleCache.data;
      }

      throw error;
    }
  }

  /**
   * Fetch air quality data
   */
  async fetchAirQuality(lat: number, lon: number): Promise<AirQualityData> {
    const roundedLat = Math.round(lat * 100) / 100;
    const roundedLon = Math.round(lon * 100) / 100;
    const cacheKey = `air_quality_${roundedLat}_${roundedLon}`;

    // Check cache first
    const cached = await cacheManager.get<AirQualityData>(cacheKey);
    if (cached) {
      return cached.data;
    }

    // Request deduplication
    const existingRequest = this.pendingRequests.get(cacheKey);
    if (existingRequest) {
      return existingRequest as Promise<AirQualityData>;
    }

    const url = `http://api.openweathermap.org/data/2.5/air_pollution?lat=${roundedLat}&lon=${roundedLon}&appid=${this.apiKey}`;

    const request = (async () => {
      try {
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Air Quality API Error: ${response.status}`);
        }

        const data: AirQualityData = await response.json();
        await cacheManager.set(cacheKey, data);

        return data;
      } catch (error) {
        console.error('Failed to fetch air quality data:', error);

        // Try stale cache
        const staleCache = await cacheManager.get<AirQualityData>(cacheKey);
        if (staleCache) {
          return staleCache.data;
        }

        throw error;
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
   * Test API key validity
   */
  async testApiKey(): Promise<boolean> {
    try {
      // Test with a known location (London)
      const response = await fetch(
        `${this.baseUrl}/onecall?lat=51.5074&lon=-0.1278&appid=${this.apiKey}&units=metric&exclude=minutely,hourly,daily`
      );

      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Get API key status
   */
  getApiKeyStatus(): { valid: boolean; configured: boolean } {
    return {
      configured: !!this.apiKey,
      valid: /^[a-zA-Z0-9]{32}$/.test(this.apiKey)
    };
  }
}

// Export singleton instance
export const openWeatherAPI = new OpenWeatherAPI();
