import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TranslationEngine } from '../TranslationEngine';
import { StorageService } from '../StorageService';

// Mock StorageService
vi.mock('../StorageService', () => ({
  StorageService: {
    getCache: vi.fn(),
    setCache: vi.fn(),
    addHistory: vi.fn()
  }
}));

describe('TranslationEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn();
    // Mock navigator.onLine
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true
    });
  });

  describe('Error handling', () => {
    it('should throw error for empty source text', async () => {
      await expect(TranslationEngine.translate('', 'es')).rejects.toThrow(
        'Empty source text: Please provide text to translate.'
      );
    });

    it('should throw error when network is unavailable', async () => {
      Object.defineProperty(navigator, 'onLine', { value: false });

      await expect(TranslationEngine.translate('hello', 'es')).rejects.toThrow(
        'Network unavailable: Please check your internet connection.'
      );
    });

    it('should throw error for invalid OpenAI API key', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);

      await expect(
        TranslationEngine.translate('hello', 'es', 'openai', '')
      ).rejects.toThrow('Invalid OpenAI API key: Key is missing.');
    });
  });

  describe('Cache behavior', () => {
    it('should check cache before making API request', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue('hola (cached)');

      const result = await TranslationEngine.translate('hello', 'es', 'mymemory');

      expect(StorageService.getCache).toHaveBeenCalledWith('hello', 'es', 'mymemory');
      expect(result.translatedText).toBe('hola (cached)');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should return cached result without making API call', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue('cached translation');

      const result = await TranslationEngine.translate('test', 'fr', 'mymemory');

      expect(result.translatedText).toBe('cached translation');
      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should store successful translation in cache', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          responseData: {
            translatedText: 'hola',
            detectedSourceLanguage: 'en'
          }
        })
      } as Response);

      await TranslationEngine.translate('hello', 'es', 'mymemory');

      expect(StorageService.setCache).toHaveBeenCalledWith(
        'hello',
        'es',
        'mymemory',
        'hola'
      );
    });
  });

  describe('MyMemory API provider', () => {
    it('should translate text using MyMemory API', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          responseData: {
            translatedText: 'hola',
            detectedSourceLanguage: 'en'
          }
        })
      } as Response);

      const result = await TranslationEngine.translate('hello', 'es', 'mymemory');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('https://api.mymemory.translated.net/get')
      );
      expect(result.translatedText).toBe('hola');
      expect(result.sourceLanguage).toBe('en');
    });

    it('should detect source language automatically from MyMemory response', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          responseData: {
            translatedText: 'hello',
            detectedSourceLanguage: 'es'
          }
        })
      } as Response);

      const result = await TranslationEngine.translate('hola', 'en', 'mymemory');

      expect(result.sourceLanguage).toBe('es');
    });

    it('should handle MyMemory API rate limit error', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests'
      } as Response);

      await expect(
        TranslationEngine.translate('hello', 'es', 'mymemory')
      ).rejects.toThrow('API rate limit exceeded: Please try again later.');
    });

    it('should add successful translation to history', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          responseData: {
            translatedText: 'hola',
            detectedSourceLanguage: 'en'
          }
        })
      } as Response);

      await TranslationEngine.translate('hello', 'es', 'mymemory');

      expect(StorageService.addHistory).toHaveBeenCalledWith(
        expect.objectContaining({
          sourceText: 'hello',
          translatedText: 'hola',
          sourceLanguage: 'en',
          targetLanguage: 'es'
        })
      );
    });
  });

  describe('OpenAI API provider', () => {
    it('should translate text using OpenAI API when provider is openai', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'hola'
              }
            }
          ]
        })
      } as Response);

      const result = await TranslationEngine.translate(
        'hello',
        'es',
        'openai',
        'sk-test123'
      );

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/chat/completions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer sk-test123'
          })
        })
      );
      expect(result.translatedText).toBe('hola');
    });

    it('should use gpt-4o-mini model for OpenAI translations', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: 'bonjour' } }]
        })
      } as Response);

      await TranslationEngine.translate('hello', 'fr', 'openai', 'sk-test123');

      const fetchCall = vi.mocked(global.fetch).mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1]?.body as string);
      expect(requestBody.model).toBe('gpt-4o-mini');
    });

    it('should handle invalid OpenAI API key error', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({})
      } as Response);

      await expect(
        TranslationEngine.translate('hello', 'es', 'openai', 'invalid-key')
      ).rejects.toThrow('Invalid OpenAI API key: Please check your API key in settings.');
    });

    it('should store OpenAI translations in cache with correct provider', async () => {
      vi.mocked(StorageService.getCache).mockReturnValue(null);
      vi.mocked(global.fetch).mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: 'hola' } }]
        })
      } as Response);

      await TranslationEngine.translate('hello', 'es', 'openai', 'sk-test123');

      expect(StorageService.setCache).toHaveBeenCalledWith(
        'hello',
        'es',
        'openai',
        'hola'
      );
    });
  });
});
