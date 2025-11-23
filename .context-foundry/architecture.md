# Architecture: Cockroach Weather

## System Overview

Cockroach Weather is a resilient, always-on weather application built as a frontend-only SPA. The app provides comprehensive weather data (hourly forecasts, 5-day forecasts, air quality) with a focus on **resilience** - working offline like a cockroach survives harsh conditions. The architecture leverages OpenWeatherMap's CORS-enabled One Call API 3.0 for direct client-side calls, multi-layer caching to minimize API usage, and progressive enhancement for offline functionality.

**Core Philosophy**: Never show empty states. Always display cached data. Feel instant and reliable even when offline.

## Technology Stack

**Frontend Framework**:
- React 18 + TypeScript
- Vite (build tool with HMR)

**State Management**:
- Zustand (<1KB) - Global weather data, user preferences, cache management

**UI & Styling**:
- Tailwind CSS - Utility-first styling with dark mode support
- shadcn/ui - Accessible component library
- Recharts - Performant charting for hourly forecasts

**Testing**:
- Vitest - Unit tests for logic and utilities
- React Testing Library - Component interaction tests
- Mock Service Worker (MSW) - API mocking
- Playwright - E2E tests for critical user flows

**Deployment**:
- Vercel or Netlify (Frontend SPA)
- Optional: Cloudflare Workers (future backend proxy for API key security)

**Performance Budget**:
- Initial bundle: <200KB gzipped
- Time to Interactive: <5s
- First Contentful Paint: <3s

## Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                     User Browser                         │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │           React Application (SPA)                  │ │
│  │                                                    │ │
│  │  ┌──────────────┐  ┌──────────────┐             │ │
│  │  │  UI Layer    │  │  State Layer │             │ │
│  │  │  (Components)│◄─┤  (Zustand)   │             │ │
│  │  └──────────────┘  └──────────────┘             │ │
│  │         ▲                 ▲                       │ │
│  │         │                 │                       │ │
│  │         ▼                 ▼                       │ │
│  │  ┌────────────────────────────────────┐          │ │
│  │  │      API Service Layer             │          │ │
│  │  │  (Request Deduplication, Caching)  │          │ │
│  │  └────────────────────────────────────┘          │ │
│  │         │                 ▲                       │ │
│  │         │                 │                       │ │
│  │         ▼                 │                       │ │
│  │  ┌──────────────┐  ┌─────┴──────┐               │ │
│  │  │ Memory Cache │  │ localStorage│               │ │
│  │  │ (session)    │  │ (10min TTL) │               │ │
│  │  └──────────────┘  └────────────┘               │ │
│  └────────────────────────────────────────────────────┘ │
│                          │                              │
│                          ▼                              │
│  ┌────────────────────────────────────────────────────┐ │
│  │        Service Worker (Optional PWA)                │ │
│  │     - Offline caching                               │ │
│  │     - Background sync                               │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────┬───────────────────────────────────────┘
                   │
                   │ HTTPS (CORS enabled)
                   ▼
         ┌──────────────────────┐
         │  OpenWeatherMap API  │
         │   One Call API 3.0   │
         │  (1,000 calls/day)   │
         └──────────────────────┘
