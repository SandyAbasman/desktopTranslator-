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
        // Detect source language using character-based pattern matching
        const sourceLang = this.detectLanguage(text);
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
  },

  /**
   * Detect source language using character-based pattern matching.
   * Supports Cyrillic (Russian), Arabic, CJK (Chinese, Japanese, Korean),
   * and European languages based on special characters and common word patterns.
   */
  detectLanguage(text: string): string {
    if (!text || text.trim() === '') return 'en';

    // Cyrillic script (Russian, Ukrainian)
    if (/[Ѐ-ӿ]/.test(text)) {
      // Check for Ukrainian-specific characters
      if (/[іїєґ]/i.test(text)) return 'uk';
      return 'ru';
    }

    // Arabic script
    if (/[؀-ۿݐ-ݿ]/.test(text)) {
      return 'ar';
    }

    // Chinese characters (simplified/traditional)
    if (/[一-鿿]/.test(text)) {
      return 'zh';
    }

    // Japanese (Hiragana, Katakana, or Kanji)
    if (/[぀-ゟ゠-ヿ]/.test(text)) {
      return 'ja';
    }

    // Korean (Hangul)
    if (/[가-힯ᄀ-ᇿ]/.test(text)) {
      return 'ko';
    }

    // Greek
    if (/[Ͱ-Ͽ]/.test(text)) {
      return 'el';
    }

    // Check for European languages using common patterns
    const lowerText = text.toLowerCase();

    // Slovenian - check for specific characters and common words
    if (/[čšž]/i.test(text) && /\b(je|in|na|se|ki|so|za|z|s|v|da|pa|bo|tudi|lahko|ni|tega|tega|več)\b/.test(lowerText)) {
      return 'sl';
    }

    // Spanish
    if (/[áéíóúñ¿¡]/i.test(text) || /\b(el|la|de|que|y|es|en|un|por|para|con|no|una|los|su|del|las)\b/.test(lowerText)) {
      return 'es';
    }

    // French
    if (/[àâçéèêëîïôùûüÿœæ]/i.test(text) || /\b(le|la|les|de|et|un|une|est|dans|pour|pas|que|ce|il|elle|à)\b/.test(lowerText)) {
      return 'fr';
    }

    // German
    if (/[äöüß]/i.test(text) || /\b(der|die|das|und|ist|in|den|von|zu|mit|auf|für|nicht|eine|ein|sich)\b/.test(lowerText)) {
      return 'de';
    }

    // Italian
    if (/\b(il|la|di|e|che|è|per|un|una|in|del|non|con|da|sono|come|più|ma|le)\b/.test(lowerText)) {
      return 'it';
    }

    // Portuguese
    if (/[ãõçáéíóú]/i.test(text) || /\b(o|a|de|que|e|do|da|em|um|para|é|com|não|uma|os|no|se|na|por|mais)\b/.test(lowerText)) {
      return 'pt';
    }

    // Polish
    if (/[ąćęłńóśźż]/i.test(text)) {
      return 'pl';
    }

    // Czech
    if (/[áčďéěíňóřšťúůýž]/i.test(text)) {
      return 'cs';
    }

    // Turkish
    if (/[çğıöşü]/i.test(text) || /\b(bir|ve|bu|için|ile|de|da|mi|ne|var|daha|çok)\b/.test(lowerText)) {
      return 'tr';
    }

    // Dutch
    if (/\b(de|het|een|van|en|in|is|op|te|dat|die|voor|met|aan|er|niet|ook|zijn)\b/.test(lowerText)) {
      return 'nl';
    }

    // Swedish
    if (/[åäö]/i.test(text) || /\b(och|det|att|i|en|är|som|för|på|med|av|till|inte|den|har|de|om)\b/.test(lowerText)) {
      return 'sv';
    }

    // Hindi (Devanagari script)
    if (/[ऀ-ॿ]/.test(text)) {
      return 'hi';
    }

    // Default to English
    return 'en';
  }
};