# OpenWeatherMap API Response Examples

Complete examples of API responses for reference during implementation.

---

## One Call API 3.0 - Complete Response

### Request
```
GET https://api.openweathermap.org/data/3.0/onecall?lat=51.5074&lon=-0.1278&appid=YOUR_KEY&units=metric
```

### Response (Success - 200 OK)
```json
{
  "lat": 51.5074,
  "lon": -0.1278,
  "timezone": "Europe/London",
  "timezone_offset": 0,
  "current": {
    "dt": 1700736000,
    "sunrise": 1700711400,
    "sunset": 1700742600,
    "temp": 15.5,
    "feels_like": 14.2,
    "pressure": 1013,
    "humidity": 72,
    "dew_point": 10.5,
    "uvi": 1.5,
    "clouds": 40,
    "visibility": 10000,
    "wind_speed": 5.2,
    "wind_deg": 230,
    "wind_gust": 8.1,
    "weather": [
      {
        "id": 803,
        "main": "Clouds",
        "description": "broken clouds",
        "icon": "04d"
      }
    ],
    "rain": {
      "1h": 0.5
    }
  },
  "minutely": [
    {
      "dt": 1700736060,
      "precipitation": 0.2
    },
    {
      "dt": 1700736120,
      "precipitation": 0.15
    }
  ],
  "hourly": [
    {
      "dt": 1700736000,
      "temp": 15.5,
      "feels_like": 14.2,
      "pressure": 1013,
      "humidity": 72,
      "dew_point": 10.5,
      "uvi": 1.5,
      "clouds": 40,
      "visibility": 10000,
      "wind_speed": 5.2,
      "wind_deg": 230,
      "wind_gust": 8.1,
      "weather": [
        {
          "id": 803,
          "main": "Clouds",
          "description": "broken clouds",
          "icon": "04d"
        }
      ],
      "pop": 0.1,
      "rain": {
        "1h": 0.5
      }
    },
    {
      "dt": 1700739600,
      "temp": 14.2,
      "feels_like": 13.1,
      "pressure": 1012,
      "humidity": 75,
      "dew_point": 10.2,
      "uvi": 0.8,
      "clouds": 60,
      "visibility": 9500,
      "wind_speed": 6.1,
      "wind_deg": 240,
      "wind_gust": 9.2,
      "weather": [
        {
          "id": 500,
          "main": "Rain",
          "description": "light rain",
          "icon": "10d"
        }
      ],
      "pop": 0.4,
      "rain": {
        "1h": 1.2
      }
    }
  ],
  "daily": [
    {
      "dt": 1700736000,
      "sunrise": 1700711400,
      "sunset": 1700742600,
      "moonrise": 1700708700,
      "moonset": 1700745300,
      "moon_phase": 0.25,
      "summary": "Partly cloudy",
      "temp": {
        "day": 15.5,
        "min": 10.2,
        "max": 18.3,
        "night": 12.1,
        "eve": 14.2,
        "morn": 11.5
      },
      "feels_like": {
        "day": 14.2,
        "night": 10.8,
        "eve": 13.1,
        "morn": 10.2
      },
      "pressure": 1013,
      "humidity": 72,
      "dew_point": 10.5,
      "uvi": 1.5,
      "clouds": 40,
      "visibility": 10000,
      "wind_speed": 5.2,
      "wind_deg": 230,
      "wind_gust": 8.1,
      "weather": [
        {
          "id": 803,
          "main": "Clouds",
          "description": "broken clouds",
          "icon": "04d"
        }
      ],
      "pop": 0.3,
      "rain": 2.5,
      "uvi": 1.5
    },
    {
      "dt": 1700822400,
      "sunrise": 1700797800,
      "sunset": 1700828900,
      "moonrise": 1700795100,
      "moonset": 1700831700,
      "moon_phase": 0.3,
      "summary": "Rainy",
      "temp": {
        "day": 12.3,
        "min": 8.5,
        "max": 15.2,
        "night": 9.1,
        "eve": 11.5,
        "morn": 8.8
      },
      "feels_like": {
        "day": 11.0,
        "night": 7.8,
        "eve": 10.2,
        "morn": 7.5
      },
      "pressure": 1010,
      "humidity": 82,
      "dew_point": 9.2,
      "uvi": 0.8,
      "clouds": 85,
      "visibility": 8000,
      "wind_speed": 8.2,
      "wind_deg": 250,
      "wind_gust": 12.5,
      "weather": [
        {
          "id": 502,
          "main": "Rain",
          "description": "heavy rain",
          "icon": "10d"
        }
      ],
      "pop": 0.85,
      "rain": 8.2,
      "uvi": 0.8
    }
  ],
  "alerts": [
    {
      "sender_name": "National Weather Service",
      "event": "Wind Advisory",
      "start": 1700736000,
      "end": 1700779200,
      "description": "Wind Advisory issued for the area"
    }
  ]
}
```

