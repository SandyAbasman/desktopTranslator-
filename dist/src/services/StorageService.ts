import { Language } from '../types';

export interface HistoryEntry {
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: number;
}

const CACHE_KEY = 'translation_cache_v1';
const HISTORY_KEY = 'translation_history_v1';
const SETTINGS_KEY = 'translation_settings_v1';
const MAX_HISTORY = 50;

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  defaultTargetLanguage: string;
  provider: 'mymemory' | 'openai';
  openaiApiKey?: string;
  themeMode: ThemeMode;
}

export const StorageService = {
  getSettings(): AppSettings {
    try {
      const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
      return {
        defaultTargetLanguage: settings.defaultTargetLanguage || 'en',
        provider: settings.provider || 'mymemory',
        openaiApiKey: settings.openaiApiKey || '',
        themeMode: settings.themeMode || 'system'
      };
    } catch (e) {
      console.error('[StorageService] Error reading settings', e);
      return {
        defaultTargetLanguage: 'en',
        provider: 'mymemory',
        themeMode: 'system',
      };
    }
  },

  getDefaultTargetLanguage(): string {
    try {
      const settingsRaw = localStorage.getItem(SETTINGS_KEY);
      if (!settingsRaw) return 'en';
      const settings = JSON.parse(settingsRaw);
      return settings.defaultTargetLanguage || 'en';
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown error';
      console.error(`[StorageService] Error reading default target language: ${errorMsg}`);
      return 'en';
    }
  },

  getCache(text: string, targetLang: string, provider: string): string | null {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      const key = `${provider}:${targetLang}:${text}`;
      return cache[key] || null;
    } catch (e) {
      console.error('[StorageService] Error reading cache', e);
      return null;
    }
  },

  setCache(text: string, targetLang: string, provider: string, result: string): void {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      const key = `${provider}:${targetLang}:${text}`;
      cache[key] = result;
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.error('[StorageService] Error writing cache', e);
    }
  },

  getHistory(): HistoryEntry[] {
    try {
      const rawHistory = localStorage.getItem(HISTORY_KEY);
      if (!rawHistory) return [];
      const history = JSON.parse(rawHistory);
      return Array.isArray(history) ? history : [];
    } catch (e) {
      console.error('[StorageService] Error reading history', e);
      return [];
    }
  },

  addHistory(entry: HistoryEntry): void {
    try {
      const history = this.getHistory();
      
      // Add new entry to the start
      history.unshift(entry);

      // Enforce MAX_HISTORY (50) limit
      const updatedHistory = history.slice(0, MAX_HISTORY);

      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown error';
      console.error(`[StorageService] Critical error writing to translation history: ${errorMsg}`, {
        entry,
        storageKey: HISTORY_KEY
      });
    }
  },

  clearHistory(): void {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch (e) {
      console.error('[StorageService] Error clearing history', e);
    }
  },

  setSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('[StorageService] Error saving settings', e);
    }
  },

  getCacheCount(): number {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      return Object.keys(cache).length;
    } catch (e) {
      console.error('[StorageService] Error calculating cache count', e);
      return 0;
    }
  },

  clearCache(): void {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown error';
      console.error(`[StorageService] Error clearing cache: ${errorMsg}`);
    }
  }
};