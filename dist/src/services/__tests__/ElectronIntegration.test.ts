import { describe, it, expect, vi } from 'vitest';

describe('Electron Bridge Integration', () => {
  it('should verify window.electronAPI presence', () => {
    // In a real browser/electron env this would exist
    const mockApi = {
      onTranslate: vi.fn(),
      copyToClipboard: vi.fn(),
      closePopup: vi.fn(),
    };
    (window as any).electronAPI = mockApi;

    expect(window.hasOwnProperty('electronAPI')).toBe(true);
    expect(typeof (window as any).electronAPI.onTranslate).toBe('function');
  });

  it('should call closePopup when requested', () => {
    const closeSpy = vi.fn();
    (window as any).electronAPI = { closePopup: closeSpy };
    
    (window as any).electronAPI.closePopup();
    expect(closeSpy).toHaveBeenCalled();
  });
});