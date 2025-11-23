// Service Worker for Cockroach Weather
// Provides offline support and caching for resilient operation

const CACHE_NAME = 'cockroach-weather-v1';
const WEATHER_CACHE = 'weather-data-v1';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes in milliseconds

// Static assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
  '/src/App.tsx',
  '/manifest.json'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME && name !== WEATHER_CACHE)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache first, then network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle OpenWeatherMap API requests
  if (url.hostname === 'api.openweathermap.org') {
    event.respondWith(handleWeatherRequest(request));
    return;
  }

  // Handle static assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request).then((response) => {
        // Don't cache non-successful responses
        if (!response || response.status !== 200 || response.type === 'error') {
          return response;
        }

        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });

        return response;
      });
    })
  );
});

// Handle weather API requests with cache-first strategy
async function handleWeatherRequest(request) {
  const cache = await caches.open(WEATHER_CACHE);

  try {
    // Try network first
    const networkResponse = await fetch(request);

    if (networkResponse && networkResponse.status === 200) {
      // Cache successful response with timestamp
      const responseToCache = networkResponse.clone();
      const cachedData = {
        response: await responseToCache.text(),
        timestamp: Date.now(),
        headers: Object.fromEntries(networkResponse.headers.entries())
      };

      // Store as Response object with metadata
      const blob = new Blob([JSON.stringify(cachedData)], {
        type: 'application/json'
      });
      const cacheResponse = new Response(blob);
      await cache.put(request, cacheResponse);

      return networkResponse;
    }
  } catch (error) {
    console.log('Network request failed, checking cache:', error);
  }

  // Network failed, try cache
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    const cachedData = await cachedResponse.json();
    const age = Date.now() - cachedData.timestamp;

    // Return cached data even if stale (resilience!)
    // Client-side code will show "last updated" timestamp
    const headers = new Headers(cachedData.headers);
    headers.set('X-Cache-Age', age.toString());
    headers.set('X-Cached-At', new Date(cachedData.timestamp).toISOString());

    return new Response(cachedData.response, {
      status: 200,
      statusText: 'OK (Cached)',
      headers
    });
  }

  // No cache available
  return new Response(
    JSON.stringify({
      error: 'No cached data available and network is offline'
    }),
    {
      status: 503,
      statusText: 'Service Unavailable',
      headers: { 'Content-Type': 'application/json' }
    }
  );
}

// Background sync for updating stale data
self.addEventListener('sync', (event) => {
  if (event.tag === 'update-weather') {
    event.waitUntil(updateStaleWeatherData());
  }
});

async function updateStaleWeatherData() {
  const cache = await caches.open(WEATHER_CACHE);
  const requests = await cache.keys();

  const updatePromises = requests.map(async (request) => {
    const cachedResponse = await cache.match(request);
    if (!cachedResponse) return;

    try {
      const cachedData = await cachedResponse.json();
      const age = Date.now() - cachedData.timestamp;

      // Update if older than TTL
      if (age > CACHE_TTL) {
        const freshResponse = await fetch(request);
        if (freshResponse && freshResponse.status === 200) {
          const responseToCache = freshResponse.clone();
          const newCachedData = {
            response: await responseToCache.text(),
            timestamp: Date.now(),
            headers: Object.fromEntries(freshResponse.headers.entries())
          };

          const blob = new Blob([JSON.stringify(newCachedData)], {
            type: 'application/json'
          });
          await cache.put(request, new Response(blob));
        }
      }
    } catch (error) {
      console.log('Failed to update cached data:', error);
    }
  });

  await Promise.allSettled(updatePromises);
}

// Message handler for manual cache updates
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.delete(WEATHER_CACHE).then(() => {
        event.ports[0].postMessage({ success: true });
      })
    );
  }
});
