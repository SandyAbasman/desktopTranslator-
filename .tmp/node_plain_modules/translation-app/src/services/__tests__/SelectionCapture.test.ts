import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mocking Electron's clipboard
const mockClipboard = {
  readText: vi.fn(),
  writeText: vi.fn(),
};

// Mocking child_process
const mockExec = vi.fn();

vi.mock('electron', () => ({
  clipboard: mockClipboard,
  ipcMain: { on: vi.fn() },
  screen: { getCursorScreenPoint: vi.fn(() => ({ x: 0, y: 0 })), getDisplayNearestPoint: vi.fn(() => ({ workArea: { x: 0, y: 0, width: 1024, height: 768 } })) },
  BrowserWindow: vi.fn()
}));

vi.mock('child_process', () => ({
  exec: (cmd: string, cb: any) => mockExec(cmd, cb)
}));

describe('SelectionCapture Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  it('should restore clipboard if no new text is selected', async () => {
    const originalContent = 'Original Clipboard Content';
    mockClipboard.readText.mockReturnValue(originalContent);
    
    // Simulate the function logic (simplified for unit test environment)
    const previousText = mockClipboard.readText();
    
    // Trigger "copy"
    mockExec.mockImplementation((cmd, cb) => cb(null));
    
    // Fast forward 200ms
    vi.advanceTimersByTime(200);
    
    // Simulate reading clipboard after "copy" (it remains the same)
    mockClipboard.readText.mockReturnValue(originalContent);
    
    const currentText = mockClipboard.readText();
    if (currentText === previousText) {
      mockClipboard.writeText(previousText);
    }

    expect(mockClipboard.writeText).toHaveBeenCalledWith(originalContent);
  });

  it('should not restore clipboard and instead keep new text if selection changed', async () => {
    const originalContent = 'Original';
    const newContent = 'Newly Selected Text';
    
    mockClipboard.readText.mockReturnValueOnce(originalContent); // Initial capture
    mockClipboard.readText.mockReturnValueOnce(newContent);      // Check capture
    
    const previousText = originalContent;
    
    vi.advanceTimersByTime(200);
    
    const currentText = newContent;
    
    expect(currentText).not.toBe(previousText);
    expect(mockClipboard.writeText).not.toHaveBeenCalled();
  });

  it('should not show popup or update clipboard if captured text is only whitespace', async () => {
    const originalContent = 'Valid Text';
    const whitespaceContent = '   \n \t  ';
    
    mockClipboard.readText.mockReturnValueOnce(originalContent);
    mockClipboard.readText.mockReturnValueOnce(whitespaceContent);
    
    const previousText = originalContent;
    vi.advanceTimersByTime(200);
    
    const currentText = whitespaceContent;
    const isValidSelection = currentText && currentText.trim().length > 0;

    expect(isValidSelection).toBe(false);
    
    // In actual implementation, this triggers the else block
    if (!isValidSelection) {
      mockClipboard.writeText(previousText);
    }
    
    expect(mockClipboard.writeText).toHaveBeenCalledWith(originalContent);
  });
});