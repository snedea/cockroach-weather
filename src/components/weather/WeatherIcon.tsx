/**
 * Weather icon component
 * Maps OpenWeatherMap icon codes to emoji/SVG icons
 */

interface WeatherIconProps {
  iconCode: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  description?: string;
}

const ICON_SIZES = {
  sm: 'text-2xl',
  md: 'text-4xl',
  lg: 'text-6xl',
  xl: 'text-8xl'
};

// Map OpenWeatherMap icon codes to emoji
const ICON_MAP: Record<string, string> = {
  '01d': '☀️', // clear sky day
  '01n': '🌙', // clear sky night
  '02d': '🌤️', // few clouds day
  '02n': '☁️', // few clouds night
  '03d': '☁️', // scattered clouds
  '03n': '☁️',
  '04d': '☁️', // broken clouds
  '04n': '☁️',
  '09d': '🌧️', // shower rain
  '09n': '🌧️',
  '10d': '🌦️', // rain day
  '10n': '🌧️', // rain night
  '11d': '⛈️', // thunderstorm
  '11n': '⛈️',
  '13d': '❄️', // snow
  '13n': '❄️',
  '50d': '🌫️', // mist
  '50n': '🌫️'
};

export function WeatherIcon({ iconCode, size = 'md', description }: WeatherIconProps) {
  const icon = ICON_MAP[iconCode] || '🌡️';
  const sizeClass = ICON_SIZES[size];

  return (
    <span
      className={`inline-block ${sizeClass}`}
      role="img"
      aria-label={description || 'Weather icon'}
      title={description}
    >
      {icon}
    </span>
  );
}
