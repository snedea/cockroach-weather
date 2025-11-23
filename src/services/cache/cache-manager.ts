/**
 * Unified cache interface with multi-layer caching
 * Layer 1: Memory cache (fastest, volatile)
 * Layer 2: LocalStorage (persistent)
 * Layer 3: Service Worker (offline support)
 */

import { memoryCache } from './memory-cache';
import { localStorageCache } from './local-storage';

export interface CacheMetadata {
  age: number;
  source: 'memory' | 'localStorage' | 'serviceWorker' | 'network';
  timestamp: number;
}

class CacheManager {
  private defaultTTL: number;

  constructor(defaultTTL: number = 10 * 60 * 1000) {
    // 10 minutes
    this.defaultTTL = defaultTTL;
  }

  /**
   * Get item from cache (checks all layers)
   */
  async get<T>(key: string): Promise<{ data: T; metadata: CacheMetadata } | null> {
    // Layer 1: Memory cache (fastest)
    let data = memoryCache.get<T>(key);
    if (data !== null) {
      const age = memoryCache.getAge(key) ?? 0;
      return {
        data,
        metadata: {
          age,
          source: 'memory',
          timestamp: Date.now() - age
        }
      };
    }

    // Layer 2: LocalStorage
    data = localStorageCache.get<T>(key);
    if (data !== null) {
      // Promote to memory cache
      memoryCache.set(key, data);

      const age = localStorageCache.getAge(key) ?? 0;
      return {
        data,
        metadata: {
          age,
          source: 'localStorage',
          timestamp: Date.now() - age
        }
      };
    }

    // No cached data found
    return null;
  }

  /**
   * Set item in all cache layers
   */
  async set<T>(key: string, data: T, ttl?: number): Promise<void> {
    const cacheTTL = ttl ?? this.defaultTTL;

    // Set in both layers
    memoryCache.set(key, data, cacheTTL);
    localStorageCache.set(key, data, cacheTTL);
  }

  /**
   * Delete item from all cache layers
   */
  async delete(key: string): Promise<void> {
    memoryCache.delete(key);
    localStorageCache.delete(key);
  }

  /**
   * Clear all caches
   */
  async clear(): Promise<void> {
    memoryCache.clear();
    localStorageCache.clear();

    // Clear service worker cache if available
    if ('serviceWorker' in navigator && 'caches' in window) {
      try {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames
            .filter((name) => name.includes('weather'))
            .map((name) => caches.delete(name))
        );
      } catch (error) {
        console.error('Failed to clear service worker cache:', error);
      }
    }
  }

  /**
   * Check if key exists in any cache layer
   */
  async has(key: string): Promise<boolean> {
    const cached = await this.get(key);
    return cached !== null;
  }

  /**
   * Get cache metadata without retrieving data
   */
  async getMetadata(key: string): Promise<CacheMetadata | null> {
    const memoryAge = memoryCache.getAge(key);
    if (memoryAge !== null) {
      return {
        age: memoryAge,
        source: 'memory',
        timestamp: Date.now() - memoryAge
      };
    }

    const localStorageAge = localStorageCache.getAge(key);
    if (localStorageAge !== null) {
      return {
        age: localStorageAge,
        source: 'localStorage',
        timestamp: Date.now() - localStorageAge
      };
    }

    return null;
  }

  /**
   * Clean up expired entries from all layers
   */
  cleanup(): void {
    memoryCache.cleanup();
    localStorageCache.cleanup();
  }

  /**
   * Get all cache keys across layers
   */
  getAllKeys(): string[] {
    const memoryKeys = new Set(memoryCache.keys());
    const localStorageKeys = new Set(localStorageCache.keys());

    return Array.from(new Set([...memoryKeys, ...localStorageKeys]));
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      memory: {
        size: memoryCache.size(),
        keys: memoryCache.keys()
      },
      localStorage: {
        size: localStorageCache.getSize(),
        keys: localStorageCache.keys()
      }
    };
  }

  /**
   * Invalidate cache if older than threshold
   */
  async invalidateIfStale(key: string, maxAge: number): Promise<boolean> {
    const metadata = await this.getMetadata(key);

    if (metadata && metadata.age > maxAge) {
      await this.delete(key);
      return true;
    }

    return false;
  }
}

// Export singleton instance
export const cacheManager = new CacheManager();
