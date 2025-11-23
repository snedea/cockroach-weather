/**
 * 5-day daily forecast component
 */

import { useState } from 'react';
import { useWeatherStore } from '../../stores/weather-store';
import { useSettingsStore } from '../../stores/settings-store';
import { WeatherIcon } from './WeatherIcon';
import { convertTemperature, formatTemperature } from '../../utils/conversions';
import { getDateLabel, formatTime } from '../../utils/date-formatters';

export function DailyForecast() {
  const { weatherData } = useWeatherStore();
  const { temperatureUnit } = useSettingsStore();
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  if (!weatherData?.daily) {
    return null;
  }

  const dailyForecasts = weatherData.daily.slice(0, 5);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">5-Day Forecast</h3>

      <div className="space-y-2">
        {dailyForecasts.map((day, index) => {
          const isExpanded = expandedDay === index;
          const tempMax = convertTemperature(day.temp.max, 'C', temperatureUnit);
          const tempMin = convertTemperature(day.temp.min, 'C', temperatureUnit);
          const weather = day.weather[0];

          return (
            <div key={day.dt} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              {/* Main row */}
              <button
                onClick={() => setExpandedDay(isExpanded ? null : index)}
                className="w-full p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-4 flex-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white w-24">
                    {getDateLabel(day.dt)}
                  </span>

                  <WeatherIcon iconCode={weather?.icon || '01d'} size="sm" description={weather?.description} />

                  <span className="text-sm text-gray-600 dark:text-gray-400 capitalize flex-1 text-left">
                    {weather?.description}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatTemperature(tempMax, temperatureUnit, 0)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {formatTemperature(tempMin, temperatureUnit, 0)}
                    </span>
                  </div>

                  <span className="text-gray-400 dark:text-gray-500">
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>
              </button>

              {/* Expanded details */}
              {isExpanded && (
                <div className="px-4 pb-4 bg-gray-50 dark:bg-gray-700/30 border-t border-gray-200 dark:border-gray-700 animate-slide-up">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    <DetailItem
                      label="Morning"
                      value={formatTemperature(convertTemperature(day.temp.morn, 'C', temperatureUnit), temperatureUnit, 0)}
                    />
                    <DetailItem
                      label="Afternoon"
                      value={formatTemperature(convertTemperature(day.temp.day, 'C', temperatureUnit), temperatureUnit, 0)}
                    />
                    <DetailItem
                      label="Evening"
                      value={formatTemperature(convertTemperature(day.temp.eve, 'C', temperatureUnit), temperatureUnit, 0)}
                    />
                    <DetailItem
                      label="Night"
                      value={formatTemperature(convertTemperature(day.temp.night, 'C', temperatureUnit), temperatureUnit, 0)}
                    />
                    <DetailItem
                      label="Humidity"
                      value={`${day.humidity}%`}
                    />
                    <DetailItem
                      label="Chance of Rain"
                      value={`${Math.round(day.pop * 100)}%`}
                    />
                    <DetailItem
                      label="Sunrise"
                      value={formatTime(day.sunrise)}
                    />
                    <DetailItem
                      label="Sunset"
                      value={formatTime(day.sunset)}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-semibold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}
