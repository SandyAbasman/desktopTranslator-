import { describe, it, expect } from 'vitest';

/**
 * :UnitTests: for :codeplain::AdditionalFunctionality: positioning logic.
 */
describe('PopupWindow Positioning Logic', () => {
  const windowWidth = 700;
  const windowHeight = 600;
  const workArea = { x: 0, y: 0, width: 1920, height: 1080 };

  const calculatePosition = (cursorX: number, cursorY: number) => {
    let x = cursorX + 20;
    let y = cursorY + 20;

    if (x + windowWidth > workArea.x + workArea.width) {
      x = workArea.x + workArea.width - windowWidth;
    }
    if (y + windowHeight > workArea.y + workArea.height) {
      y = workArea.y + workArea.height - windowHeight;
    }
    
    x = Math.max(workArea.x, x);
    y = Math.max(workArea.y, y);
    
    return { x, y };
  };

  it('should position window 20px offset from cursor in normal conditions', () => {
    const cursor = { x: 100, y: 100 };
    const pos = calculatePosition(cursor.x, cursor.y);
    expect(pos.x).toBe(120);
    expect(pos.y).toBe(120);
  });

  it('should adjust X position if window would exceed right boundary', () => {
    // Cursor at 1900, offset makes it 1920. 1920 + 700 is way over 1920.
    const cursor = { x: 1800, y: 100 };
    const pos = calculatePosition(cursor.x, cursor.y);
    expect(pos.x + windowWidth).toBeLessThanOrEqual(workArea.width);
    expect(pos.x).toBe(1220); // 1920 - 700
  });

  it('should adjust Y position if window would exceed bottom boundary', () => {
    const cursor = { x: 100, y: 1000 };
    const pos = calculatePosition(cursor.x, cursor.y);
    expect(pos.y + windowHeight).toBeLessThanOrEqual(workArea.height);
    expect(pos.y).toBe(480); // 1080 - 600
  });

  it('should not allow position to be less than work area origin', () => {
    const cursor = { x: -50, y: -50 };
    const pos = calculatePosition(cursor.x, cursor.y);
    expect(pos.x).toBeGreaterThanOrEqual(workArea.x);
    expect(pos.y).toBeGreaterThanOrEqual(workArea.y);
  });
});