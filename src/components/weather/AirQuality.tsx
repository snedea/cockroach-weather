/**
 * Air Quality Index (AQI) display component
 */

import { useWeatherStore } from '../../stores/weather-store';
import { aqiToRisk } from '../../utils/conversions';

export function AirQuality() {
  const { airQuality } = useWeatherStore();

  if (!airQuality || !airQuality.list[0]) {
    return null;
  }

  const data = airQuality.list[0];
  const aqi = data.main.aqi;
  const components = data.components;
  const risk = aqiToRisk(aqi);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Air Quality</h3>

      {/* AQI Badge */}
      <div className="flex items-center gap-4 mb-6">
        <div className={`${risk.color} ${risk.textColor} rounded-full px-6 py-3 text-center`}>
          <div className="text-3xl font-bold">{aqi}</div>
          <div className="text-sm font-semibold">{risk.level}</div>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>Air Quality Index</p>
          <p className="text-xs mt-1">Based on EPA standard</p>
        </div>
      </div>

      {/* Pollutant levels */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <PollutantCard
          label="PM2.5"
          value={components.pm2_5.toFixed(1)}
          unit="μg/m³"
          icon="🫁"
        />
        <PollutantCard
          label="PM10"
          value={components.pm10.toFixed(1)}
          unit="μg/m³"
          icon="💨"
        />
        <PollutantCard
          label="O₃"
          value={components.o3.toFixed(1)}
          unit="μg/m³"
          icon="🌫️"
        />
        <PollutantCard
          label="NO₂"
          value={components.no2.toFixed(1)}
          unit="μg/m³"
          icon="🏭"
        />
      </div>

      {/* AQI Scale Reference */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">AQI Scale:</p>
        <div className="flex gap-1">
          <div className="flex-1 bg-green-500 h-2 rounded-l" title="Good (1)"></div>
          <div className="flex-1 bg-yellow-400 h-2" title="Fair (2)"></div>
          <div className="flex-1 bg-orange-500 h-2" title="Moderate (3)"></div>
          <div className="flex-1 bg-red-500 h-2" title="Poor (4)"></div>
          <div className="flex-1 bg-purple-600 h-2 rounded-r" title="Very Poor (5)"></div>
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500">Good</span>
          <span className="text-xs text-gray-500">Very Poor</span>
        </div>
      </div>
    </div>
  );
}

interface PollutantCardProps {
  label: string;
  value: string;
  unit: string;
  icon: string;
}

function PollutantCard({ label, value, unit, icon }: PollutantCardProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
      <div className="flex items-center gap-1 mb-1">
        <span className="text-sm">{icon}</span>
        <span className="text-xs text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <div className="text-lg font-semibold text-gray-900 dark:text-white">
        {value}
      </div>
      <div className="text-xs text-gray-500 dark:text-gray-400">{unit}</div>
    </div>
  );
}
