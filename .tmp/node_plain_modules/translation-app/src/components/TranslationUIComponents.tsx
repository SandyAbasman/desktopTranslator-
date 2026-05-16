import React from 'react';
import { LanguageList } from '../types';

interface SourceSectionProps {
  text: string;
  sourceLanguageCode?: string | null;
}

export const SourceSection: React.FC<SourceSectionProps> = ({ text, sourceLanguageCode }) => {
  const detectedLanguage = LanguageList.find(l => l.code === sourceLanguageCode);
  
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>Source</span>
        {detectedLanguage && (
          <span style={{ 
            backgroundColor: 'var(--surface-color)', 
            padding: '2px 6px', 
            borderRadius: '4px',
            fontSize: '11px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {detectedLanguage.flag} {detectedLanguage.name}
          </span>
        )}
      </div>
      <textarea 
        readOnly
        value={text}
        placeholder="Waiting for text..."
        style={{ 
          width: '100%',
          height: '60px',
          fontSize: '13px', 
          background: 'var(--surface-color)', 
          padding: '8px', 
          borderRadius: '4px',
          border: 'none',
          resize: 'none',
          fontFamily: 'inherit',
          color: 'inherit',
          boxSizing: 'border-box'
        }}
      />
    </div>
  );
};

interface ResultSectionProps {
  text: string;
  isLoading?: boolean;
  copied: boolean;
  onCopy: () => void;
}

export const ResultSection: React.FC<ResultSectionProps> = ({ text, isLoading, copied, onCopy }) => {
  return (
    <div>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Result</span>
        {text && (
          <button 
            onClick={onCopy}
            style={{
              fontSize: '11px',
              padding: '2px 8px',
              cursor: 'pointer',
              borderRadius: '4px',
              border: '1px solid var(--border-color, rgba(0,0,0,0.1))',
              backgroundColor: copied ? '#4caf50' : 'var(--bg-color)',
              color: copied ? 'white' : 'var(--text-color)',
              transition: 'all 0.2s ease'
            }}
          >
            {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
      <textarea
        readOnly
        className={isLoading ? 'pulse-animation' : ''}
        value={text || (isLoading ? 'Translating...' : '')}
        placeholder="Translation will appear here..."
        style={{
          width: '100%',
          height: '80px',
          fontSize: '15px',
          fontWeight: 'bold',
          background: 'var(--bg-color)',
          border: '1px solid var(--surface-color)',
          padding: '8px',
          borderRadius: '4px',
          resize: 'none',
          fontFamily: 'inherit',
          color: 'var(--text-color)',
          boxSizing: 'border-box',
          outline: 'none'
        }}
      />
    </div>
  );
};

export const popupContainerStyle: React.CSSProperties = {
  width: '380px',
  maxHeight: '320px',
  height: 'auto',
  overflowY: 'auto',
  backgroundColor: 'var(--bg-color)',
  color: 'var(--text-color)',
  borderRadius: 'var(--border-radius)',
  boxShadow: 'var(--shadow)',
  padding: '16px',
  boxSizing: 'border-box',
};