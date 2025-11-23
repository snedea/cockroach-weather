/**
 * Settings store for user preferences
 * Persisted to localStorage
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TemperatureUnit = 'C' | 'F';
export type WindSpeedUnit = 'ms' | 'mph' | 'kmh';
export type PressureUnit = 'hPa' | 'inHg';
export type ThemeMode = 'light' | 'dark' | 'system';

interface SettingsState {
  // Units
  temperatureUnit: TemperatureUnit;
  windSpeedUnit: WindSpeedUnit;
  pressureUnit: PressureUnit;

  // Theme
  theme: ThemeMode;

  // Display preferences
  use12HourFormat: boolean;
  showFeelsLike: boolean;
  showHumidity: boolean;
  showWindSpeed: boolean;
  showPressure: boolean;
  showVisibility: boolean;
  showUVIndex: boolean;

  // Actions
  setTemperatureUnit: (unit: TemperatureUnit) => void;
  setWindSpeedUnit: (unit: WindSpeedUnit) => void;
  setPressureUnit: (unit: PressureUnit) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTemperatureUnit: () => void;
  toggleWindSpeedUnit: () => void;
  setDisplayPreference: (key: string, value: boolean) => void;
  resetToDefaults: () => void;
}

const DEFAULT_SETTINGS = {
  temperatureUnit: 'C' as TemperatureUnit,
  windSpeedUnit: 'ms' as WindSpeedUnit,
  pressureUnit: 'hPa' as PressureUnit,
  theme: 'system' as ThemeMode,
  use12HourFormat: true,
  showFeelsLike: true,
  showHumidity: true,
  showWindSpeed: true,
  showPressure: true,
  showVisibility: true,
  showUVIndex: true
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),

      setWindSpeedUnit: (unit) => set({ windSpeedUnit: unit }),

      setPressureUnit: (unit) => set({ pressureUnit: unit }),

      setTheme: (theme) => {
        set({ theme });

        // Apply theme to document
        const root = document.documentElement;
        if (theme === 'dark') {
          root.classList.add('dark');
        } else if (theme === 'light') {
          root.classList.remove('dark');
        } else {
          // System preference
          const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          root.classList.toggle('dark', isDark);
        }
      },

      toggleTemperatureUnit: () =>
        set((state) => ({
          temperatureUnit: state.temperatureUnit === 'C' ? 'F' : 'C'
        })),

      toggleWindSpeedUnit: () =>
        set((state) => {
          const units: WindSpeedUnit[] = ['ms', 'mph', 'kmh'];
          const currentIndex = units.indexOf(state.windSpeedUnit);
          const nextIndex = (currentIndex + 1) % units.length;
          return { windSpeedUnit: units[nextIndex] };
        }),

      setDisplayPreference: (key, value) =>
        set((state) => ({
          ...state,
          [key]: value
        })),

      resetToDefaults: () => set(DEFAULT_SETTINGS)
    }),
    {
      name: 'cockroach-weather-settings',
      version: 1
    }
  )
);

// Apply theme on initial load
const applyInitialTheme = () => {
  const state = useSettingsStore.getState();
  state.setTheme(state.theme);

  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const currentState = useSettingsStore.getState();
    if (currentState.theme === 'system') {
      document.documentElement.classList.toggle('dark', e.matches);
    }
  });
};

// Apply theme when store is created
if (typeof window !== 'undefined') {
  applyInitialTheme();
}
