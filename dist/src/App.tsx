import React, { useEffect, useState } from 'react';
import TranslationPopup from './components/TranslationPopup';
import { TranslationEngine } from './services/TranslationEngine';
import { StorageService } from './services/StorageService';
import './index.css';

/**
 * Root component of the application.
 * Manages translation state and listens to Electron events.
 */
const App: React.FC = () => {
  const [sourceText, setSourceText] = useState('');
  const [sourceLanguageCode, setSourceLanguageCode] = useState<string | null>(null);
  const [translatedText, setTranslatedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState(() => StorageService.getDefaultTargetLanguage());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSwap = () => {
    if (!sourceLanguageCode || !translatedText) {
      console.warn('[App Swap]: Cannot swap without detected source language and translation result.');
      return;
    }
    
    const newTarget = sourceLanguageCode;
    const newSourceText = translatedText;
    
    setTargetLanguage(newTarget);
    setSourceText(newSourceText);
    performTranslation(newSourceText, newTarget);
  };

  const handleSelectHistoryEntry = (entry: any) => {
    setSourceText(entry.sourceText);
    setSourceLanguageCode(entry.sourceLanguage);
    setTargetLanguage(entry.targetLanguage);
    setTranslatedText(entry.translatedText);
    setError(null);
  };

  const performTranslation = async (text: string, target: string) => {
    if (!text) return;
    setIsLoading(true);
    setError(null);
    try {
      const settings = StorageService.getSettings();
      const result = await TranslationEngine.translate(
        text, 
        target, 
        settings.provider, 
        settings.openaiApiKey
      );
      setTranslatedText(result.translatedText);
      setSourceLanguageCode(result.sourceLanguage);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to translate';
      setError(errMsg);
      console.error(`[App Translation flow]: ${errMsg}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const applyTheme = () => {
      try {
        const { themeMode } = StorageService.getSettings();
        const root = document.documentElement;
        
        if (themeMode === 'system') {
          const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        } else {
          root.setAttribute('data-theme', themeMode);
        }
      } catch (err) {
        console.error(`[ThemeManager]: Failed to apply theme: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };

    applyTheme();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    /**
     * :ThemeManager: handler for system color scheme changes.
     * Only applies changes if the user has selected 'system' mode.
     */
    const handleSystemThemeChange = (e: MediaQueryListEvent | MediaQueryList) => {
      try {
        const { themeMode } = StorageService.getSettings();
        if (themeMode === 'system') {
          const newTheme = e.matches ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', newTheme);
          console.log(`[ThemeManager]: System theme changed to ${newTheme}`);
        }
      } catch (err) {
        console.error(`[ThemeManager]: Error sync on media query change: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemThemeChange);
    } else {
      (mediaQuery as any).addListener(handleSystemThemeChange);
    }

    window.addEventListener('storage', applyTheme);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        try {
          window.electronAPI?.closePopup();
        } catch (err) {
          console.error(`[App Global Keys]: Failed to close popup: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    if (window.electronAPI?.onTranslate) {
      window.electronAPI.onTranslate((text: string) => {
        setSourceText(text);
        performTranslation(text, targetLanguage);
      });
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleSystemThemeChange);
      } else {
        (mediaQuery as any).removeListener(handleSystemThemeChange);
      }
      window.removeEventListener('storage', applyTheme);
    };
  }, []);

  useEffect(() => {
    const fitPopupWindow = () => {
      const el = document.querySelector('.translation-popup');
      if (!el || !window.electronAPI?.resizePopup) return;
      const { width, height } = el.getBoundingClientRect();
      window.electronAPI.resizePopup(Math.ceil(width), Math.ceil(height));
    };

    fitPopupWindow();
    const observer = new ResizeObserver(fitPopupWindow);
    const el = document.querySelector('.translation-popup');
    if (el) observer.observe(el);

    return () => observer.disconnect();
  }, [sourceText, translatedText, isLoading, error]);

  try {
    return (
      <TranslationPopup 
          sourceText={sourceText} 
          sourceLanguageCode={sourceLanguageCode}
          translatedText={translatedText} 
          targetLanguageCode={targetLanguage}
          isLoading={isLoading}
          error={error}
          onRetry={() => performTranslation(sourceText, targetLanguage)}
          onTargetLanguageChange={(newLang) => {
            setTargetLanguage(newLang);
            if (sourceText) performTranslation(sourceText, newLang);
          }}
          onSwap={handleSwap}
          onSelectHistoryEntry={handleSelectHistoryEntry}
        />
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[App Component Error]: ${errorMessage}`, error);
    return <div style={{ color: 'red', padding: '20px' }}>Critical Application Error</div>;
  }
};

export default App;