```

### Data Flow

1. **User Action**: Search for location / select saved location / use geolocation
2. **Cache Check**: API service checks memory cache → localStorage → Service Worker
3. **Cache Hit** (data < 10min old): Return cached data instantly
4. **Cache Miss**: Make API call to OpenWeatherMap
5. **Request Deduplication**: Check if identical request already in-flight
6. **API Response**: Store in all cache layers (memory, localStorage, Service Worker)
7. **UI Update**: Zustand triggers React re-render with new data
8. **Error Handling**: On failure, always display cached data with "last updated" timestamp

## File Structure

```
cockroach-weather/
├── .env.example                # API key template (never commit .env)
├── .gitignore                  # Exclude .env, node_modules, dist
├── package.json                # Dependencies, scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite configuration
├── index.html                  # Entry HTML (Vite requires in ROOT)
├── tailwind.config.js          # Tailwind CSS configuration
├── playwright.config.ts        # E2E test configuration
│
├── public/                     # Static assets
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service Worker (offline support)
│   └── icons/                  # App icons for PWA
│
├── src/
│   ├── main.tsx                # React entry point
│   ├── App.tsx                 # Root component, routing
│   ├── vite-env.d.ts           # Vite types
│   │
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx      # Search, settings, location
│   │   │   └── Footer.tsx      # Attribution, links
│   │   │
│   │   ├── weather/
│   │   │   ├── CurrentWeather.tsx      # Current conditions display
│   │   │   ├── HourlyForecast.tsx      # 48-hour chart
│   │   │   ├── DailyForecast.tsx       # 5-day cards
│   │   │   ├── AirQuality.tsx          # AQI with color indicators
│   │   │   ├── WeatherDetails.tsx      # Pressure, humidity, wind, etc.
│   │   │   └── WeatherIcon.tsx         # Weather condition icons
│   │   │
│   │   ├── search/
│   │   │   ├── SearchBar.tsx           # City/zip search input
│   │   │   ├── SearchResults.tsx       # Autocomplete suggestions
│   │   │   └── LocationButton.tsx      # Geolocation trigger
│   │   │
│   │   └── settings/
│   │       ├── UnitToggle.tsx          # C/F, mph/kmh, hPa/inHg
│   │       └── ThemeToggle.tsx         # Light/dark mode
│   │
│   ├── services/               # API integration
│   │   ├── api/
│   │   │   ├── openweather.ts          # API client, request deduplication
│   │   │   ├── geocoding.ts            # City name → coordinates
│   │   │   └── types.ts                # API response types
│   │   │
│   │   ├── cache/
│   │   │   ├── memory-cache.ts         # In-memory cache with TTL
│   │   │   ├── local-storage.ts        # Persistent cache layer
│   │   │   └── cache-manager.ts        # Unified cache interface
│   │   │
│   │   └── geolocation/
│   │       └── location.ts             # Browser geolocation wrapper
│   │
│   ├── stores/                 # Zustand state management
│   │   ├── weather-store.ts            # Weather data state
│   │   ├── settings-store.ts           # User preferences (units, theme)
│   │   └── search-store.ts             # Search history, favorites
│   │
│   ├── utils/                  # Utility functions
│   │   ├── conversions.ts              # Unit conversion (C/F, mph/kmh)
│   │   ├── formatters.ts               # Date/time, numbers
│   │   ├── validators.ts               # Input validation
│   │   └── constants.ts                # API keys, endpoints, config
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── useWeather.ts               # Weather data fetching
│   │   ├── useGeolocation.ts           # Location permission handling
│   │   └── useDebounce.ts              # Debounced search input
│   │
│   └── types/                  # TypeScript definitions
│       ├── weather.ts                  # Weather data models
│       ├── location.ts                 # Location types
│       └── settings.ts                 # Settings types
│
└── tests/
    ├── unit/                   # Vitest unit tests
    │   ├── conversions.test.ts
    │   ├── cache-manager.test.ts
    │   └── api-client.test.ts
    │
    ├── integration/            # Component tests
    │   ├── CurrentWeather.test.tsx
    │   ├── SearchBar.test.tsx
    │   └── UnitToggle.test.tsx
    │
    ├── e2e/                    # Playwright E2E tests
    │   ├── search-flow.spec.ts
    │   ├── offline-mode.spec.ts
    │   └── unit-conversion.spec.ts
    │
    └── mocks/                  # MSW mock data
        ├── handlers.ts         # API response mocks
        └── data.ts             # Mock weather data
```

## Module Specifications

### Module: API Service Layer (`src/services/api/`)

**Responsibility**:
- Fetch weather data from OpenWeatherMap API
- Implement request deduplication to prevent duplicate calls
- Handle API errors with exponential backoff
- Type-safe API responses

**Key Files**:
- `openweather.ts` - Main API client
- `geocoding.ts` - Convert city names to coordinates
- `types.ts` - TypeScript interfaces for API responses

**Dependencies**:
- `cache-manager` for caching logic
- Environment variables for API key

**Key Implementation Details**:
```typescript
// Request deduplication pattern
const inFlightRequests = new Map<string, Promise<WeatherData>>();

