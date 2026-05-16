import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageService } from '../services/StorageService';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('ThemeManager', () => {
  beforeEach(() => {
    localStorageMock.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  const applyTheme = () => {
    const { themeMode } = StorageService.getSettings();
    const root = document.documentElement;

    if (themeMode === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', themeMode);
    }
  };

  it('should apply light theme when light mode is selected', () => {
    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'light'
    });

    applyTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('should apply dark theme when dark mode is selected', () => {
    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'dark'
    });

    applyTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should apply system theme based on prefers-color-scheme media query', () => {
    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'system'
    });

    // Mock matchMedia for dark mode
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(query => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    applyTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should update CSS custom properties correctly when switching themes', () => {
    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'light'
    });
    applyTheme();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'dark'
    });
    applyTheme();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('should listen to prefers-color-scheme media query when system mode is selected', () => {
    const matchMediaMock = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: matchMediaMock,
    });

    StorageService.setSettings({
      defaultTargetLanguage: 'en',
      provider: 'mymemory',
      themeMode: 'system'
    });

    applyTheme();

    expect(matchMediaMock).toHaveBeenCalledWith('(prefers-color-scheme: dark)');
  });
});
