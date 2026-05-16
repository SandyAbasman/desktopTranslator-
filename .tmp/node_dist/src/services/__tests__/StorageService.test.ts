import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageService, HistoryEntry, AppSettings } from '../StorageService';

describe('StorageService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('getSettings', () => {
    it('should return default settings when localStorage is empty', () => {
      const settings = StorageService.getSettings();
      expect(settings).toEqual({
        defaultTargetLanguage: 'en',
        provider: 'mymemory',
        openaiApiKey: '',
        themeMode: 'system'
      });
    });

    it('should return saved settings from localStorage', () => {
      const mockSettings: AppSettings = {
        defaultTargetLanguage: 'es',
        provider: 'openai',
        openaiApiKey: 'test-key',
        themeMode: 'dark'
      };
      localStorage.setItem('translation_settings_v1', JSON.stringify(mockSettings));

      const settings = StorageService.getSettings();
      expect(settings).toEqual(mockSettings);
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorage.setItem('translation_settings_v1', 'invalid-json');
      const settings = StorageService.getSettings();
      expect(settings.defaultTargetLanguage).toBe('en');
      expect(settings.provider).toBe('mymemory');
    });
  });

  describe('TranslationCache', () => {
    it('should return null for cache miss', () => {
      const result = StorageService.getCache('hello', 'es', 'mymemory');
      expect(result).toBeNull();
    });

    it('should store and retrieve cached translations', () => {
      StorageService.setCache('hello', 'es', 'mymemory', 'hola');
      const result = StorageService.getCache('hello', 'es', 'mymemory');
      expect(result).toBe('hola');
    });

    it('should use cache key including provider, target language, and source text', () => {
      StorageService.setCache('hello', 'es', 'mymemory', 'hola');
      StorageService.setCache('hello', 'fr', 'mymemory', 'bonjour');
      StorageService.setCache('hello', 'es', 'openai', 'hola-openai');

      expect(StorageService.getCache('hello', 'es', 'mymemory')).toBe('hola');
      expect(StorageService.getCache('hello', 'fr', 'mymemory')).toBe('bonjour');
      expect(StorageService.getCache('hello', 'es', 'openai')).toBe('hola-openai');
    });

    it('should return cached result without making API call', () => {
      StorageService.setCache('test', 'en', 'mymemory', 'cached-result');
      const result = StorageService.getCache('test', 'en', 'mymemory');
      expect(result).toBe('cached-result');
    });

    it('should get cache count correctly', () => {
      expect(StorageService.getCacheCount()).toBe(0);

      StorageService.setCache('hello', 'es', 'mymemory', 'hola');
      expect(StorageService.getCacheCount()).toBe(1);

      StorageService.setCache('goodbye', 'es', 'mymemory', 'adiós');
      expect(StorageService.getCacheCount()).toBe(2);
    });

    it('should clear all cached entries', () => {
      StorageService.setCache('hello', 'es', 'mymemory', 'hola');
      StorageService.setCache('goodbye', 'es', 'mymemory', 'adiós');
      expect(StorageService.getCacheCount()).toBe(2);

      StorageService.clearCache();
      expect(StorageService.getCacheCount()).toBe(0);
      expect(StorageService.getCache('hello', 'es', 'mymemory')).toBeNull();
    });
  });

  describe('TranslationHistory', () => {
    it('should return empty array when no history exists', () => {
      const history = StorageService.getHistory();
      expect(history).toEqual([]);
    });

    it('should add entries in chronological order', () => {
      const entry1: HistoryEntry = {
        sourceText: 'hello',
        translatedText: 'hola',
        sourceLanguage: 'en',
        targetLanguage: 'es',
        timestamp: 1000
      };
      const entry2: HistoryEntry = {
        sourceText: 'goodbye',
        translatedText: 'adiós',
        sourceLanguage: 'en',
        targetLanguage: 'es',
        timestamp: 2000
      };

      StorageService.addHistory(entry1);
      StorageService.addHistory(entry2);

      const history = StorageService.getHistory();
      expect(history).toHaveLength(2);
      expect(history[0]).toEqual(entry2); // Most recent first
      expect(history[1]).toEqual(entry1);
    });

    it('should cap history at 50 entries', () => {
      // Add 55 entries
      for (let i = 0; i < 55; i++) {
        const entry: HistoryEntry = {
          sourceText: `text${i}`,
          translatedText: `translated${i}`,
          sourceLanguage: 'en',
          targetLanguage: 'es',
          timestamp: i
        };
        StorageService.addHistory(entry);
      }

      const history = StorageService.getHistory();
      expect(history).toHaveLength(50);
      // Verify newest entries are kept
      expect(history[0].sourceText).toBe('text54');
      expect(history[49].sourceText).toBe('text5');
    });

    it('should remove oldest entry when list already contains 50 entries', () => {
      // Add exactly 50 entries
      for (let i = 0; i < 50; i++) {
        const entry: HistoryEntry = {
          sourceText: `text${i}`,
          translatedText: `translated${i}`,
          sourceLanguage: 'en',
          targetLanguage: 'es',
          timestamp: i
        };
        StorageService.addHistory(entry);
      }

      let history = StorageService.getHistory();
      expect(history).toHaveLength(50);
      expect(history[49].sourceText).toBe('text0'); // Oldest

      // Add one more entry
      const newEntry: HistoryEntry = {
        sourceText: 'newest',
        translatedText: 'más nuevo',
        sourceLanguage: 'en',
        targetLanguage: 'es',
        timestamp: 9999
      };
      StorageService.addHistory(newEntry);

      history = StorageService.getHistory();
      expect(history).toHaveLength(50);
      expect(history[0].sourceText).toBe('newest');
      expect(history[49].sourceText).toBe('text1'); // text0 was removed
    });

    it('should clear all history entries', () => {
      const entry: HistoryEntry = {
        sourceText: 'hello',
        translatedText: 'hola',
        sourceLanguage: 'en',
        targetLanguage: 'es',
        timestamp: Date.now()
      };
      StorageService.addHistory(entry);

      expect(StorageService.getHistory()).toHaveLength(1);
      StorageService.clearHistory();
      expect(StorageService.getHistory()).toEqual([]);
    });
  });

  describe('Settings persistence', () => {
    it('should save settings to localStorage', () => {
      const settings: AppSettings = {
        defaultTargetLanguage: 'fr',
        provider: 'openai',
        openaiApiKey: 'sk-test123',
        themeMode: 'light'
      };

      StorageService.setSettings(settings);
      const retrieved = StorageService.getSettings();
      expect(retrieved).toEqual(settings);
    });

    it('should save settings immediately when modified', () => {
      const settings1: AppSettings = {
        defaultTargetLanguage: 'es',
        provider: 'mymemory',
        themeMode: 'dark'
      };
      StorageService.setSettings(settings1);

      const settings2: AppSettings = {
        defaultTargetLanguage: 'fr',
        provider: 'openai',
        openaiApiKey: 'new-key',
        themeMode: 'light'
      };
      StorageService.setSettings(settings2);

      const retrieved = StorageService.getSettings();
      expect(retrieved).toEqual(settings2);
    });
  });
});