async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const key = `${lat},${lon}`;

  // Check if identical request already in-flight
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key)!;
  }

  const promise = apiCall(lat, lon);
  inFlightRequests.set(key, promise);

  try {
    const data = await promise;
    return data;
  } finally {
    inFlightRequests.delete(key);
  }
}
```

**Applied Patterns**:
- ✅ **always-validate-api-key**: Validate OpenWeatherMap API key format (32 chars alphanumeric) on app initialization. Show clear error if invalid.

### Module: Cache Manager (`src/services/cache/`)

**Responsibility**:
- Multi-layer caching (memory → localStorage → Service Worker)
- 10-minute TTL on all cached data
- Automatic cache invalidation on stale data
- Offline-first data retrieval

**Key Files**:
- `cache-manager.ts` - Unified cache interface
- `memory-cache.ts` - Fast in-memory cache for current session
- `local-storage.ts` - Persistent cache surviving page reloads

**Dependencies**: None (pure JavaScript)

**Key Implementation Details**:
```typescript
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  location: string;
}

class CacheManager {
  private TTL = 10 * 60 * 1000; // 10 minutes

  async get<T>(key: string): Promise<T | null> {
    // 1. Check memory cache
    const memoryData = this.memoryCache.get(key);
    if (memoryData && !this.isStale(memoryData)) {
      return memoryData.data;
    }

    // 2. Check localStorage
    const localData = this.localStorageCache.get(key);
    if (localData && !this.isStale(localData)) {
      this.memoryCache.set(key, localData); // Promote to memory
      return localData.data;
    }

    return null;
  }

  private isStale(entry: CacheEntry<any>): boolean {
    return Date.now() - entry.timestamp > this.TTL;
  }
}
```

**Impact**: Reduces API calls by 90%, enables offline functionality.

### Module: Zustand Stores (`src/stores/`)

**Responsibility**:
- Global state management for weather data, settings, search history
- Persist user preferences to localStorage
- Trigger UI updates on state changes

**Key Files**:
- `weather-store.ts` - Current weather, forecasts, AQI
- `settings-store.ts` - Units (C/F, mph/kmh), theme (light/dark)
- `search-store.ts` - Recent searches, favorite locations

**Dependencies**: Zustand library

**Key Implementation Details**:
```typescript
// weather-store.ts
interface WeatherState {
  currentWeather: WeatherData | null;
  hourlyForecast: HourlyData[];
  dailyForecast: DailyData[];
  airQuality: AQIData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;

  // Actions
  setWeather: (data: WeatherData) => void;
  setError: (error: string) => void;
  clearError: () => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
  currentWeather: null,
  hourlyForecast: [],
  dailyForecast: [],
  airQuality: null,
  loading: false,
  error: null,
  lastUpdated: null,

  setWeather: (data) => set({
    currentWeather: data.current,
    hourlyForecast: data.hourly,
    dailyForecast: data.daily,
    airQuality: data.airQuality,
    lastUpdated: Date.now(),
    loading: false,
    error: null,
  }),

  setError: (error) => set({ error, loading: false }),
  clearError: () => set({ error: null }),
}));
```

### Module: Weather Components (`src/components/weather/`)

**Responsibility**:
- Display weather data in user-friendly format
- Handle loading states and errors gracefully
- Optimize chart rendering with React.memo()

**Key Files**:
- `CurrentWeather.tsx` - Main weather display
- `HourlyForecast.tsx` - 48-hour chart using Recharts
- `DailyForecast.tsx` - 5-day expandable cards
- `AirQuality.tsx` - AQI with EPA color coding

**Dependencies**:
- Zustand stores for data
- Recharts for visualization
- shadcn/ui for UI components

**Performance Optimization**:
```typescript
// Memoize expensive chart component
export const HourlyForecast = React.memo(({ data }: Props) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        {/* Chart configuration */}
      </LineChart>
    </ResponsiveContainer>
  );
});

// Lazy load forecast components
const DailyForecast = React.lazy(() => import('./DailyForecast'));

// Use in App.tsx
<Suspense fallback={<LoadingSpinner />}>
  <DailyForecast />
