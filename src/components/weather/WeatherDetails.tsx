/**
 * Weather details component - displays additional weather metrics
 */

import { useSettingsStore } from '../../stores/settings-store';
import {
  convertWindSpeed,
  formatWindSpeed,
  convertPressure,
  formatPressure,
  formatVisibility,
  degreesToCardinal,
  uvIndexToRisk
} from '../../utils/conversions';

interface WeatherDetailsProps {
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  windGust?: number;
  visibility: number;
  uvi: number;
}

export function WeatherDetails({
  humidity,
  pressure,
  windSpeed,
  windDeg,
  windGust,
  visibility,
  uvi
}: WeatherDetailsProps) {
  const { windSpeedUnit, pressureUnit, showHumidity, showPressure, showWindSpeed, showVisibility, showUVIndex } =
    useSettingsStore();

  const uvRisk = uvIndexToRisk(uvi);

  const convertedWindSpeed = convertWindSpeed(windSpeed, 'ms', windSpeedUnit);
  const convertedPressure = convertPressure(pressure, 'hPa', pressureUnit);
  const windDirection = degreesToCardinal(windDeg);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {showHumidity && (
        <DetailCard
          icon="💧"
          label="Humidity"
          value={`${humidity}%`}
        />
      )}

      {showPressure && (
        <DetailCard
          icon="🌡️"
          label="Pressure"
          value={formatPressure(convertedPressure, pressureUnit)}
        />
      )}

      {showWindSpeed && (
        <DetailCard
          icon="💨"
          label="Wind"
          value={formatWindSpeed(convertedWindSpeed, windSpeedUnit)}
          subtitle={`${windDirection} ${windGust ? `• Gust ${formatWindSpeed(convertWindSpeed(windGust, 'ms', windSpeedUnit), windSpeedUnit, 0)}` : ''}`}
        />
      )}

      {showVisibility && (
        <DetailCard
          icon="👁️"
          label="Visibility"
          value={formatVisibility(visibility, windSpeedUnit === 'mph')}
        />
      )}

      {showUVIndex && (
        <DetailCard
          icon="☀️"
          label="UV Index"
          value={uvi.toFixed(1)}
          subtitle={uvRisk.level}
          subtitleClass={uvRisk.color}
        />
      )}

      <DetailCard
        icon="☁️"
        label="Humidity"
        value={`${humidity}%`}
      />
    </div>
  );
}

interface DetailCardProps {
  icon: string;
  label: string;
  value: string;
  subtitle?: string;
  subtitleClass?: string;
}

function DetailCard({ icon, label, value, subtitle, subtitleClass }: DetailCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xl">{icon}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-gray-900 dark:text-white">{value}</div>
      {subtitle && (
        <div className={`text-sm mt-1 ${subtitleClass || 'text-gray-500 dark:text-gray-400'}`}>{subtitle}</div>
      )}
    </div>
  );
}
