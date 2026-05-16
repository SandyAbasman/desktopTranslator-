export interface Language {
  name: string;
  code: string;
  flag: string;
}

export const LanguageList: Language[] = [
  { name: 'English', code: 'en', flag: '🇺🇸' },
  { name: 'Spanish', code: 'es', flag: '🇪🇸' },
  { name: 'French', code: 'fr', flag: '🇫🇷' },
  { name: 'German', code: 'de', flag: '🇩🇪' },
  { name: 'Italian', code: 'it', flag: '🇮🇹' },
  { name: 'Portuguese', code: 'pt', flag: '🇵🇹' },
  { name: 'Chinese Simplified', code: 'zh', flag: '🇨🇳' },
  { name: 'Japanese', code: 'ja', flag: '🇯🇵' },
  { name: 'Korean', code: 'ko', flag: '🇰🇷' },
  { name: 'Russian', code: 'ru', flag: '🇷🇺' },
  { name: 'Arabic', code: 'ar', flag: '🇸🇦' },
  { name: 'Hindi', code: 'hi', flag: '🇮🇳' },
  { name: 'Turkish', code: 'tr', flag: '🇹🇷' },
  { name: 'Dutch', code: 'nl', flag: '🇳🇱' },
  { name: 'Polish', code: 'pl', flag: '🇵🇱' },
  { name: 'Swedish', code: 'sv', flag: '🇸🇪' },
  { name: 'Czech', code: 'cs', flag: '🇨🇿' },
  { name: 'Slovenian', code: 'sl', flag: '🇸🇮' },
  { name: 'Ukrainian', code: 'uk', flag: '🇺🇦' },
  { name: 'Greek', code: 'el', flag: '🇬🇷' },
];

export interface ElectronAPI {
  onTranslate: (callback: (text: string) => void) => void;
  copyToClipboard: (text: string) => void;
  closePopup: () => void;
  resizePopup?: (width: number, height: number) => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}