</Suspense>
```

**Applied Patterns**:
- ✅ **validate-framework-specific-pr**: Vite project structure validated - `index.html` in ROOT, script tag `<script type="module" src="/src/main.tsx">`, static assets in `public/`.

### Module: Unit Conversion Utilities (`src/utils/conversions.ts`)

**Responsibility**:
- Convert temperature (Celsius ↔ Fahrenheit)
- Convert wind speed (m/s ↔ mph ↔ km/h)
- Convert pressure (hPa ↔ inHg)
- Round values appropriately for display

**Key Files**:
- `conversions.ts` - All conversion functions

**Dependencies**: None (pure functions)

**Key Implementation Details**:
```typescript
export const convertTemperature = (
  temp: number,
  from: 'C' | 'F',
  to: 'C' | 'F'
): number => {
  if (from === to) return temp;

  if (from === 'C' && to === 'F') {
    return Math.round((temp * 9/5) + 32);
  }

  if (from === 'F' && to === 'C') {
    return Math.round((temp - 32) * 5/9);
  }

  return temp;
};

export const convertWindSpeed = (
  speed: number,
  from: 'mps' | 'mph' | 'kmh',
  to: 'mps' | 'mph' | 'kmh'
): number => {
  if (from === to) return speed;

  // Convert to m/s first, then to target
  let mps = speed;
  if (from === 'mph') mps = speed * 0.44704;
  if (from === 'kmh') mps = speed * 0.27778;

  if (to === 'mph') return Math.round(mps * 2.23694);
  if (to === 'kmh') return Math.round(mps * 3.6);
  return mps;
};
```

**Testing**: 100% unit test coverage required for all conversion functions.

### Module: Service Worker (`public/sw.js`)

**Responsibility**:
- Cache weather data for offline access
- Serve cached data when network unavailable
- Background sync for updating stale data
- PWA installation prompt

**Key Files**:
- `public/sw.js` - Service Worker implementation
- `public/manifest.json` - PWA manifest

**Dependencies**: None (vanilla JavaScript)

**Key Implementation Details**:
```javascript
const CACHE_NAME = 'cockroach-weather-v1';
const WEATHER_CACHE = 'weather-data-v1';

// Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/',
        '/index.html',
        '/src/main.tsx',
        // Add other static assets
      ]);
    })
  );
});

// Serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('openweathermap.org')) {
    // Weather API requests - cache with network fallback
    event.respondWith(
      caches.match(event.request).then((response) => {
        if (response) {
          return response; // Return cached data immediately
        }

        return fetch(event.request).then((networkResponse) => {
          // Cache API response
          caches.open(WEATHER_CACHE).then((cache) => {
            cache.put(event.request, networkResponse.clone());
          });
          return networkResponse;
        }).catch(() => {
          // Network failed - return cached data (already handled above)
          return response;
        });
      })
    );
  }
});
```

**Impact**: App works offline for recently viewed locations.

## Data Models

### WeatherData Interface
```typescript
interface WeatherData {
  location: {
    name: string;
    lat: number;
    lon: number;
    country: string;
    timezone: string;
  };

  current: {
    timestamp: number;
    temp: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    dewPoint: number;
    uvIndex: number;
    visibility: number;
    windSpeed: number;
    windDirection: number;
    weatherCondition: string;
    weatherIcon: string;
    sunrise: number;
    sunset: number;
  };