### Notes on Response
- **minutely** - Precipitation data for next hour (1-minute intervals)
- **rain.1h** - Rainfall in mm for the last hour
- **pop** - Probability of precipitation (0-1)
- **uvi** - UV Index
- **summary** - Text description of daily weather
- **Optional fields** - Some fields only appear when relevant (e.g., rain only if raining)
- **Alerts** - Only present if government weather alerts exist

---

## Geocoding API - Forward Lookup Response

### Request
```
GET https://api.openweathermap.org/geo/1.0/direct?q=London&limit=5&appid=YOUR_KEY
```

### Response (Success - 200 OK)
```json
[
  {
    "name": "London",
    "lat": 51.5085,
    "lon": -0.1257,
    "country": "GB",
    "state": "England"
  },
  {
    "name": "London",
    "lat": 42.9856,
    "lon": -81.2453,
    "country": "CA",
    "state": "Ontario"
  },
  {
    "name": "London",
    "lat": 42.6352,
    "lon": -71.3019,
    "country": "US",
    "state": "Massachusetts"
  },
  {
    "name": "London",
    "lat": 37.1289,
    "lon": -84.0733,
    "country": "US",
    "state": "Kentucky"
  },
  {
    "name": "London",
    "lat": 59.8261,
    "lon": -132.6708,
    "country": "CA",
    "state": "British Columbia"
  }
]
```

### Response (Not Found - 200 OK with empty array)
```json
[]
```

---

## Geocoding API - Reverse Lookup Response

### Request
```
GET https://api.openweathermap.org/geo/1.0/reverse?lat=51.5074&lon=-0.1278&limit=1&appid=YOUR_KEY
```

### Response (Success - 200 OK)
```json
[
  {
    "name": "London",
    "lat": 51.5074,
    "lon": -0.1278,
    "country": "GB",
    "state": "England"
  }
]
```

---

## Air Pollution API - Current Response

### Request
```
GET https://api.openweathermap.org/data/2.5/air_pollution?lat=51.5074&lon=-0.1278&appid=YOUR_KEY
```

### Response (Success - 200 OK)
```json
{
  "coord": {
    "lon": -0.1278,
    "lat": 51.5074
  },
  "list": [
    {
      "main": {
        "aqi": 2
      },
      "components": {
        "co": 287.63,
        "no": 12.5,
        "no2": 45.3,
        "o3": 65.2,
        "so2": 15.8,
        "pm2_5": 18.5,
        "pm10": 32.1,
        "nh3": 8.2
      },
      "dt": 1700736000
    }
  ]
}
```

### AQI Scale Reference
| AQI Value | Category | PM2.5 (μg/m³) | Health Effect |
|-----------|----------|---------------|---------------|
| 1 | Good | 0-12 | No health impact |
| 2 | Fair | 12.1-35.4 | Acceptable air quality |
| 3 | Moderate | 35.5-55.4 | Sensitive groups affected |
| 4 | Poor | 55.5-150.4 | Unhealthy for most |
| 5 | Very Poor | 150.5+ | Health warning condition |

