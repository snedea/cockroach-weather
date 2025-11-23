# Cockroach Weather - Quick Reference Guide

A fast lookup guide for critical implementation decisions and code patterns.

---

## API Endpoints Quick Lookup

### One Call API 3.0 (Primary - Recommended)
```
https://api.openweathermap.org/data/3.0/onecall?lat={lat}&lon={lon}&appid={API_KEY}&units={units}
```
- **Units:** `metric` (Celsius), `imperial` (Fahrenheit), `standard` (Kelvin)
- **Exclude:** `minutely,hourly,daily,alerts` (comma-separated)
- **Response:** current, hourly (48h), daily (8d)
- **Update:** Every 10 minutes

### Fallback: Current Weather + 5-day Forecast
```
Current: https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={API_KEY}&units={units}
Forecast: https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={API_KEY}&units={units}
```
- **Use if:** One Call 3.0 unavailable
- **Response:** 3-hour intervals (5 days)
- **Limitation:** No hourly breakdown in 2.5

### Geocoding (City Search)
```
Forward: https://api.openweathermap.org/geo/1.0/direct?q={city}&limit=5&appid={API_KEY}
Reverse: https://api.openweathermap.org/geo/1.0/reverse?lat={lat}&lon={lon}&limit=1&appid={API_KEY}
```

### Air Quality Index (AQI)
```
Current: https://api.openweathermap.org/data/2.5/air_pollution?lat={lat}&lon={lon}&appid={API_KEY}
Forecast: https://api.openweathermap.org/data/2.5/air_pollution/forecast?lat={lat}&lon={lon}&appid={API_KEY}
```
- **AQI Scale:** 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
- **Pollutants:** CO, NO, NO2, O3, SO2, PM2.5, PM10, NH3

---

## Rate Limits & Caching Strategy

### Rate Limits
- **Free Tier:** 1,000 calls/day (no per-minute limit documented)
- **Paid Tier:** 60 calls/minute typical starting point
- **Error Status:** 429 (Too Many Requests) with `Retry-After` header

### Cache TTL (Time-To-Live)
```javascript
const CACHE_CONFIG = {
  CURRENT: 600000,       // 10 minutes (respects API update frequency)
  HOURLY: 900000,        // 15 minutes
  DAILY: 1800000,        // 30 minutes
  GEOCODE: 86400000      // 24 hours
}
```

### Caching Strategy by Use Case
| Use Case | TTL | Reason |
|----------|-----|--------|
| Current weather | 10 min | API updates every 10 minutes |
| Hourly forecast | 15 min | Changes slowly, slight delay acceptable |
| Daily forecast | 30 min | Very stable, rarely changes |
| City search results | 24 hours | City coordinates never change |
| Favorite locations | No expiry | Stored preferences |

### Time Bucketing Pattern
```javascript
// Groups requests into 10-minute buckets
// Requests within same bucket share cache key
function generateCacheKey(location, type) {
  const now = Date.now()
  const bucket = now - (now % 600000) // 10-minute bucket
  return `weather_${location}_${type}_${bucket}`
}
```

---

## Tech Stack Cheat Sheet

### Frontend Stack
```
React 18 + TypeScript + Vite + Tailwind CSS
├── State: Zustand
├── Charts: Recharts (for hourly forecast)
├── HTTP: Fetch API
├── Icons: react-icons
├── Testing: Vitest + React Testing Library + Playwright
└── Package Manager: npm/pnpm
```

### Component Library Pattern
```javascript
// shadcn/ui OR Headless UI (choose one)
// + Tailwind CSS styling
// + react-icons for weather icons

// Example imports:
import { Button } from '@/components/ui/button'
import { WiCloud, WiRain } from 'react-icons/wi'
```

### State Management with Zustand
```javascript
// Weather store
import { create } from 'zustand'

const useWeatherStore = create((set) => ({
  currentWeather: null,
  selectedLocation: null,
  units: 'metric',
  favorites: [],

  // Actions
  setCurrentWeather: (data) => set({ currentWeather: data }),
  setUnits: (u) => set({ units: u }),
  addFavorite: (loc) => set(state => ({
    favorites: [...state.favorites, loc]
  }))
}))

// In components:
const weather = useWeatherStore(state => state.currentWeather)
const setWeather = useWeatherStore(state => state.setCurrentWeather)
```