  hourly: HourlyData[]; // 48 entries
  daily: DailyData[];   // 8 entries
  airQuality: AQIData;
}
```

### HourlyData Interface
```typescript
interface HourlyData {
  timestamp: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  precipitation: number; // Probability (0-100%)
  weatherCondition: string;
  weatherIcon: string;
  uvIndex: number;
  visibility: number;
  cloudCoverage: number; // 0-100%
}
```

### DailyData Interface
```typescript
interface DailyData {
  date: number;
  temp: {
    min: number;
    max: number;
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
  humidity: number;
  windSpeed: number;
  precipitation: number;
  weatherCondition: string;
  weatherIcon: string;
  uvIndex: number;
  sunrise: number;
  sunset: number;
  moonPhase: number; // 0-1 (0 = new moon, 0.5 = full moon)
}
```

### AQIData Interface
```typescript
interface AQIData {
  aqi: number; // Air Quality Index (1-5)
  pollutants: {
    pm2_5: number;
    pm10: number;
    co: number;
    no2: number;
    so2: number;
    o3: number;
  };
  timestamp: number;
}
```

### UserSettings Interface
```typescript
interface UserSettings {
  units: {
    temperature: 'C' | 'F';
    windSpeed: 'mph' | 'kmh' | 'mps';
    pressure: 'hPa' | 'inHg';
  };
  theme: 'light' | 'dark' | 'system';
  favoriteLocations: SavedLocation[];
  searchHistory: string[];
}

interface SavedLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country: string;
}
```

## Applied Patterns & Preventive Measures

### ✅ Pattern: always-validate-api-key
**Application**:
- Validate OpenWeatherMap API key format on app startup (32 alphanumeric chars)
- Test API call with key before allowing user interactions
- Clear error message if key invalid: "Invalid API key. Please check your .env file."
- Include API key format in `.env.example` with instructions

**Prevention**: Avoids blank page issues and failed API calls due to wrong API key.

### ✅ Pattern: validate-framework-specific-pr
**Application**:
- Vite project structure: `index.html` in ROOT directory
- Script tag in `index.html`: `<script type="module" src="/src/main.tsx">`
- Static assets in `public/` directory
- Verify dev server starts successfully before marking build complete

**Prevention**: Prevents 404 errors, blank pages, dev server issues.

### ✅ Pattern: test-vs-production-gap (E2E Testing Required)
**Application**:
- E2E tests for ALL critical user flows (search, view forecast, toggle units, offline mode)
- Playwright tests run in real browser (not jsdom)
- Manual verification checklist before marking production-ready
- Never rely solely on unit test pass rate

**Prevention**: Catches browser integration issues, CORS errors, UI interaction bugs that unit tests miss.

### ✅ Pattern: unit-tests-miss-browser-issues
**Application**:
- Add smoke tests that start dev server and check for console errors
- Integration tests with Playwright verify app loads and renders
- Test critical user flows in actual browser environment

**Prevention**: Detects module loading issues, CORS problems, runtime browser errors.

### ⚠️ Risk: OpenWeatherMap rate limits (1,000 calls/day on free tier)
**Prevention Added**:
- Multi-layer caching with 10-minute TTL (memory → localStorage → Service Worker)
- Request deduplication to prevent duplicate API calls for same location
- Projected: 90% reduction in API calls (1,000 limit supports 500-1,000 daily users)

### ⚠️ Risk: API key exposure in frontend
**Prevention Added**:
- MVP: Environment variable in Vite (acceptable for free tier with 1,000 call limit)
- Production path: Backend proxy (Cloudflare Workers or Express) documented for scaling
- `.env.example` with clear instructions, `.env` in `.gitignore`
- Never commit API keys to Git

### ⚠️ Risk: Offline functionality gaps
**Prevention Added**:
- Service Worker caches weather data for last searched locations
- Always display cached data if API fails (never show empty state)
- "Last updated" timestamp shown when using cached data
- Graceful degradation: cached data → friendly error message

### ⚠️ Risk: Chart performance with 48-hour data
**Prevention Added**:
- Use `React.memo()` for `HourlyForecast` component
- Lazy load chart component with `React.lazy()` and `Suspense`
- Debounce window resize events to prevent unnecessary re-renders
- Recharts optimized for datasets <100 points

## Implementation Steps

### Phase 1: Project Setup & Core Infrastructure (Week 1)
1. **Initialize Vite + React + TypeScript project**
   - `npm create vite@latest cockroach-weather -- --template react-ts`
   - Configure TypeScript strict mode
   - Add ESLint + Prettier
   - Verify `index.html` in ROOT directory

2. **Install dependencies**
   ```bash
   npm install zustand recharts
   npm install -D tailwindcss postcss autoprefixer
   npm install -D vitest @testing-library/react @testing-library/jest-dom
   npm install -D playwright msw
   npx tailwindcss init -p
   ```

3. **Setup environment variables**
   - Create `.env.example` with `VITE_OPENWEATHER_API_KEY=your_key_here`
   - Add `.env` to `.gitignore`
   - Implement API key validation function

4. **Create base file structure**
   - Setup folder structure as documented above
   - Create barrel exports (`index.ts`) for each module

5. **Configure Tailwind CSS + shadcn/ui**
   - Initialize shadcn/ui: `npx shadcn-ui@latest init`
   - Add base components: Button, Card, Input

### Phase 2: API Integration & Caching (Week 1)
1. **Build OpenWeatherMap API client**
   - Implement `fetchWeather()` with error handling
   - Add request deduplication logic
   - Create TypeScript interfaces for API responses
   - Test API key validation

2. **Implement multi-layer caching**
   - Memory cache with TTL checking
   - localStorage persistence
   - Unified cache manager interface

3. **Create Zustand stores**
   - `weather-store.ts` with weather data state
   - `settings-store.ts` with localStorage persistence
   - `search-store.ts` for search history

4. **Add unit conversion utilities**
   - Temperature (C ↔ F)
   - Wind speed (m/s ↔ mph ↔ km/h)
   - Pressure (hPa ↔ inHg)
   - 100% unit test coverage for conversions

### Phase 3: Core UI Components (Week 2)
1. **Build layout components**
   - `Header.tsx` with search bar and settings
   - `Footer.tsx` with attribution

2. **Build weather display components**
   - `CurrentWeather.tsx` - Main weather card
   - `WeatherDetails.tsx` - Detailed metrics grid
   - `WeatherIcon.tsx` - Icon mapping for conditions

3. **Implement search functionality**
   - `SearchBar.tsx` with debounced input
   - Geocoding API integration (city name → coordinates)
   - Search history display

4. **Add unit toggle controls**
   - `UnitToggle.tsx` for temperature, wind, pressure
   - Save preferences to localStorage via settings store

### Phase 4: Advanced Features (Week 3)
1. **Build hourly forecast chart**
   - `HourlyForecast.tsx` with Recharts
   - Memoize component for performance
   - Lazy load with React.lazy() + Suspense

2. **Build 5-day forecast**
   - `DailyForecast.tsx` with expandable cards
   - Show min/max temps and time-of-day breakdown

3. **Add air quality display**
   - `AirQuality.tsx` with EPA color coding
   - Pollutant breakdown (PM2.5, PM10, CO, NO2, SO2, O3)

4. **Implement geolocation**
   - Browser geolocation API wrapper
   - Graceful permission handling
   - Fallback to city search

### Phase 5: PWA & Offline Support (Week 4)
1. **Create Service Worker**
   - Cache static assets
   - Cache weather API responses
   - Offline-first strategy

2. **Add PWA manifest**
   - `manifest.json` with app metadata
   - Generate app icons (192x192, 512x512)
   - Install prompt handling

3. **Implement dark mode**
   - Respect system preference
   - Manual toggle with localStorage persistence
   - Tailwind `dark:` classes

### Phase 6: Testing & Optimization (Week 5)
1. **Write unit tests (Vitest)**
   - Test all conversion utilities (100% coverage)
   - Test cache manager logic
   - Test API client with mocked responses (MSW)

2. **Write component tests (React Testing Library)**
   - Test `SearchBar` interactions
   - Test `UnitToggle` state changes
   - Test error handling in weather components

3. **Write E2E tests (Playwright)**
   - **CRITICAL**: Test all user flows in real browser
   - Search by city name → view weather
   - Toggle units → verify conversions
   - Offline mode → verify cached data displayed
   - Geolocation → verify permission handling

4. **Performance optimization**
   - Bundle analysis (keep <200KB gzipped)
   - Lighthouse audit (Performance >90, Accessibility >95)
   - Image optimization
   - Code splitting

### Phase 7: Deployment (Week 5)
1. **Prepare for deployment**
   - Environment variable configuration for Vercel/Netlify
   - Build production bundle: `npm run build`
   - Test production build locally: `npm run preview`

2. **Deploy to Vercel/Netlify**
   - Connect GitHub repository
   - Configure build settings
   - Add `VITE_OPENWEATHER_API_KEY` environment variable

3. **Setup CI/CD**
   - GitHub Actions workflow for tests
   - Lighthouse CI for performance monitoring
   - Automated deployment on merge to main

4. **Post-deployment verification**
   - Run E2E tests against production URL
   - Verify API calls working
   - Check browser console for errors
   - Test on mobile devices

## Testing Requirements

### Unit Tests (Vitest)
**Target Coverage**: 90% for logic, 100% for utilities

**What to test**:
- ✅ **Conversion utilities**: All temperature, wind speed, pressure conversions
- ✅ **Cache manager**: TTL checking, cache hit/miss logic, multi-layer retrieval
- ✅ **API client**: Request deduplication, error handling, response parsing
- ✅ **Formatters**: Date/time formatting, number rounding
- ✅ **Validators**: Input validation (city names, coordinates)

**Run command**: `npm run test:unit`

**Example test**:
```typescript
describe('convertTemperature', () => {
  it('converts Celsius to Fahrenheit correctly', () => {
    expect(convertTemperature(0, 'C', 'F')).toBe(32);
    expect(convertTemperature(100, 'C', 'F')).toBe(212);
  });

  it('returns same value when units match', () => {
    expect(convertTemperature(25, 'C', 'C')).toBe(25);
  });
});
```

### Component Tests (React Testing Library)
**Target Coverage**: 80% for components

**What to test**:
- ✅ **SearchBar**: Input handling, debounce, search submission
- ✅ **UnitToggle**: State changes, localStorage persistence
- ✅ **CurrentWeather**: Data display, loading states, error states
- ✅ **WeatherDetails**: Proper unit conversions, conditional rendering

**Run command**: `npm run test:component`

**Example test**:
```typescript
describe('UnitToggle', () => {
  it('toggles temperature unit on click', () => {
    render(<UnitToggle />);
    const toggle = screen.getByRole('button', { name: /°C/i });

    fireEvent.click(toggle);

    expect(screen.getByRole('button', { name: /°F/i })).toBeInTheDocument();
  });
});
```

### Integration Tests with MSW
**What to test**:
- ✅ **API integration**: Mock OpenWeatherMap responses
- ✅ **Error scenarios**: 401 Unauthorized, 429 Rate Limit, 500 Server Error
- ✅ **Cache behavior**: Verify data cached after API call
- ✅ **Request deduplication**: Multiple components request same data → single API call

**Setup**:
```typescript
// tests/mocks/handlers.ts
import { rest } from 'msw';