---

## Air Pollution API - Forecast Response

### Request
```
GET https://api.openweathermap.org/data/2.5/air_pollution/forecast?lat=51.5074&lon=-0.1278&appid=YOUR_KEY
```

### Response (Success - 200 OK)
```json
{
  "coord": {
    "lon": -0.1278,
    "lat": 51.5074
  },
  "list": [
    {
      "main": {
        "aqi": 2
      },
      "components": {
        "co": 287.63,
        "no": 12.5,
        "no2": 45.3,
        "o3": 65.2,
        "so2": 15.8,
        "pm2_5": 18.5,
        "pm10": 32.1,
        "nh3": 8.2
      },
      "dt": 1700736000
    },
    {
      "main": {
        "aqi": 3
      },
      "components": {
        "co": 301.45,
        "no": 15.2,
        "no2": 52.1,
        "o3": 58.3,
        "so2": 18.2,
        "pm2_5": 24.2,
        "pm10": 42.5,
        "nh3": 9.5
      },
      "dt": 1700739600
    }
  ]
}
```

### Notes
- 4-day forecast with hourly granularity
- 96 entries total (24 hours × 4 days)

---

## Error Responses

### Invalid API Key (401 Unauthorized)
```json
{
  "cod": "401",
  "message": "Invalid API key. Please see http://openweathermap.org/faq#error401 for more info."
}
```

### City Not Found (404 Not Found)
```json
[
  // Empty array from geocoding endpoint
]
```

### Rate Limited (429 Too Many Requests)
```
HTTP/1.1 429 Too Many Requests
Retry-After: 60

{
  "cod": "429",
  "message": "You have exhausted your API calls quota."
}
```

### Server Error (500 Internal Server Error)
```json
{
  "cod": "500",
  "message": "Internal server error"
}
```

---

## Key Data Types Reference

### Temperature Response (Metric Units)
```json
{
  "temp": 15.5,           // Temperature in Celsius
  "feels_like": 14.2,     // Perceived temperature
  "humidity": 72,         // % humidity (0-100)
  "pressure": 1013,       // hPa (millibars)
  "dew_point": 10.5       // Dew point in Celsius
}
```

**Conversion:** °F = (°C × 9/5) + 32

### Wind Response
```json
{
  "wind_speed": 5.2,      // m/s (convert to km/h: ×3.6, mph: ÷2.237)
  "wind_deg": 230,        // Degrees (0-360, where 0=N, 90=E, 180=S, 270=W)
  "wind_gust": 8.1        // m/s (optional, only if gusts occur)
}
```

### Weather Array
```json
{
  "weather": [
    {
      "id": 803,                    // Weather condition ID (see codes below)
      "main": "Clouds",             // Main condition
      "description": "broken clouds", // Detailed description
      "icon": "04d"                 // Icon code (use for weather icons)
    }
  ]
}
```

### Weather Condition IDs
```
Thunderstorm:
  200 Thunderstorm with light rain
  201 Thunderstorm with rain
  202 Thunderstorm with heavy rain
  210 Light thunderstorm
  211 Thunderstorm
  212 Heavy thunderstorm
  221 Ragged thunderstorm
  230 Thunderstorm with light drizzle
  231 Thunderstorm with drizzle
  232 Thunderstorm with heavy drizzle

Drizzle:
  300 Light drizzle
  301 Drizzle
  302 Heavy drizzle
  310 Light rain and drizzle
  311 Rain and drizzle
  312 Heavy rain and drizzle
  313 Shower rain and drizzle
  314 Heavy shower rain and drizzle
  321 Shower drizzle

Rain:
  500 Light rain
  501 Moderate rain
  502 Heavy rain
  503 Very heavy rain
  504 Extreme rain
  511 Freezing rain
  520 Light shower rain
  521 Shower rain
  522 Heavy shower rain
  531 Ragged shower rain

Snow:
  600 Light snow
  601 Snow
  602 Heavy snow
  610 Rain and snow
  611 Sleet
  612 Light shower sleet
  613 Shower sleet
  615 Light rain and snow
  616 Rain and snow
  620 Light shower snow
  621 Shower snow
  622 Heavy shower snow

Mist:
  701 Mist
  711 Smoke
  721 Haze
  731 Sand/dust whirls
  741 Fog
  751 Sand
  761 Dust
  762 Volcanic ash
  771 Squalls
  781 Tornado

Clear:
  800 Clear sky

Clouds:
  801 Few clouds (11-25%)
  802 Scattered clouds (25-50%)
  803 Broken clouds (51-84%)
  804 Overcast clouds (85-100%)
```

