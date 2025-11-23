/**
 * Search history and favorites store
 * Persisted to localStorage
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GeocodingResult } from '../services/api/geocoding';

export interface SavedLocation extends GeocodingResult {
  id: string;
  savedAt: number;
  isFavorite: boolean;
}

interface SearchState {
  searchHistory: SavedLocation[];
  favorites: SavedLocation[];
  currentLocation: SavedLocation | null;
  maxHistorySize: number;

  // Actions
  addToHistory: (location: GeocodingResult) => void;
  addToFavorites: (location: GeocodingResult) => void;
  removeFromFavorites: (id: string) => void;
  toggleFavorite: (location: GeocodingResult) => void;
  clearHistory: () => void;
  setCurrentLocation: (location: SavedLocation | null) => void;
  removeFromHistory: (id: string) => void;
  isFavorited: (lat: number, lon: number) => boolean;
}

function generateLocationId(location: GeocodingResult): string {
  return `${location.lat.toFixed(2)}_${location.lon.toFixed(2)}`;
}

function createSavedLocation(location: GeocodingResult): SavedLocation {
  return {
    ...location,
    id: generateLocationId(location),
    savedAt: Date.now(),
    isFavorite: false
  };
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set, get) => ({
      searchHistory: [],
      favorites: [],
      currentLocation: null,
      maxHistorySize: 10,

      addToHistory: (location) =>
        set((state) => {
          const id = generateLocationId(location);

          // Remove if already exists
          const filtered = state.searchHistory.filter((item) => item.id !== id);

          // Add to front
          const newHistory = [createSavedLocation(location), ...filtered];

          // Limit size
          if (newHistory.length > state.maxHistorySize) {
            newHistory.length = state.maxHistorySize;
          }

          return { searchHistory: newHistory };
        }),

      addToFavorites: (location) =>
        set((state) => {
          const id = generateLocationId(location);

          // Don't add if already favorited
          if (state.favorites.some((item) => item.id === id)) {
            return state;
          }

          const savedLocation = createSavedLocation(location);
          savedLocation.isFavorite = true;

          return {
            favorites: [savedLocation, ...state.favorites]
          };
        }),

      removeFromFavorites: (id) =>
        set((state) => ({
          favorites: state.favorites.filter((item) => item.id !== id)
        })),

      toggleFavorite: (location) => {
        const state = get();
        const id = generateLocationId(location);

        if (state.favorites.some((item) => item.id === id)) {
          state.removeFromFavorites(id);
        } else {
          state.addToFavorites(location);
        }
      },

      clearHistory: () => set({ searchHistory: [] }),

      setCurrentLocation: (location) => set({ currentLocation: location }),

      removeFromHistory: (id) =>
        set((state) => ({
          searchHistory: state.searchHistory.filter((item) => item.id !== id)
        })),

      isFavorited: (lat, lon) => {
        const id = `${lat.toFixed(2)}_${lon.toFixed(2)}`;
        return get().favorites.some((item) => item.id === id);
      }
    }),
    {
      name: 'cockroach-weather-search',
      version: 1
    }
  )
);
