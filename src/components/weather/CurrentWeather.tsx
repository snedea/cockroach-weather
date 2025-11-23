/**
 * Current weather display component
 */

import { useWeatherStore } from '../../stores/weather-store';
import { useSettingsStore } from '../../stores/settings-store';
import { WeatherIcon } from './WeatherIcon';
import { WeatherDetails } from './WeatherDetails';
import {
  convertTemperature,
  formatTemperature,
  getFeelsLikeDescription
} from '../../utils/conversions';
import { formatTime, formatCacheAge } from '../../utils/date-formatters';

export function CurrentWeather() {
  const { weatherData, isLoading, error, locationName, lastUpdated, cacheAge } = useWeatherStore();
  const { temperatureUnit, showFeelsLike } = useSettingsStore();

  if (isLoading) {
    return (
      <div className="animate-pulse bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
          <span className="text-2xl">⚠️</span>
          <div>
            <h3 className="font-semibold">Error Loading Weather</h3>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 text-center">
        <span className="text-6xl mb-4 inline-block">🌍</span>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Search for a Location</h3>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Enter a city name or zip code to see weather conditions
        </p>
      </div>
    );
  }

  const current = weatherData.current;
  const temp = convertTemperature(current.temp, 'C', temperatureUnit);
  const feelsLike = convertTemperature(current.feels_like, 'C', temperatureUnit);
  const weather = current.weather[0];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Location and timestamp */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{locationName || 'Unknown Location'}</h2>
        {lastUpdated && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {formatCacheAge(cacheAge || (Date.now() - lastUpdated))}
          </p>
        )}
      </div>

      {/* Main weather card */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 dark:from-blue-700 dark:to-blue-800 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-6xl font-bold">{Math.round(temp)}°</span>
              <span className="text-2xl">{temperatureUnit}</span>
            </div>
            {showFeelsLike && (
              <p className="text-blue-100 mt-2">
                {getFeelsLikeDescription(temp, feelsLike)} • {formatTemperature(feelsLike, temperatureUnit)}
              </p>
            )}
            <p className="text-xl mt-4 capitalize">{weather?.description}</p>
          </div>
          <div className="text-center">
            <WeatherIcon iconCode={weather?.icon || '01d'} size="xl" description={weather?.description} />
          </div>
        </div>

        {/* Sun times */}
        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-blue-400/30">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌅</span>
            <div>
              <p className="text-xs text-blue-100">Sunrise</p>
              <p className="font-semibold">{formatTime(current.sunrise)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌇</span>
            <div>
              <p className="text-xs text-blue-100">Sunset</p>
              <p className="font-semibold">{formatTime(current.sunset)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weather details */}
      <WeatherDetails
        humidity={current.humidity}
        pressure={current.pressure}
        windSpeed={current.wind_speed}
        windDeg={current.wind_deg}
        windGust={current.wind_gust}
        visibility={current.visibility}
        uvi={current.uvi}
      />
    </div>
  );
}
