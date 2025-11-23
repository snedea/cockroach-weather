/**
 * Unit toggle controls for temperature and wind speed
 */

import { useSettingsStore } from '../../stores/settings-store';

export function UnitToggle() {
  const { temperatureUnit, windSpeedUnit, toggleTemperatureUnit, toggleWindSpeedUnit } = useSettingsStore();

  return (
    <div className="flex items-center gap-3">
      {/* Temperature toggle */}
      <button
        onClick={toggleTemperatureUnit}
        className="flex items-center bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        aria-label="Toggle temperature unit"
      >
        <span
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            temperatureUnit === 'C'
              ? 'bg-blue-500 text-white'
              : 'bg-transparent text-gray-700 dark:text-gray-300'
          }`}
        >
          °C
        </span>
        <span
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            temperatureUnit === 'F'
              ? 'bg-blue-500 text-white'
              : 'bg-transparent text-gray-700 dark:text-gray-300'
          }`}
        >
          °F
        </span>
      </button>

      {/* Wind speed toggle */}
      <button
        onClick={toggleWindSpeedUnit}
        className="flex items-center bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        aria-label="Toggle wind speed unit"
      >
        <span
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            windSpeedUnit === 'ms'
              ? 'bg-blue-500 text-white'
              : 'bg-transparent text-gray-700 dark:text-gray-300'
          }`}
        >
          m/s
        </span>
        <span
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            windSpeedUnit === 'mph'
              ? 'bg-blue-500 text-white'
              : 'bg-transparent text-gray-700 dark:text-gray-300'
          }`}
        >
          mph
        </span>
        <span
          className={`px-3 py-2 text-sm font-medium transition-colors ${
            windSpeedUnit === 'kmh'
              ? 'bg-blue-500 text-white'
              : 'bg-transparent text-gray-700 dark:text-gray-300'
          }`}
        >
          km/h
        </span>
      </button>
    </div>
  );
}