### Cache Service Pattern
```javascript
class CacheService {
  set(key, data, ttl) {
    const entry = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl
    }
    localStorage.setItem(key, JSON.stringify(entry))
  }

  get(key) {
    const item = localStorage.getItem(key)
    if (!item) return null

    const entry = JSON.parse(item)
    if (Date.now() > entry.expiresAt) {
      localStorage.removeItem(key)
      return null
    }
    return entry.data
  }
}

// Usage
const cache = new CacheService()
cache.set('london_current', weatherData, 600000)
const cached = cache.get('london_current')
```

---

## Unit Conversion Formulas

### Temperature
```javascript
// Celsius to Fahrenheit
F = (C × 9/5) + 32
// Example: 15°C = (15 × 9/5) + 32 = 59°F

// Fahrenheit to Celsius
C = (F - 32) × 5/9
// Example: 59°F = (59 - 32) × 5/9 = 15°C
```

### Speed
```javascript
// km/h to mph
mph = kmh / 1.60934
// Example: 10 km/h = 10 / 1.60934 = 6.2 mph

// mph to km/h
kmh = mph × 1.60934
// Example: 6.2 mph = 6.2 × 1.60934 = 10 km/h

// m/s to km/h (API sometimes returns m/s)
kmh = ms * 3.6
// Example: 5 m/s = 5 × 3.6 = 18 km/h
```

### Pressure
```javascript
// Millibars to inches of mercury
inHg = mb × 0.02953
// Example: 1013 mb = 1013 × 0.02953 = 29.9 inHg

// Inches of mercury to millibars
mb = inHg / 0.02953
```

### Distance
```javascript
// Meters to miles
miles = meters / 1609.34
// Example: 10000 m = 10000 / 1609.34 = 6.2 miles

// Miles to meters
meters = miles × 1609.34
```

---

## OpenWeatherMap Icon Mapping

### Icon Code to Description
```javascript
const WEATHER_ICONS = {
  '01d': 'clear-day',
  '01n': 'clear-night',
  '02d': 'partly-cloudy-day',
  '02n': 'partly-cloudy-night',
  '03d': 'cloudy',
  '03n': 'cloudy',
  '04d': 'overcast',
  '04n': 'overcast',
  '09d': 'drizzle',
  '09n': 'drizzle',
  '10d': 'rain-day',
  '10n': 'rain-night',
  '11d': 'thunderstorm',
  '11n': 'thunderstorm',
  '13d': 'snow',
  '13n': 'snow',
  '50d': 'fog',
  '50n': 'fog'
}
```

### Weather Condition Groups
```
Thunderstorm:  200-232
Drizzle:       300-321
Rain:          500-531
Snow:          600-622
Atmosphere:    701-781
Clear:         800
Clouds:        801-804
```

---

## Common Error Responses

### HTTP Status Codes
```
401 - Unauthorized (invalid API key)
404 - Not Found (city not found in geocoding)
429 - Too Many Requests (rate limited)
500 - Internal Server Error
503 - Service Unavailable
```

### Error Handling Pattern
```javascript
async function fetchWeatherWithErrorHandling(lat, lon) {
  try {
    const response = await fetch(url)

    if (!response.ok) {
      switch (response.status) {
        case 401:
          throw new Error('Invalid API key')
        case 404:
          throw new Error('Location not found')
        case 429:
          throw new Error('Rate limited. Try again later.')
        case 5xx:
          throw new Error('API unavailable. Using cached data.')
        default:
          throw new Error(`API error: ${response.status}`)
      }
    }

    return await response.json()
  } catch (error) {
    // Try to return cached data
    const cached = cache.get(key)
    if (cached) {
      console.warn('Using cached data:', error.message)
      return { ...cached, fromCache: true }
    }
    throw error
  }
}
```

---

## Testing Patterns

### Unit Test Template
```javascript
import { describe, it, expect } from 'vitest'
import { celsiusToFahrenheit } from './converter'

describe('Unit Converter', () => {
  it('converts 0°C to 32°F', () => {
    expect(celsiusToFahrenheit(0)).toBe(32)
  })

  it('handles negative temperatures', () => {
    expect(celsiusToFahrenheit(-40)).toBe(-40)
  })
})
```

### Component Test Template
```javascript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WeatherSearch } from './WeatherSearch'

describe('WeatherSearch', () => {
  it('searches for city when form submitted', async () => {
    render(<WeatherSearch />)

    const input = screen.getByRole('textbox')
    const button = screen.getByRole('button', { name: /search/i })

    await userEvent.type(input, 'London')
    await userEvent.click(button)

    expect(screen.getByText('London')).toBeInTheDocument()
  })
})
```

