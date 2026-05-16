import React, { useState, useEffect } from 'react';
import { LanguageList } from '../types';
import { SourceSection, ResultSection, popupContainerStyle } from './TranslationUIComponents';
import HistoryDrawer from './HistoryDrawer';
import SettingsDrawer from './SettingsDrawer';

interface TranslationPopupProps {
  sourceText?: string;
  sourceLanguageCode?: string | null;
  translatedText?: string;
  targetLanguageCode: string;
  isLoading?: boolean;
  error?: string | null;
  onTargetLanguageChange: (code: string) => void;
  onSwap: () => void;
  onRetry: () => void;
  onSelectHistoryEntry: (entry: any) => void;
}

/**
 * TranslationPopup component implementing specific container constraints.
 * Now includes a History Drawer functionality.
 */
const TranslationPopup: React.FC<TranslationPopupProps> = ({ 
  sourceText, 
  sourceLanguageCode,
  translatedText, 
  targetLanguageCode,
  isLoading,
  error,
  onTargetLanguageChange,
  onSwap,
  onRetry,
  onSelectHistoryEntry
}) => {
  const [copied, setCopied] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (copied) {
      timeout = setTimeout(() => setCopied(false), 2000);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [copied]);

  const handleCopy = () => {
    if (!translatedText) return;
    try {
      window.electronAPI.copyToClipboard(translatedText);
      setCopied(true);
    } catch (err) {
      console.error(`[TranslationPopup] Failed to copy: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  try {
    return (
      <div className="translation-popup" style={{ ...popupContainerStyle, position: 'relative' }}>
        <HistoryDrawer 
          isOpen={isHistoryOpen} 
          onClose={() => setIsHistoryOpen(false)} 
          onSelectEntry={onSelectHistoryEntry}
        />
        <SettingsDrawer
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
        
        <div className="popup-content">
          <header style={{ marginBottom: '12px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Translation</span>
              <button 
                onClick={onSwap}
                disabled={!sourceLanguageCode || isLoading}
                title="Swap languages"
                style={{
                  padding: '2px 6px',
                  fontSize: '14px',
                  cursor: (sourceLanguageCode && !isLoading) ? 'pointer' : 'not-allowed',
                  opacity: (sourceLanguageCode && !isLoading) ? 1 : 0.5,
                  background: 'none',
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '4px',
                  color: 'var(--text-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ⇄
              </button>
              <button 
                onClick={() => setIsHistoryOpen(true)}
                title="Translation History"
                style={{
                  padding: '2px 6px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'none',
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '4px',
                  color: 'var(--text-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                📜
              </button>
              <button 
                onClick={() => setIsSettingsOpen(true)}
                title="Settings"
                style={{
                  padding: '2px 6px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  background: 'none',
                  border: '1px solid rgba(0,0,0,0.1)',
                  borderRadius: '4px',
                  color: 'var(--text-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ⚙️
              </button>
            </div>
            <select 
              value={targetLanguageCode}
              onChange={(e) => onTargetLanguageChange(e.target.value)}
              style={{
                fontSize: '12px',
                padding: '4px 8px',
                borderRadius: '4px',
                border: '1px solid rgba(0,0,0,0.1)',
                background: 'var(--bg-color)',
                color: 'var(--text-color)',
                cursor: 'pointer'
              }}
            >
              {LanguageList.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </header>
          
          {error && (
            <div style={{ 
              backgroundColor: 'rgba(255, 0, 0, 0.05)', 
              border: '1px solid rgba(255, 0, 0, 0.2)', 
              padding: '8px', 
              borderRadius: '4px', 
              marginBottom: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}>
              <div style={{ color: '#d32f2f', fontSize: '12px', fontWeight: 'bold' }}>{error}</div>
              <button 
                onClick={onRetry}
                style={{
                  alignSelf: 'flex-start',
                  fontSize: '10px',
                  padding: '2px 8px',
                  cursor: 'pointer',
                  borderRadius: '3px',
                  border: '1px solid #d32f2f',
                  background: 'none',
                  color: '#d32f2f'
                }}
              >
                Retry
              </button>
            </div>
          )}

          <SourceSection 
            text={sourceText || ''} 
            sourceLanguageCode={sourceLanguageCode} 
          />

          <ResultSection 
            text={translatedText || ''} 
            isLoading={isLoading}
            copied={copied}
            onCopy={handleCopy}
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error(`[TranslationPopup Error]: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return <div style={popupContainerStyle}>Error loading Translation View</div>;
  }
};

export default TranslationPopup;