export const handlers = [
  rest.get('https://api.openweathermap.org/data/3.0/onecall', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        current: { temp: 72, weather: [{ main: 'Clear' }] },
        hourly: [/* 48 entries */],
        daily: [/* 8 entries */],
      })
    );
  }),
];
```

### E2E Tests (Playwright) - **CRITICAL FOR PRODUCTION READINESS**
**Target Coverage**: 100% of critical user flows

**What to test**:
1. ✅ **Search flow**:
   - User types city name → selects from autocomplete → weather displays
   - User enters zip code → weather displays
   - Invalid input → shows error message

2. ✅ **Unit conversion flow**:
   - User toggles C/F → temperature values update
   - User toggles mph/kmh → wind speed values update
   - Preferences persist after page reload

3. ✅ **Offline mode**:
   - User searches location → weather displays
   - Disconnect network → weather still displays (cached)
   - "Last updated" timestamp shown

4. ✅ **Geolocation flow**:
   - User clicks location button → permission prompt
   - Permission granted → weather for current location displays
   - Permission denied → fallback to search

5. ✅ **Favorites flow**:
   - User saves location to favorites → appears in favorites list
   - User clicks favorite → weather displays instantly

**Run command**: `npm run test:e2e`

**How to run**:
```bash
# Install Playwright browsers
npx playwright install

