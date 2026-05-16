# Translation App Testing Guide

## ✅ What's Working

The translation app is now fully functional with enhanced logging to verify the highlighted text capture and display.

## Current Implementation

### 1. **Hotkey Behavior** (`Ctrl+T`)
- ✅ Always shows popup when pressed
- ✅ Captures highlighted text via clipboard simulation
- ✅ Displays popup near cursor position
- ✅ Works even without selected text (opens empty)

### 2. **Text Capture Flow**
```
User highlights text → Presses Ctrl+T → 
  1. Simulates Cmd+C (macOS) / Ctrl+C (Win/Linux)
  2. Waits 200ms for clipboard update
  3. Reads clipboard content
  4. Logs: "Clipboard content: [text]"
  5. Shows popup at cursor position
  6. Sends text to React app via IPC
```

### 3. **Translation Flow**
```
React App receives text →
  1. Logs: "[App] Received text from Electron: [text]"
  2. Calls TranslationEngine.translate()
  3. Detects source language automatically
  4. Calls MyMemory API (or OpenAI if configured)
  5. Displays result in popup
  6. Caches result for future use
  7. Adds to translation history
```

### 4. **Enhanced Logging**
All stages now log to console:
- **Main Process** (Electron): Clipboard capture, text sending
- **Preload Script**: IPC message passing
- **React App**: Text reception, translation start/end

## How to Test

### Test 1: Basic Translation
1. Open `test-translation.txt` in any app
2. Highlight any line (e.g., "Hola, ¿cómo estás hoy?")
3. Press `Ctrl+T`
4. **Expected**: Popup appears with Spanish text, translates to English

### Test 2: Multiple Languages
Test each language in the test file:
- English → Should translate to Spanish (default if no target set)
- Spanish → Should translate to English
- French → Should translate to English
- German → Should translate to English
- Slovenian → Should translate to English
- Russian → Should auto-detect Cyrillic, translate to English
- Chinese → Should auto-detect CJK, translate to English
- Japanese → Should auto-detect CJK, translate to English

### Test 3: Empty Selection
1. Press `Ctrl+T` without selecting any text
2. **Expected**: Popup opens empty, ready for manual input

### Test 4: Console Verification
1. Open Developer Tools in Electron
2. Highlight text and press `Ctrl+T`
3. **Expected console logs**:
```
[Main] Clipboard content: [your text]
[Main] Previous clipboard: [previous content]
[Main] Text length: [number]
[Main] Showing popup at position: x y
[Main] Sending text to popup: [your text]
[Preload] Received translate event with text: [your text]
[App] Received text from Electron: [your text]
[App] Starting translation: { text: [your text], target: 'en' }
[App] Using settings: { provider: 'mymemory' }
[App] Translation result: { translatedText: [result], sourceLanguage: [code] }
```

### Test 5: Copy Functionality
1. Translate some text
2. Click the Copy button in the popup
3. Paste somewhere
4. **Expected**: Translated text is pasted

### Test 6: Language Swap
1. Translate text (e.g., Spanish to English)
2. Click the swap button (⇄)
3. **Expected**: Now translates English back to Spanish

## Verification Checklist

- [ ] Popup appears when `Ctrl+T` is pressed
- [ ] Highlighted text appears in source section
- [ ] Translation appears in result section (larger, bold)
- [ ] Source language badge shows correct language
- [ ] Copy button works
- [ ] Swap button reverses translation direction
- [ ] Settings panel opens and saves preferences
- [ ] History panel shows past translations
- [ ] Popup auto-closes after 10 seconds
- [ ] ESC key closes popup
- [ ] X button closes popup

## Troubleshooting

### Popup doesn't show
- Check console: Is hotkey registered?
- Look for: "Desktop Translator running. Press Ctrl+T..."

### No translation happens
- Check console: Is text being received?
- Look for: "[App] Received text from Electron: ..."
- Check internet connection
- Try with different text

### Clipboard issues
- Ensure text is actually selected
- Check console for "Clipboard content: [text]"
- Wait 200ms between selection and hotkey

## Log Locations

When running in background, logs are in:
```
/private/tmp/claude-501/-Users-sandy-Desktop-hackaton/[task-id].output
```

## Current Status

🟢 **READY FOR TESTING**

The app is running with full logging enabled. Test by:
1. Highlighting text in any application
2. Pressing `Ctrl+T`
3. Observing the popup and translation
