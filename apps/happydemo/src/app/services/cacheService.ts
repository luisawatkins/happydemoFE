const CACHE_PREFIX = 'happydemo_cache_';
const DEFAULT_EXPIRY = 1000 * 60 * 60; // 1 hour

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

interface CacheConfig {
  expiry?: number;
  key?: string;
}

class CacheService {
  private static instance: CacheService;
  private preloadQueue: Set<string> = new Set();

  private constructor() {}

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  private getCacheKey(baseKey: string, config?: CacheConfig): string {
    return `${CACHE_PREFIX}${config?.key || baseKey}`;
  }

  setCache<T>(key: string, data: T, config?: CacheConfig): void {
    try {
      const cacheItem: CacheItem<T> = {
        data,
        timestamp: Date.now(),
        expiry: config?.expiry || DEFAULT_EXPIRY
      };
      localStorage.setItem(this.getCacheKey(key, config), JSON.stringify(cacheItem));
    } catch (error) {
      console.warn('Failed to set cache:', error);
    }
  }

  getCache<T>(key: string, config?: CacheConfig): T | null {
    try {
      const cached = localStorage.getItem(this.getCacheKey(key, config));
      if (!cached) return null;

      const cacheItem: CacheItem<T> = JSON.parse(cached);
      const isExpired = Date.now() - cacheItem.timestamp > cacheItem.expiry;

      if (isExpired) {
        this.clearCache(key, config);
        return null;
      }

      return cacheItem.data;
    } catch (error) {
      console.warn('Failed to get cache:', error);
      return null;
    }
  }

  clearCache(key: string, config?: CacheConfig): void {
    try {
      localStorage.removeItem(this.getCacheKey(key, config));
    } catch (error) {
      console.warn('Failed to clear cache:', error);
    }
  }

  clearAllCache(): void {
    try {
      Object.keys(localStorage)
        .filter(key => key.startsWith(CACHE_PREFIX))
        .forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Failed to clear all cache:', error);
    }
  }

  preloadImage(url: string): Promise<void> {
    if (this.preloadQueue.has(url)) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.preloadQueue.delete(url);
        resolve();
      };
      img.onerror = () => {
        this.preloadQueue.delete(url);
        reject();
      };
      this.preloadQueue.add(url);
      img.src = url;
    });
  }

  async preloadImages(urls: string[]): Promise<void> {
    const chunks = this.chunkArray(urls, 3);
    for (const chunk of chunks) {
      await Promise.all(chunk.map(url => this.preloadImage(url)));
    }
  }

  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

export const cacheService = CacheService.getInstance();
