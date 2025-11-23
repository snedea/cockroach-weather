/**
 * LocalStorage cache with TTL support
 * Second layer of multi-tier caching strategy (persistent)
 */

interface StorageEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

class LocalStorageCache {
  private prefix: string;
  private defaultTTL: number;

  constructor(prefix: string = 'cockroach_weather_', defaultTTL: number = 10 * 60 * 1000) {
    this.prefix = prefix;
    this.defaultTTL = defaultTTL;
  }

  /**
   * Get item from localStorage if not expired
   */
  get<T>(key: string): T | null {
    try {
      const storageKey = this.prefix + key;
      const item = localStorage.getItem(storageKey);

      if (!item) {
        return null;
      }

      const entry: StorageEntry<T> = JSON.parse(item);
      const age = Date.now() - entry.timestamp;

      if (age > entry.ttl) {
        // Expired - remove from storage
        localStorage.removeItem(storageKey);
        return null;
      }

      return entry.data;
    } catch (error) {
      console.error('LocalStorage get error:', error);
      return null;
    }
  }

  /**
   * Set item in localStorage with optional custom TTL
   */
  set<T>(key: string, data: T, ttl?: number): void {
    try {
      const storageKey = this.prefix + key;
      const entry: StorageEntry<T> = {
        data,
        timestamp: Date.now(),
        ttl: ttl ?? this.defaultTTL
      };

      localStorage.setItem(storageKey, JSON.stringify(entry));
    } catch (error) {
      console.error('LocalStorage set error:', error);
      // Handle quota exceeded error gracefully
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        this.cleanup();
        // Try again after cleanup
        try {
          const storageKey = this.prefix + key;
          const entry: StorageEntry<T> = {
            data,
            timestamp: Date.now(),
            ttl: ttl ?? this.defaultTTL
          };
          localStorage.setItem(storageKey, JSON.stringify(entry));
        } catch (retryError) {
          console.error('LocalStorage set retry failed:', retryError);
        }
      }
    }
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Remove item from localStorage
   */
  delete(key: string): boolean {
    try {
      const storageKey = this.prefix + key;
      localStorage.removeItem(storageKey);
      return true;
    } catch (error) {
      console.error('LocalStorage delete error:', error);
      return false;
    }
  }

  /**
   * Clear all cached items with our prefix
   */
  clear(): void {
    try {
      const keysToRemove: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(this.prefix)) {
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error('LocalStorage clear error:', error);
    }
  }

  /**
   * Get cache age in milliseconds
   */
  getAge(key: string): number | null {
    try {
      const storageKey = this.prefix + key;
      const item = localStorage.getItem(storageKey);

      if (!item) {
        return null;
      }

      const entry: StorageEntry<unknown> = JSON.parse(item);
      return Date.now() - entry.timestamp;
    } catch (error) {
      console.error('LocalStorage getAge error:', error);
      return null;
    }
  }

  /**
   * Get all cache keys (without prefix)
   */
  keys(): string[] {
    try {
      const keys: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(this.prefix)) {
          keys.push(key.substring(this.prefix.length));
        }
      }

      return keys;
    } catch (error) {
      console.error('LocalStorage keys error:', error);
      return [];
    }
  }

  /**
   * Clean up expired entries
   */
  cleanup(): void {
    try {
      const now = Date.now();
      const keysToRemove: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key?.startsWith(this.prefix)) continue;

        const item = localStorage.getItem(key);
        if (!item) continue;

        try {
          const entry: StorageEntry<unknown> = JSON.parse(item);
          const age = now - entry.timestamp;

          if (age > entry.ttl) {
            keysToRemove.push(key);
          }
        } catch {
          // Invalid JSON - remove it
          keysToRemove.push(key);
        }
      }

      keysToRemove.forEach((key) => localStorage.removeItem(key));
    } catch (error) {
      console.error('LocalStorage cleanup error:', error);
    }
  }

  /**
   * Get storage size estimate in bytes
   */
  getSize(): number {
    try {
      let size = 0;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(this.prefix)) {
          const item = localStorage.getItem(key);
          if (item) {
            size += key.length + item.length;
          }
        }
      }

      return size * 2; // UTF-16 uses 2 bytes per character
    } catch (error) {
      console.error('LocalStorage getSize error:', error);
      return 0;
    }
  }
}

// Export singleton instance
export const localStorageCache = new LocalStorageCache();