### MSW Mock Handler Template
```javascript
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('*/data/3.0/onecall', () => {
    return HttpResponse.json({
      lat: 51.5074,
      lon: -0.1278,
      current: {
        temp: 15.5,
        weather: [{ main: 'Clouds' }]
      },
      hourly: [],
      daily: []
    })
  })
]
```

### E2E Test Template (Playwright)
```javascript
import { test, expect } from '@playwright/test'

test('search for weather by city', async ({ page }) => {
  await page.goto('/')

  const input = page.getByRole('textbox')
  await input.fill('London')
  await page.getByText('London').first().click()

  await expect(page.getByText('London')).toBeVisible()
  await expect(page.getByTestId('temperature')).toBeVisible()
})
```

---

## Performance Optimization Checklist

### Bundle Size Targets
- [ ] React + React DOM: ~42KB gzipped
- [ ] Zustand: <1KB
- [ ] Recharts: ~45KB
- [ ] Tailwind CSS: ~15KB
- [ ] React Icons: ~24KB
- **Total target:** <130KB gzipped

### Loading Performance
- [ ] Initial load: <3 seconds (LCP)
- [ ] Weather search: <1s cached / <2s API
- [ ] Chart render: <500ms
- [ ] Lighthouse score: >90

### Caching Targets
- [ ] Same location requests within 10min: Cache hit
- [ ] 2+ tabs same location: Request deduplication
- [ ] API calls per session: <5 with caching
- [ ] localStorage usage: <1MB

### Network Optimization
- [ ] API requests bundled (don't fetch weather + AQI separately)
- [ ] Debounce search input (500ms)
- [ ] Lazy load charts (React.lazy)
- [ ] Compress images (WebP format)

---

## Debugging Tips

### Check Cache
```javascript
// In browser console
localStorage.getItem('weather_london_current')
JSON.parse(localStorage.getItem('weather_london_current'))
```

### Monitor API Calls
```javascript
// Chrome DevTools: Network tab
// Filter: api.openweathermap.org
// Check: Response, Size, Time, Status codes
```

### Test Rate Limiting
```javascript
// Simulate rate limit in DevTools
// Network tab → Throttling → Offline
// Or use DevTools to mock 429 response
```

### Clear Cache for Testing
```javascript
// Browser console
localStorage.clear() // Clear all localStorage
sessionStorage.clear() // Clear all sessionStorage
```

### Check Zustand Store
```javascript
// In browser console
import { useWeatherStore } from '@/store/weather'
// In React DevTools:
// - Hooks inspector shows store state
// - Can modify and test state changes
```

---

## Deployment Checklist

### Environment Variables
```bash
# .env.local (development - NEVER COMMIT)
VITE_OPENWEATHER_API_KEY=your_key_here

# .env.example (for repo)
VITE_OPENWEATHER_API_KEY=

# Production: Set in hosting platform
# Vercel: Settings → Environment Variables
# Netlify: Site settings → Build & deploy → Environment
```

### Pre-Deployment Tests
- [ ] `npm run build` succeeds
- [ ] `npm run preview` works (test production build)
- [ ] `npm run test` all pass
- [ ] `npm run test:integration` all pass
- [ ] Lighthouse audit >90
- [ ] Mobile responsiveness checked
- [ ] Offline mode tested

### Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production
vercel --prod
```

### Netlify Deployment
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy

# Production
netlify deploy --prod
```

---

## Useful Links

### API & Documentation
- [OpenWeatherMap One Call API 3.0](https://openweathermap.org/api/one-call-3)
- [OpenWeatherMap Pricing](https://openweathermap.org/pricing)
- [Free Account Setup](https://openweathermap.org/api)

### Libraries
- [React Docs](https://react.dev)
- [Zustand](https://github.com/pmndrs/zustand)
- [Recharts](https://recharts.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite](https://vitejs.dev)

### Testing
- [Vitest Docs](https://vitest.dev)
- [React Testing Library](https://testing-library.com/react)
- [Mock Service Worker](https://mswjs.io)
- [Playwright](https://playwright.dev)

### Deployment
- [Vercel](https://vercel.com)
- [Netlify](https://netlify.com)
- [GitHub Pages](https://pages.github.com)

---

**Last Updated:** November 23, 2025
**Status:** COMPLETE - Ready for Reference During Development
