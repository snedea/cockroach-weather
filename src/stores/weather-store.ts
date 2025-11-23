/**
 * Weather data store
 * Manages current weather, forecasts, and loading states
 */

import { create } from 'zustand';
import type { WeatherData, AirQualityData } from '../services/api/openweather';
import { openWeatherAPI } from '../services/api/openweather';

interface WeatherState {
  weatherData: WeatherData | null;
  airQuality: AirQualityData | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
  cacheSource: 'memory' | 'localStorage' | 'serviceWorker' | 'network' | null;
  cacheAge: number | null;

  // Current location
  currentLat: number | null;
  currentLon: number | null;
  locationName: string | null;

  // Actions
  fetchWeather: (lat: number, lon: number, locationName?: string) => Promise<void>;
  fetchAirQuality: (lat: number, lon: number) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

export const useWeatherStore = create<WeatherState>((set, get) => ({
  weatherData: null,
  airQuality: null,
  isLoading: false,
  error: null,
  lastUpdated: null,
  cacheSource: null,
  cacheAge: null,
  currentLat: null,
  currentLon: null,
  locationName: null,

  fetchWeather: async (lat, lon, locationName) => {
    const state = get();

    // Don't refetch if we already have data for this location and it's recent
    if (
      state.weatherData &&
      state.currentLat === lat &&
      state.currentLon === lon &&
      state.lastUpdated &&
      Date.now() - state.lastUpdated < 5 * 60 * 1000 // 5 minutes
    ) {
      return;
    }

    set({
      isLoading: true,
      error: null,
      currentLat: lat,
      currentLon: lon,
      locationName: locationName ?? null
    });

    try {
      const data = await openWeatherAPI.fetchWeather(lat, lon);

      set({
        weatherData: data,
        isLoading: false,
        lastUpdated: Date.now(),
        cacheSource: 'network', // Will be updated by cache manager metadata
        error: null
      });

      // Also fetch air quality in background
      get().fetchAirQuality(lat, lon);
    } catch (error) {
      console.error('Failed to fetch weather:', error);

      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch weather data'
      });
    }
  },

  fetchAirQuality: async (lat, lon) => {
    try {
      const data = await openWeatherAPI.fetchAirQuality(lat, lon);

      set({
        airQuality: data
      });
    } catch (error) {
      console.error('Failed to fetch air quality:', error);
      // Don't set error state for air quality - it's optional
    }
  },

  clearError: () => set({ error: null }),

  reset: () =>
    set({
      weatherData: null,
      airQuality: null,
      isLoading: false,
      error: null,
      lastUpdated: null,
      cacheSource: null,
      cacheAge: null,
      currentLat: null,
      currentLon: null,
      locationName: null
    })
}));
