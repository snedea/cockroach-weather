/**
 * Search bar component with autocomplete and geolocation
 */

import { useState, useEffect, useRef } from 'react';
import { geocodingAPI, type GeocodingResult } from '../../services/api/geocoding';
import { useWeatherStore } from '../../stores/weather-store';
import { useSearchStore } from '../../stores/search-store';
import { sanitizeSearchInput, isZipCode } from '../../utils/validators';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<NodeJS.Timeout>();

  const { fetchWeather } = useWeatherStore();
  const { addToHistory } = useSearchStore();

  // Debounced search
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);

    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Debounce search by 300ms
    debounceTimer.current = setTimeout(async () => {
      const sanitized = sanitizeSearchInput(query);

      if (isZipCode(sanitized)) {
        // Search by zip code
        const result = await geocodingAPI.searchByZipCode(sanitized);
        setResults(result ? [result] : []);
      } else {
        // Search by city name
        const searchResults = await geocodingAPI.searchByCity(sanitized);
        setResults(searchResults);
      }

      setIsSearching(false);
      setShowResults(true);
    }, 300);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectLocation = async (location: GeocodingResult) => {
    const locationName = geocodingAPI.formatLocation(location);
    setQuery(locationName);
    setShowResults(false);

    // Add to history
    addToHistory(location);

    // Fetch weather
    await fetchWeather(location.lat, location.lon, locationName);
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsGeolocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Reverse geocode to get location name
        const location = await geocodingAPI.reverseGeocode(latitude, longitude);

        if (location) {
          const locationName = geocodingAPI.formatLocation(location);
          setQuery(locationName);
          addToHistory(location);
          await fetchWeather(latitude, longitude, locationName);
        } else {
          await fetchWeather(latitude, longitude, 'Current Location');
        }

        setIsGeolocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Unable to get your location. Please check permissions.');
        setIsGeolocating(false);
      }
    );
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setShowResults(true)}
          placeholder="Search by city name or zip code..."
          className="w-full px-4 py-3 pl-12 pr-24 text-lg border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
        />

        {/* Search icon */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Geolocation button */}
        <button
          onClick={handleGeolocation}
          disabled={isGeolocating}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
          aria-label="Use current location"
          title="Use current location"
        >
          {isGeolocating ? (
            <span className="inline-block animate-spin">⌛</span>
          ) : (
            <span className="text-xl">📍</span>
          )}
        </button>

        {/* Loading indicator */}
        {isSearching && (
          <div className="absolute right-12 top-1/2 -translate-y-1/2">
            <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        )}
      </div>

      {/* Search results dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-80 overflow-y-auto">
          {results.map((result, index) => (
            <button
              key={`${result.lat}-${result.lon}-${index}`}
              onClick={() => handleSelectLocation(result)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-b-0 transition-colors"
            >
              <div className="font-medium text-gray-900 dark:text-white">
                {result.name}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {geocodingAPI.formatLocation(result)}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results */}
      {showResults && results.length === 0 && !isSearching && query.length >= 2 && (
        <div className="absolute z-10 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 text-center text-gray-500 dark:text-gray-400">
          No locations found for "{query}"
        </div>
      )}
    </div>
  );
}
