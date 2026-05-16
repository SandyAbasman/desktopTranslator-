import React, { useState, useMemo } from 'react';
import { StorageService } from '../services/StorageService';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEntry: (entry: any) => void;
}

const LANGUAGE_EMOJIS: Record<string, string> = {
  en: '🇺🇸', es: 'es', fr: '🇫🇷', de: '🇩🇪', it: '🇮🇹', pt: '🇵🇹', zh: '🇨🇳', ja: '🇯🇵',
  ko: '🇰🇷', ru: '🇷🇺', ar: '🇸🇦', hi: '🇮🇳', tr: '🇹🇷', nl: '🇳🇱', pl: '🇵🇱', sv: '🇸🇪',
  cs: '🇨🇿', sl: '🇸🇮', uk: '🇺🇦', el: '🇬🇷'
};

const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [history, setHistory] = useState(() => StorageService.getHistory());

  // Update history when drawer opens
  React.useEffect(() => {
    if (isOpen) {
      setHistory(StorageService.getHistory());
    }
  }, [isOpen]);

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all translation history?')) {
      StorageService.clearHistory();
      setHistory([]);
    }
  };

  const filteredHistory = useMemo(() => {
    if (!searchTerm.trim()) return history;
    const term = searchTerm.toLowerCase();
    return history.filter(
      (entry) =>
        entry.sourceText.toLowerCase().includes(term) ||
        entry.translatedText.toLowerCase().includes(term)
    );
  }, [history, searchTerm]);

  const truncate = (text: string, limit: number) => {
    if (!text) return '';
    return text.length > limit ? text.substring(0, limit) + '...' : text;
  };

  const getRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diffInSeconds = Math.floor((now - timestamp) / 1000);

    if (diffInSeconds < 60) return 'just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <>
      {isOpen && <div className="drawer-overlay" onClick={onClose} />}
      <div className={`drawer-content ${isOpen ? 'open' : ''}`}>
        <div style={{ 
          padding: '12px', 
          borderBottom: '1px solid rgba(0,0,0,0.1)', 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 'bold'
        }}>
          <span>History</span>
          <button 
            onClick={onClose}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              fontSize: '18px',
              color: 'var(--text-color)'
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: '6px',
              border: '1px solid rgba(0,0,0,0.1)',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          {history.length > 0 && (
            <button
              onClick={handleClearHistory}
              style={{
                background: '#fff',
                border: '1px solid #ff4d4f',
                color: '#ff4d4f',
                borderRadius: '6px',
                padding: '0 8px',
                fontSize: '11px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Clear All
            </button>
          )}
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {filteredHistory.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#888', fontSize: '12px' }}>
              {searchTerm ? 'No matches found' : 'No history yet'}
            </div>
          ) : (
            filteredHistory.map((entry, index) => (
              <div 
                key={`${entry.timestamp}-${index}`} 
                className="history-item"
                onClick={() => {
                  onSelectEntry(entry);
                  onClose();
                }}
                style={{ cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', opacity: 0.7 }}>
                  <span>
                    {LANGUAGE_EMOJIS[entry.sourceLanguage] || entry.sourceLanguage} → {LANGUAGE_EMOJIS[entry.targetLanguage] || entry.targetLanguage}
                  </span>
                  <span>{getRelativeTime(entry.timestamp)}</span>
                </div>
                <div style={{ fontWeight: 500, marginBottom: '2px' }}>
                  {truncate(entry.sourceText, 60)}
                </div>
                <div style={{ color: '#0066cc' }}>
                  {truncate(entry.translatedText, 60)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default HistoryDrawer;