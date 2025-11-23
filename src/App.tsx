/**
 * Main App component
 */

import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { SearchBar } from './components/search/SearchBar';
import { CurrentWeather } from './components/weather/CurrentWeather';
import { HourlyForecast } from './components/weather/HourlyForecast';
import { DailyForecast } from './components/weather/DailyForecast';
import { AirQuality } from './components/weather/AirQuality';
import { openWeatherAPI } from './services/api/openweather';

function App() {
  useEffect(() => {
    // Validate API key on app initialization
    const apiKeyStatus = openWeatherAPI.getApiKeyStatus();

    if (!apiKeyStatus.configured) {
      console.error('⚠️ OpenWeatherMap API key is not configured');
      console.error('Please create a .env file with VITE_OPENWEATHER_API_KEY');
    } else if (!apiKeyStatus.valid) {
      console.warn('⚠️ OpenWeatherMap API key format appears invalid');
      console.warn('Expected 32 alphanumeric characters');
    } else {
      console.log('✅ OpenWeatherMap API key is configured');

      // Test API key validity
      openWeatherAPI.testApiKey().then((isValid) => {
        if (isValid) {
          console.log('✅ API key is valid');
        } else {
          console.error('❌ API key test failed - check your key');
        }
      });
    }

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('✅ Service Worker registered:', registration);
        })
        .catch((error) => {
          console.error('❌ Service Worker registration failed:', error);
        });
    }

    // Clean up old caches periodically
    const cleanupInterval = setInterval(() => {
      import('./services/cache/cache-manager').then(({ cacheManager }) => {
        cacheManager.cleanup();
      });
    }, 60 * 60 * 1000); // Every hour

    return () => clearInterval(cleanupInterval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Search section */}
        <div className="flex justify-center mb-8">
          <SearchBar />
        </div>

        {/* Weather content */}
        <div className="space-y-8 max-w-6xl mx-auto">
          <CurrentWeather />
          <HourlyForecast />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <DailyForecast />
            <AirQuality />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