### Precipitation
```json
{
  "rain": {
    "1h": 0.5              // Rainfall in mm for last 1 hour
  },
  "snow": {
    "1h": 0.2              // Snowfall in mm for last 1 hour
  },
  "pop": 0.3               // Probability of precipitation (0-1, multiply by 100 for %)
}
```

---

## Transforming Responses for Frontend

### Standardized Current Weather Object
```javascript
const normalizeCurrentWeather = (data) => ({
  location: {
    name: data.name,
    lat: data.lat,
    lon: data.lon,
    timezone: data.timezone,
    timezoneOffset: data.timezone_offset
  },
  current: {
    timestamp: data.current.dt * 1000, // Convert to milliseconds
    temp: data.current.temp,
    feelsLike: data.current.feels_like,
    condition: data.current.weather[0].main,
    description: data.current.weather[0].description,
    icon: data.current.weather[0].icon,
    humidity: data.current.humidity,
    pressure: data.current.pressure,
    windSpeed: data.current.wind_speed,
    windDeg: data.current.wind_deg,
    windGust: data.current.wind_gust,
    visibility: data.current.visibility,
    uvi: data.current.uvi,
    clouds: data.current.clouds,
    rain: data.current.rain?.['1h'] || 0
  },
  hourly: data.hourly.map(h => ({
    timestamp: h.dt * 1000,
    temp: h.temp,
    condition: h.weather[0].main,
    icon: h.weather[0].icon,
    precipitation: h.pop,
    windSpeed: h.wind_speed
  })),
  daily: data.daily.map(d => ({
    timestamp: d.dt * 1000,
    tempMin: d.temp.min,
    tempMax: d.temp.max,
    condition: d.weather[0].main,
    icon: d.weather[0].icon,
    precipitation: d.pop,
    humidity: d.humidity
  }))
})
```

### Standardized AQI Object
```javascript
const normalizeAQI = (data) => ({
  location: {
    lat: data.coord.lat,
    lon: data.coord.lon
  },
  aqi: data.list[0].main.aqi, // 1-5 scale
  components: {
    co: data.list[0].components.co,      // μg/m³
    no2: data.list[0].components.no2,    // μg/m³
    o3: data.list[0].components.o3,      // μg/m³
    pm25: data.list[0].components.pm2_5, // μg/m³
    pm10: data.list[0].components.pm10   // μg/m³
  }
})
```

---

## Response Size & Performance

### Typical Response Sizes
```
One Call API 3.0:
  Without minutely: ~8-12 KB
  With all data: ~15-20 KB
  Compressed (gzip): ~2-4 KB

Geocoding Forward:
  5 results: ~1-2 KB

Air Pollution:
  Current: ~0.8-1 KB
  Forecast (4 days): ~5-7 KB

Total typical request: ~3-5 KB gzipped
```

### Response Time Benchmarks
```
Typical API latency: 200-500ms
Cache hit: <10ms
Network timeout: 10,000ms (recommended)
```

---

**Last Updated:** November 23, 2025
**Status:** COMPLETE - Ready for Implementation Reference
