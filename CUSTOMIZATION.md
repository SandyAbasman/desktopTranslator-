# Desktop Translator - Customization Guide

## Where to Customize the App

### 1. **Theme (Light/Dark Mode)**
- **In the app**: Click the ⚙️ Settings button → Theme Mode → Choose Light, Dark, or System
- Immediately saves and applies the theme

### 2. **Colors**
Edit: `plain_modules/translation-app/src/index.css`

```css
:root {
  --background: 0 0% 100%;        /* Light background */
  --foreground: 0 0% 10%;         /* Light text */
  --primary: 217 91% 60%;         /* Blue accent */
  --secondary: 0 0% 96%;          /* Gray background */
  --border: 0 0% 90%;             /* Border color */
  /* ... more colors */
}

.dark {
  --background: 0 0% 12%;         /* Dark background */
  --foreground: 0 0% 90%;         /* Dark text */
  /* ... dark mode colors */
}
```

**HSL Format**: `hue saturation lightness`
- Hue: 0-360 (color wheel)
- Saturation: 0-100% (intensity)
- Lightness: 0-100% (brightness)

### 3. **Fonts**
Edit: `plain_modules/translation-app/tailwind.config.js`

```javascript
theme: {
  extend: {
    fontFamily: {
      sans: ['Your Font', 'system-ui', 'sans-serif'],
      mono: ['Your Mono Font', 'monospace'],
    },
  },
}
```

Then use in CSS: `font-sans` or `font-mono`

### 4. **Window Size & Border Radius**
Edit: `/Users/sandy/Desktop/hackaton/main.js`

```javascript
function createPopup() {
  popup = new BrowserWindow({
    width: 400,    // Change width
    height: 340,   // Change height
    // ...
  });
}
```

Edit: `plain_modules/translation-app/tailwind.config.js`

```javascript
theme: {
  extend: {
    borderRadius: {
      lg: "var(--radius)",  // Change this value
    },
  },
}
```

### 5. **Translation Provider & Target Language**
- **In the app**: Click ⚙️ Settings button
  - **Default Target Language**: Choose from dropdown
  - **Translation Provider**: MyMemory (free) or OpenAI (requires API key)
  - **OpenAI API Key**: Enter your key if using OpenAI

### 6. **Keyboard Shortcut**
Edit: `main.js` line 158

```javascript
const registered = globalShortcut.register("Control+T", handleHotkey);
```

Change `"Control+T"` to your preferred shortcut:
- `"CommandOrControl+Shift+T"`
- `"Alt+T"`
- `"CommandOrControl+Alt+T"`

### 7. **Component Styling**
Edit individual components in: `plain_modules/translation-app/src/components/`

Use Tailwind utility classes:
```tsx
<div className="bg-blue-500 text-white p-4 rounded-lg">
  Content
</div>
```

**Common Tailwind Classes**:
- Spacing: `p-4` (padding), `m-2` (margin), `gap-2` (gap)
- Colors: `bg-blue-500`, `text-red-600`, `border-gray-300`
- Typography: `text-sm`, `font-bold`, `text-center`
- Layout: `flex`, `grid`, `items-center`, `justify-between`

## After Making Changes

1. **Rebuild the React app**:
   ```bash
   cd plain_modules/translation-app
   npm run build
   ```

2. **Restart the Electron app**:
   ```bash
   cd ../..
   pkill -9 -f "Electron.*hackaton"
   npx electron .
   ```

## Quick Customization Examples

### Change Primary Color to Purple
`index.css`:
```css
:root {
  --primary: 270 91% 60%;  /* Purple instead of blue */
}
```

### Make Window Larger
`main.js`:
```javascript
width: 500,   // from 400
height: 450,  // from 340
```

### Use Different Font
`tailwind.config.js`:
```javascript
fontFamily: {
  sans: ['Inter', 'system-ui', 'sans-serif'],
}
```

Then add to `index.html` head:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
```
