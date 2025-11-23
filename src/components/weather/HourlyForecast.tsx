/**
 * 48-hour forecast chart using Recharts
 * Memoized for performance optimization
 */

import { memo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useWeatherStore } from '../../stores/weather-store';
import { useSettingsStore } from '../../stores/settings-store';
import { convertTemperature } from '../../utils/conversions';
import { formatTime } from '../../utils/date-formatters';

interface ChartDataPoint {
  time: string;
  timestamp: number;
  temp: number;
  feelsLike: number;
  pop: number;
}

export const HourlyForecast = memo(function HourlyForecast() {
  const { weatherData } = useWeatherStore();
  const { temperatureUnit } = useSettingsStore();

  if (!weatherData?.hourly) {
    return null;
  }

  // Take first 48 hours
  const hourlyData = weatherData.hourly.slice(0, 48);

  // Prepare chart data
  const chartData: ChartDataPoint[] = hourlyData.map((hour) => ({
    time: formatTime(hour.dt),
    timestamp: hour.dt,
    temp: Math.round(convertTemperature(hour.temp, 'C', temperatureUnit)),
    feelsLike: Math.round(convertTemperature(hour.feels_like, 'C', temperatureUnit)),
    pop: Math.round(hour.pop * 100)
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">48-Hour Forecast</h3>

      <div className="h-64 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
            <XAxis
              dataKey="time"
              stroke="#9CA3AF"
              fontSize={12}
              interval={5}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis
              stroke="#9CA3AF"
              fontSize={12}
              label={{ value: `°${temperatureUnit}`, angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              content={<CustomTooltip />}
              contentStyle={{
                backgroundColor: 'rgba(17, 24, 39, 0.95)',
                border: '1px solid #374151',
                borderRadius: '0.5rem',
                padding: '0.75rem'
              }}
            />
            <Line
              type="monotone"
              dataKey="temp"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={false}
              name="Temperature"
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="feelsLike"
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
              name="Feels Like"
              strokeDasharray="5 5"
              opacity={0.7}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-blue-500"></div>
          <span className="text-gray-600 dark:text-gray-400">Temperature</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-0.5 bg-green-500 opacity-70" style={{ borderTop: '2px dashed' }}></div>
          <span className="text-gray-600 dark:text-gray-400">Feels Like</span>
        </div>
      </div>
    </div>
  );
});

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    dataKey: string;
    color: string;
    payload: ChartDataPoint;
  }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0]?.payload;
  if (!data) return null;

  return (
    <div className="bg-gray-900 text-white p-3 rounded-lg shadow-xl border border-gray-700">
      <p className="font-semibold mb-2">{data.time}</p>
      <div className="space-y-1 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>Temp: {data.temp}°</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>Feels: {data.feelsLike}°</span>
        </div>
        {data.pop > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-sky-400 rounded-full"></div>
            <span>Rain: {data.pop}%</span>
          </div>
        )}
      </div>
    </div>
  );
}
