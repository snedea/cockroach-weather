/**
 * Screenshot Capture Script for Cockroach Weather
 * Captures hero and feature screenshots for documentation
 */

import { chromium } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BASE_URL = process.env.BASE_URL || 'http://localhost:5173';
const SCREENSHOTS_DIR = join(__dirname, 'docs/screenshots');

// Ensure screenshots directory exists
mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const manifest = {
  generated: new Date().toISOString(),
  baseURL: BASE_URL,
  projectType: 'web-app',
  screenshots: [],
  total: 0,
  failed: 0
};

function addScreenshot(filename, type, description) {
  manifest.screenshots.push({
    filename,
    path: `docs/screenshots/${filename}`,
    type,
    description
  });
  manifest.total++;
}

async function captureScreenshots() {
  console.log('🎬 Starting screenshot capture...');
  console.log(`📍 Base URL: ${BASE_URL}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2 // Retina display
  });
  const page = await context.newPage();

  try {
    // Navigate to the application
    console.log('🌐 Navigating to application...');
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Wait for main content to load
    await page.waitForSelector('main', { timeout: 10000 });
    await page.waitForTimeout(2000); // Additional wait for any animations

    // 1. Hero Screenshot - Full page view
    console.log('📸 Capturing hero screenshot...');
    await page.screenshot({
      path: join(SCREENSHOTS_DIR, 'hero.png'),
      fullPage: true
    });
    addScreenshot('hero.png', 'hero', 'Main application view with weather dashboard');

    // 2. Header and Search Bar
    console.log('📸 Capturing header and search...');
    const header = await page.locator('header').first();
    if (await header.count() > 0) {
      await header.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-01-header.png')
      });
      addScreenshot('feature-01-header.png', 'feature', 'Application header with branding and controls');
    }

    // 3. Search Bar Feature
    console.log('📸 Capturing search bar...');
    const searchBar = await page.locator('[data-testid="search-bar"], .search, input[type="search"], input[placeholder*="Search"]').first();
    if (await searchBar.count() > 0) {
      // Take a wider screenshot that includes context
      const searchContainer = searchBar.locator('..').first();
      await searchContainer.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-02-search.png')
      });
      addScreenshot('feature-02-search.png', 'feature', 'Location search functionality');
    }

    // 4. Current Weather Display
    console.log('📸 Capturing current weather...');
    const currentWeather = await page.locator('[class*="current"], [class*="weather"]').first();
    if (await currentWeather.count() > 0) {
      await currentWeather.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-03-current-weather.png')
      });
      addScreenshot('feature-03-current-weather.png', 'feature', 'Current weather conditions display');
    }

    // 5. Hourly Forecast
    console.log('📸 Capturing hourly forecast...');
    const hourlyForecast = await page.locator('[class*="hourly"], [class*="forecast"]').first();
    if (await hourlyForecast.count() > 0) {
      await hourlyForecast.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-04-hourly-forecast.png')
      });
      addScreenshot('feature-04-hourly-forecast.png', 'feature', 'Hourly weather forecast');
    }

    // 6. Daily Forecast
    console.log('📸 Capturing daily forecast...');
    const dailyForecast = await page.locator('[class*="daily"]').first();
    if (await dailyForecast.count() > 0) {
      await dailyForecast.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-05-daily-forecast.png')
      });
      addScreenshot('feature-05-daily-forecast.png', 'feature', '7-day weather forecast');
    }

    // 7. Air Quality (if available)
    console.log('📸 Capturing air quality...');
    const airQuality = await page.locator('[class*="air"], [class*="quality"]').first();
    if (await airQuality.count() > 0) {
      await airQuality.screenshot({
        path: join(SCREENSHOTS_DIR, 'feature-06-air-quality.png')
      });
      addScreenshot('feature-06-air-quality.png', 'feature', 'Air quality information');
    }

    // 8. Mobile View - Hero
    console.log('📱 Capturing mobile view...');
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(500);
    await page.screenshot({
      path: join(SCREENSHOTS_DIR, 'mobile-hero.png'),
      fullPage: true
    });
    addScreenshot('mobile-hero.png', 'mobile', 'Mobile responsive view');

    // 9. Tablet View - Hero
    console.log('📱 Capturing tablet view...');
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    await page.screenshot({
      path: join(SCREENSHOTS_DIR, 'tablet-hero.png'),
      fullPage: true
    });
    addScreenshot('tablet-hero.png', 'tablet', 'Tablet responsive view');

    console.log('✅ Screenshot capture complete!');

  } catch (error) {
    console.error('❌ Error during screenshot capture:', error.message);
    manifest.failed++;
    throw error;
  } finally {
    await browser.close();
  }

  // Save manifest
  const manifestPath = join(SCREENSHOTS_DIR, 'manifest.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`📄 Manifest saved to ${manifestPath}`);
  console.log(`📊 Total screenshots: ${manifest.total}`);
  console.log(`❌ Failed: ${manifest.failed}`);

  return manifest;
}

// Run the capture
captureScreenshots()
  .then((manifest) => {
    console.log('\n✨ Screenshot capture completed successfully!');
    console.log(`\n📸 Screenshots saved to: ${SCREENSHOTS_DIR}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Screenshot capture failed:', error);
    process.exit(1);
  });
