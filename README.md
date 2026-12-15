# Desktop Translator

Highlight text in any application, press **Ctrl+T**, and a translation popup opens next to the cursor.

The runnable app is an Electron main process at the repository root and a React popup in [`dist/`](dist/). Behavior is specified in [`translation-app.plain`](translation-app.plain).

## Features

- **Global shortcut.** `Control+T` on macOS, Windows, and Linux.
- **Selection capture.** The shortcut simulates a copy keystroke, waits 200ms, then reads the clipboard. macOS uses AppleScript (`osascript`), Windows uses PowerShell `SendKeys`, and Linux uses `xdotool`.
- **Popup.** Frameless, always-on-top window placed beside the cursor and sized to its content (width clamped to 320–900px, height to 200–700px). **Esc** or **✕** hides it. It auto-hides after 10 seconds by default.
- **20 target languages.** English, Spanish, French, German, Italian, Portuguese, Chinese (Simplified), Japanese, Korean, Russian, Arabic, Hindi, Turkish, Dutch, Polish, Swedish, Czech, Slovenian, Ukrainian, and Greek. Changing the dropdown translates again.
- **Source language.** MyMemory requests use a local heuristic (script and common-word patterns, defaulting to English). OpenAI results are reported as `auto`.
- **Two providers.** [MyMemory](https://mymemory.translated.net/) is the default and needs no key. [OpenAI](https://platform.openai.com/) (`gpt-4o-mini`) is optional.
- **Cache and history.** Successful translations are cached in `localStorage`. History keeps the latest 50 entries, with search and clear-all.
- **Popup actions.** **Copy** (label switches to **Copied** for 2 seconds), **⇄** swap when a source language was detected, **Retry** after an error, **📜** history, and **⚙️** settings.
- **Theme.** Light, dark, or system (`prefers-color-scheme`).
- **Tray menu.** Show Translator, Test Translation (from clipboard) — the same capture flow as Ctrl+T — Settings, and Quit. Tooltip: `Desktop Translator`. The tray image is empty, so the icon can be hard to see.

## Requirements

- **Node.js and npm.** `package.json` does not set `engines`. The locked Electron 30.5.1 package declares `node >= 12.20.55`.
- **Linux:** [`xdotool`](https://www.semicomplete.com/projects/xdotool/), used to send Ctrl+C when capturing a selection:

  ```bash
  sudo apt install xdotool   # Debian/Ubuntu
  ```

- **macOS:** Accessibility permission so AppleScript can send ⌘C (**System Settings → Privacy & Security → Accessibility**). Without it the popup can still open, with empty source text.

## Install

```bash
git clone https://github.com/SandyAbasman/desktopTranslator-.git
cd desktopTranslator-
npm install
npm install --prefix dist
```

The second install is the React app in `dist/`. Root dependencies are Electron, `concurrently`, and `wait-on`.

## Run

```bash
npm start
```

That stops processes already using port 3000 or running as Electron, builds the popup, then starts Vite and Electron together. Vite listens on port 3000 with `strictPort: true`. When `dist/dist/popup.html` exists, Electron loads that file. It loads `http://localhost:3000/popup.html` only if the built file is missing and `NODE_ENV` is `development`.

## Build

```bash
npm run build --prefix dist
```

Runs `tsc && vite build` in `dist/`. Vite writes the bundle to `dist/dist/` (gitignored). This repository has no installer or packager script.

```bash
npm run preview --prefix dist
```

Serves the production bundle with Vite on port 3000.

## Scripts

| Script | What it does |
| --- | --- |
| `npm start` | Stop stale processes, build the popup, then run Vite and Electron |
| `npm run dev` | Vite and Electron together, without the stop-all step |
| `npm run dev:vite` | Vite only (`dist/`, port 3000) |
| `npm run dev:electron` | Electron only. Waits for `dist/dist/popup.html` and sets `NODE_ENV=development` |
| `npm run electron` | `electron .` |
| `npm run stop:vite` | Free port 3000 |
| `npm run stop:electron` | Stop Electron processes |
| `npm run stop:all` | Both of the above |
| `npm run build --prefix dist` | Typecheck and Vite production build |
| `npm run preview --prefix dist` | Vite preview on port 3000 |
| `npm test --prefix dist` | `vitest run` (jsdom) |

`test_scripts/run_unittests_node.sh` copies a subfolder into `.tmp/`, installs its dependencies, and runs `npm test`. [`config.yaml`](config.yaml) points at that script:

```bash
./test_scripts/run_unittests_node.sh dist
```

Vitest files are in `dist/src/services/__tests__/` and `dist/src/components/__tests__/`.

## Configuration

Nothing in the environment is required to start the app.

| Name | Where | Required |
| --- | --- | --- |
| `NODE_ENV` | Set to `development` by `npm run dev:electron` | No. Used only to choose the Vite URL when `dist/dist/popup.html` is missing. |
| OpenAI API key | Popup **Settings**, shown when the provider is `openai`. Stored in `localStorage` (`translation_settings_v1`). | Only for the OpenAI provider. Not read from the environment. |

Popup settings are written to `localStorage` as soon as they change:

| Setting | Default |
| --- | --- |
| Provider | `mymemory` |
| OpenAI API key | empty |
| Default target language | `en` |
| Theme | `system` |

The tray **Settings** window ([`settings.html`](settings.html)) edits the auto-close timeout (1–60 seconds, default 10). That value stays in the main process for the current session and is not written to disk.

MyMemory responds to HTTP 429 with `API rate limit exceeded: Please try again later.` OpenAI HTTP 401 is reported as an invalid API key. If `navigator.onLine` is false, translation fails with a network-unavailable error.

## How to use

1. Highlight text in any app.
2. Press **Ctrl+T**.
3. Read the source text and the translation in the popup.
4. Change the target language to translate again.
5. **Copy** puts the translation on the clipboard.

[`test-translation.txt`](test-translation.txt) has short lines in several languages.

## Project structure

```
.
├── main.js                 # Shortcut, popup window, tray, IPC
├── preload.js              # contextBridge → window.electronAPI
├── settings.html           # Tray settings (auto-close timeout)
├── package.json            # Electron scripts and dependencies
├── translation-app.plain   # App spec
├── config.yaml             # Unittest script path and log file name
├── dist/                   # React popup. This is what npm start builds.
│   ├── popup.html          # Popup entry (src/popup-main.tsx)
│   ├── index.html          # Second entry (src/main.tsx)
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/     # TranslationPopup, HistoryDrawer, SettingsDrawer
│   │   └── services/       # TranslationEngine, StorageService
│   ├── vite.config.ts
│   └── vitest.config.ts
├── plain_modules/
│   ├── translation-app/    # Parallel module sources (not the tree npm start builds)
│   └── typescript-react-app-boilerplate/
├── test_scripts/run_unittests_node.sh
├── test-translation.txt
├── TESTING.md              # Manual testing notes
├── CUSTOMIZATION.md        # Notes on theme, shortcut, and window size
└── scripts/build_presentation.py   # Writes DesktopTranslator.pptx
```

`npm start` builds `dist/`. The shortcut is registered in the root [`main.js`](main.js).

## Tech stack

- [Electron 30](https://www.electronjs.org/)
- [React 18](https://react.dev/) and [TypeScript 5](https://www.typescriptlang.org/)
- [Vite 4](https://vitejs.dev/)
- [Vitest](https://vitest.dev/) 0.34 with jsdom
- [MyMemory](https://mymemory.translated.net/doc/spec.php) and the [OpenAI Chat Completions API](https://platform.openai.com/docs/api-reference/chat) (`gpt-4o-mini`)

## Troubleshooting

**Port 3000 is already in use.** Vite uses `strictPort: true`. Run `npm run stop:vite`, then start again.

**`Popup not built. Run: npm run build --prefix dist`.** `dist/dist/popup.html` is missing and `NODE_ENV` is not `development`.

**Empty source text on macOS.** Grant Accessibility permission so the AppleScript copy keystroke can run.

**Ctrl+T does nothing.** Registration fails silently when another app already owns `Control+T`. The accelerator is in `main.js`:

```js
globalShortcut.register("Control+T", handleHotkey);
```

**`write EIO` in the main process.** `main.js` ignores `EIO` on console writes and as an uncaught exception so a closed terminal does not crash the app. Other uncaught exceptions are still logged.