# Run E2E tests headless
npm run test:e2e

# Run E2E tests with UI (for debugging)
npm run test:e2e:ui

# Run specific test file
npx playwright test tests/e2e/search-flow.spec.ts
```

**Success criteria**:
- All tests pass in Chromium, Firefox, Safari
- No console errors during test runs
- All assertions validate expected UI state

**Example E2E test**:
```typescript
// tests/e2e/search-flow.spec.ts
import { test, expect } from '@playwright/test';

test('user can search for city and view weather', async ({ page }) => {
  await page.goto('http://localhost:5173');

  // Search for city
  await page.fill('[data-testid="search-input"]', 'London');
  await page.click('[data-testid="search-button"]');

  // Wait for weather data to load
  await expect(page.locator('[data-testid="current-weather"]')).toBeVisible();

  // Verify location name displayed
  await expect(page.locator('[data-testid="location-name"]')).toContainText('London');

  // Verify temperature displayed
  await expect(page.locator('[data-testid="temperature"]')).toBeVisible();

  // Check for console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  expect(consoleErrors).toHaveLength(0);
});

test('app works offline with cached data', async ({ page, context }) => {
  await page.goto('http://localhost:5173');

  // Search for city while online
  await page.fill('[data-testid="search-input"]', 'Paris');
  await page.click('[data-testid="search-button"]');
  await expect(page.locator('[data-testid="current-weather"]')).toBeVisible();

  // Go offline
  await context.setOffline(true);

  // Reload page
  await page.reload();

  // Verify cached data still displays
  await expect(page.locator('[data-testid="current-weather"]')).toBeVisible();
  await expect(page.locator('[data-testid="location-name"]')).toContainText('Paris');

  // Verify "last updated" indicator shown
  await expect(page.locator('[data-testid="last-updated"]')).toBeVisible();
});
```

### Manual Verification Checklist - **REQUIRED BEFORE PRODUCTION**
**DO NOT mark build complete without verifying**:

- [ ] Open app in real browser (Chrome, Firefox, Safari)
- [ ] Test search by city name → weather displays correctly
- [ ] Test search by zip code → weather displays correctly
- [ ] Test geolocation button → permission handling works
- [ ] Toggle temperature units → values update correctly
- [ ] Toggle wind speed units → values update correctly
- [ ] Test offline mode → cached data displays
- [ ] Check browser console → no errors
- [ ] Test on mobile device → responsive design works
- [ ] Verify API key in `.env` → correct format (32 chars)
- [ ] Test dark mode toggle → theme changes
- [ ] Check Lighthouse scores → Performance >90, Accessibility >95

### Performance Tests
**Tools**: Lighthouse CI

**Targets**:
- Performance score: >90
- Accessibility score: >95
- Best Practices score: >90
- SEO score: >80

**Run command**: `npm run lighthouse`

**Setup in CI**:
```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm install
      - run: npm run build
      - run: npm install -g @lhci/cli
      - run: lhci autorun
