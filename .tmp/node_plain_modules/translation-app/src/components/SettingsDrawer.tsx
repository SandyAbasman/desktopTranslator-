import React, { useState } from 'react';
import { StorageService, AppSettings } from '../services/StorageService';
import { LanguageList } from '../types';
import { SettingSection, SegmentedControl } from './SettingsUIComponents';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ isOpen, onClose }) => {
  const [settings, setSettings] = useState<AppSettings>(() => StorageService.getSettings());

  const updateSetting = (key: keyof AppSettings, value: string) => {
    try {
      const newSettings = { ...settings, [key]: value };
      setSettings(newSettings);
      StorageService.setSettings(newSettings);

      if (key === 'themeMode') {
        // Notify other components (like ThemeManager) about the theme change
        window.dispatchEvent(new Event('storage'));
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[SettingsDrawer] Failed to update setting "${key}": ${errorMsg}`, { key, value });
    }
  };

  const handleClearCache = () => {
    const count = StorageService.getCacheCount();
    const message = `Clear translation cache (${count} entries)? This will force new API requests for all translations.`;
    
    if (window.confirm(message)) {
      StorageService.clearCache();
      alert('Cache cleared.');
    }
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
          <span>Settings</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: 'var(--text-color)' }}>×</button>
        </div>

        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          
          <SettingSection label="Default Target Language" htmlFor="default-lang-select">
            <select 
              id="default-lang-select"
              value={settings.defaultTargetLanguage}
              onChange={(e) => updateSetting('defaultTargetLanguage', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '8px', 
                borderRadius: '4px', 
                border: '1px solid rgba(0,0,0,0.2)', 
                background: 'var(--bg-color)', 
                color: 'var(--text-color)',
                fontSize: '13px'
              }}
            >
              {LanguageList.map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name}
                </option>
              ))}
            </select>
          </SettingSection>

          <SettingSection label="Translation Provider">
            <SegmentedControl
              options={['mymemory', 'openai'] as const}
              value={settings.provider}
              onChange={(val) => updateSetting('provider', val)}
            />
          </SettingSection>

          <SettingSection label="Theme Mode">
            <SegmentedControl
              options={['light', 'dark', 'system'] as const}
              value={settings.themeMode}
              onChange={(val) => updateSetting('themeMode', val)}
              capitalize
            />
          </SettingSection>

          {settings.provider === 'openai' && (
            <SettingSection label="OpenAI API Key" htmlFor="openai-key-input">
              <input 
                id="openai-key-input"
                type="password"
                value={settings.openaiApiKey}
                onChange={(e) => updateSetting('openaiApiKey', e.target.value)}
                placeholder="sk-..."
                autoComplete="off"
                style={{ 
                  width: '100%', 
                  padding: '8px', 
                  borderRadius: '4px', 
                  border: '1px solid rgba(0,0,0,0.2)', 
                  background: 'var(--bg-color)', 
                  color: 'var(--text-color)',
                  boxSizing: 'border-box',
                  fontSize: '13px'
                }}
              />
            </SettingSection>
          )}

          <section style={{ marginTop: 'auto', paddingTop: '4px' }}>
            <button 
              onClick={handleClearCache}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid rgba(0,0,0,0.1)', cursor: 'pointer', background: 'rgba(0,0,0,0.05)', color: 'var(--text-color)', fontSize: '12px' }}
            >
              Clear Cache
            </button>
          </section>

        </div>
      </div>
    </>
  );
};

export default SettingsDrawer;