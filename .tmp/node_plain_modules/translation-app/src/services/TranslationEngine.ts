import { StorageService } from './StorageService';

export interface TranslationResult {
  translatedText: string;
  sourceLanguage: string;
}

export const TranslationEngine = {
  async translate(
    text: string, 
    targetLang: string = 'en', 
    provider: 'mymemory' | 'openai' = 'mymemory',
    apiKey?: string
  ): Promise<TranslationResult> {
    if (!text || text.trim() === '') {
      throw new Error('Empty source text: Please provide text to translate.');
    }

    if (!navigator.onLine) {
      throw new Error('Network unavailable: Please check your internet connection.');
    }

    // Check TranslationCache before making any API request
    try {
      const cached = StorageService.getCache(text, targetLang, provider);
      if (cached) {
        return { 
          translatedText: cached, 
          sourceLanguage: 'auto' // Default to auto for cached results as per specification
        };
      }
    } catch (cacheError) {
      // Defensive programming: log cache error but proceed to fetch fresh data
      console.warn(`[TranslationEngine] Cache lookup failed: ${cacheError instanceof Error ? cacheError.message : 'Unknown error'}`);
    }

    try {
      if (provider === 'openai') {
        if (!apiKey || apiKey.trim() === '') {
          throw new Error('Invalid OpenAI API key: Key is missing.');
        }

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: 'You are a professional translator. Translate the given text to the target language. Return only the translated text without any explanations or additional formatting.'
              },
              {
                role: 'user',
                content: `Translate the following text to language code ${targetLang}: ${text}`
              }
            ],
            temperature: 0.3
          })
        });

        if (response.status === 401) {
          throw new Error('Invalid OpenAI API key: Please check your API key in settings.');
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`OpenAI API error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        const result = data.choices[0].message.content.trim();

        // Store successful translation in cache and history
        StorageService.setCache(text, targetLang, provider, result);
        StorageService.addHistory({
          sourceText: text,
          translatedText: result,
          sourceLanguage: 'auto',
          targetLanguage: targetLang,
          timestamp: Date.now()
        });

        return { translatedText: result, sourceLanguage: 'auto' };
      }

      if (provider === 'mymemory') {
        const sourceLang = 'auto';
        const langpair = encodeURIComponent(`${sourceLang}|${targetLang}`);
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langpair}`;
        
        const response = await fetch(url);
        
        if (response.status === 429) {
          throw new Error('API rate limit exceeded: Please try again later.');
        }

        if (!response.ok) {
          throw new Error(`MyMemory API error: ${response.statusText}`);
        }
        
        const data = await response.json();
        const result = data.responseData.translatedText;
        
        // MyMemory returns detected language in responseData.detectedSourceLanguage
        const srcLang = data.responseData.detectedSourceLanguage || 'auto';

        // Store successful translation in cache and history
        StorageService.setCache(text, targetLang, provider, result);
        StorageService.addHistory({
          sourceText: text,
          translatedText: result,
          sourceLanguage: srcLang,
          targetLanguage: targetLang,
          timestamp: Date.now()
        });

        return { translatedText: result, sourceLanguage: srcLang };
      }
      
      throw new Error(`Provider ${provider} not fully implemented in this module.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown Translation Error';
      console.error(`[TranslationEngine Error]: ${msg}`, { text, targetLang, provider });
      throw error;
    }
  }
};