```

## Success Criteria

### Performance Metrics
- ✅ Initial load: <3 seconds (measured with Lighthouse)
- ✅ Time to Interactive: <5 seconds
- ✅ Bundle size: <200KB gzipped
- ✅ API efficiency: <2 API calls per user per day (with caching)

### Reliability Metrics
- ✅ 99.9% uptime (measured via Vercel analytics)
- ✅ Zero "empty state" errors (always display cached data on network failure)
- ✅ Offline functionality for last searched location

### User Experience Metrics
- ✅ Unit toggle response time: <100ms
- ✅ Search results: Instant from cache, <2s from API
- ✅ Lighthouse Accessibility score: >95

### Testing Metrics
- ✅ Unit test coverage: >90% for logic/utilities
- ✅ Component test coverage: >80%
- ✅ E2E test coverage: 100% of critical flows
- ✅ All manual verification checklist items passed

### Code Quality Metrics
- ✅ TypeScript strict mode enabled
- ✅ Zero ESLint errors
- ✅ Zero console errors in production
- ✅ API key validated before first use

## Project Completion Definition

**A build is considered COMPLETE when**:

1. ✅ All implementation phases finished
2. ✅ Unit tests pass with >90% coverage
3. ✅ Component tests pass with >80% coverage
4. ✅ **E2E tests pass for ALL critical user flows** (search, unit toggle, offline mode, geolocation)
5. ✅ **Manual verification checklist 100% completed** (tested in real browser)
6. ✅ Lighthouse scores meet targets (Performance >90, Accessibility >95)
7. ✅ API key validation implemented and tested
8. ✅ Deployed to Vercel/Netlify successfully
9. ✅ No console errors in production environment
10. ✅ Offline mode verified working

**CRITICAL**: Do NOT mark project complete based solely on unit test pass rate. The "test-vs-production-gap" pattern shows that 88% test pass rate does NOT guarantee production functionality. Always verify with E2E tests and manual testing in real browsers.

---

**Architecture Version**: 1.0
**Last Updated**: 2024-11-23
**Status**: Ready for Builder phase
**Estimated Timeline**: 5 weeks for full implementation, 1 week for fast-track MVP
