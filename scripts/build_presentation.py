"""Generate Desktop Translator presentation as a .pptx file.

Upload the output (.pptx) to Google Drive and open with Google Slides.
"""
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.shapes import MSO_SHAPE
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

OUT_PATH = "DesktopTranslator.pptx"

ACCENT = RGBColor(0x3B, 0x82, 0xF6)
DARK = RGBColor(0x1A, 0x1A, 0x1A)
GREY = RGBColor(0x66, 0x66, 0x66)
LIGHT_BG = RGBColor(0xF5, 0xF7, 0xFB)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

BLANK = prs.slide_layouts[6]


def add_rect(slide, x, y, w, h, fill, line=None):
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, w, h)
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill
    if line is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line
    return shp


def add_text(slide, x, y, w, h, text, size=18, bold=False, color=DARK, align=PP_ALIGN.LEFT):
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0)
    tf.margin_right = Inches(0)
    tf.margin_top = Inches(0.05)
    tf.margin_bottom = Inches(0.05)
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Helvetica Neue"
    return tf


def add_bullets(slide, x, y, w, h, items, size=16, color=DARK):
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.LEFT
        p.space_after = Pt(8)
        run = p.add_run()
        run.text = f"•  {item}"
        run.font.size = Pt(size)
        run.font.color.rgb = color
        run.font.name = "Helvetica Neue"


def slide_header(slide, title, subtitle=None):
    add_rect(slide, Inches(0), Inches(0), prs.slide_width, Inches(1.1), ACCENT)
    add_text(slide, Inches(0.6), Inches(0.3), Inches(12), Inches(0.6),
             title, size=30, bold=True, color=WHITE)
    if subtitle:
        add_text(slide, Inches(0.6), Inches(0.75), Inches(12), Inches(0.4),
                 subtitle, size=14, color=WHITE)


# 1. Title
s = prs.slides.add_slide(BLANK)
add_rect(s, Inches(0), Inches(0), prs.slide_width, prs.slide_height, LIGHT_BG)
add_rect(s, Inches(0), Inches(3.2), prs.slide_width, Inches(0.06), ACCENT)
add_text(s, Inches(0.8), Inches(2.0), Inches(11.7), Inches(1.2),
         "Desktop Translator", size=58, bold=True, color=DARK)
add_text(s, Inches(0.8), Inches(3.4), Inches(11.7), Inches(0.6),
         "Highlight any text. Press Ctrl+T. Get an instant translation.",
         size=22, color=GREY)
add_text(s, Inches(0.8), Inches(6.6), Inches(11.7), Inches(0.4),
         "Built with Electron + React + the codeplain ***plain spec system",
         size=14, color=GREY)

# 2. The Problem
s = prs.slides.add_slide(BLANK)
slide_header(s, "The Problem", "Translation today is a productivity tax")
add_bullets(s, Inches(0.8), Inches(1.6), Inches(11.7), Inches(5),
            [
                "You're reading a webpage, doc, IDE, or chat in a foreign language.",
                "To translate, you have to: select → copy → switch app → open translator → paste → wait.",
                "That's 6+ context switches per phrase. Reading flow is dead.",
                "Existing tools live in the browser only or require an API key from minute one.",
            ], size=18)

# 3. The Solution
s = prs.slides.add_slide(BLANK)
slide_header(s, "The Solution", "One hotkey, anywhere on the OS")
add_bullets(s, Inches(0.8), Inches(1.6), Inches(11.7), Inches(5),
            [
                "Highlight text in any app — browser, Slack, PDF, terminal, IDE.",
                "Press Ctrl+T → frameless popup appears next to the cursor with the translation.",
                "Esc or the red ✕ button dismisses it. Translation is copied with one click.",
                "Works on macOS / Windows / Linux — single Electron binary.",
            ], size=18)

# 4. How It Works (flow)
s = prs.slides.add_slide(BLANK)
slide_header(s, "How It Works", "End-to-end flow in ~300ms")
steps = [
    ("Hotkey", "globalShortcut.register('Control+T')"),
    ("Capture", "Simulate Cmd/Ctrl+C → read clipboard"),
    ("Translate", "MyMemory or OpenAI via fetch()"),
    ("Render", "React popup near cursor"),
    ("Cache", "LocalStorage cache + 50-entry history"),
]
box_w = Inches(2.3)
gap = Inches(0.15)
start_x = Inches(0.8)
for i, (head, body) in enumerate(steps):
    x = start_x + i * (box_w + gap)
    add_rect(s, x, Inches(2.6), box_w, Inches(2.4), WHITE, line=ACCENT)
    add_text(s, x, Inches(2.75), box_w, Inches(0.5), f"{i+1}",
             size=28, bold=True, color=ACCENT, align=PP_ALIGN.CENTER)
    add_text(s, x, Inches(3.25), box_w, Inches(0.45), head,
             size=18, bold=True, color=DARK, align=PP_ALIGN.CENTER)
    add_text(s, x + Inches(0.15), Inches(3.85), box_w - Inches(0.3), Inches(1.0),
             body, size=11, color=GREY, align=PP_ALIGN.CENTER)

# 5. Architecture
s = prs.slides.add_slide(BLANK)
slide_header(s, "Architecture", "Two processes, one window")
add_rect(s, Inches(0.8), Inches(1.8), Inches(5.5), Inches(4.8), WHITE, line=ACCENT)
add_text(s, Inches(1.0), Inches(2.0), Inches(5.1), Inches(0.5),
         "Electron Main (Node.js)", size=20, bold=True, color=ACCENT)
add_bullets(s, Inches(1.0), Inches(2.6), Inches(5.1), Inches(4),
            [
                "main.js — window, tray, hotkeys",
                "globalShortcut Ctrl+T",
                "Simulate copy via osascript / SendKeys / xdotool",
                "BrowserWindow: frameless, alwaysOnTop, 800×420",
                "IPC to renderer over preload bridge",
            ], size=14)

add_rect(s, Inches(7.0), Inches(1.8), Inches(5.5), Inches(4.8), WHITE, line=ACCENT)
add_text(s, Inches(7.2), Inches(2.0), Inches(5.1), Inches(0.5),
         "React Renderer", size=20, bold=True, color=ACCENT)
add_bullets(s, Inches(7.2), Inches(2.6), Inches(5.1), Inches(4),
            [
                "TranslationPopup component (Vite + TS)",
                "TranslationEngine — MyMemory / OpenAI",
                "StorageService — cache + history + settings",
                "Theme manager — light / dark / system",
                "History drawer & settings drawer",
            ], size=14)

# 6. Tech Stack
s = prs.slides.add_slide(BLANK)
slide_header(s, "Tech Stack")
techs = [
    ("Electron 30", "Cross-platform desktop shell"),
    ("React 18 + TS", "Popup UI, type-safe components"),
    ("Vite", "Fast dev server + production bundle"),
    ("MyMemory API", "Free translation provider (default)"),
    ("OpenAI gpt-4o-mini", "Optional, BYO API key"),
    ("Vitest + RTL", "Unit & component tests"),
]
cols = 3
cell_w = Inches(3.9)
cell_h = Inches(1.55)
start_x = Inches(0.8)
start_y = Inches(1.7)
for i, (name, desc) in enumerate(techs):
    r, c = divmod(i, cols)
    x = start_x + c * (cell_w + Inches(0.15))
    y = start_y + r * (cell_h + Inches(0.2))
    add_rect(s, x, y, cell_w, cell_h, WHITE, line=ACCENT)
    add_text(s, x + Inches(0.2), y + Inches(0.15), cell_w - Inches(0.4), Inches(0.5),
             name, size=18, bold=True, color=DARK)
    add_text(s, x + Inches(0.2), y + Inches(0.75), cell_w - Inches(0.4), Inches(0.7),
             desc, size=13, color=GREY)

# 7. Built with codeplain
s = prs.slides.add_slide(BLANK)
slide_header(s, "Built with codeplain ***plain", "The entire app is generated from a spec file")
add_bullets(s, Inches(0.8), Inches(1.7), Inches(11.7), Inches(5),
            [
                "translation-app.plain — 152 lines of human-readable spec",
                "Sections: definitions, implementation reqs, test reqs, functional specs",
                "codeplain renderer turns the spec into runnable Electron + React code",
                "All concepts referenced as :App:, :PopupWindow:, :TranslationEngine:, :SelectionCapture:",
                "Re-rendering the spec re-generates the app — no manual rewiring",
            ], size=17)

# 8. Features
s = prs.slides.add_slide(BLANK)
slide_header(s, "Features")
features = [
    ("Global hotkey", "Ctrl+T anywhere"),
    ("Smart positioning", "Popup near cursor, in-bounds"),
    ("Auto language detect", "26+ languages, char-based"),
    ("Translation history", "50 latest, click to re-open"),
    ("Local cache", "Repeated text = instant"),
    ("Theme support", "Light / dark / system"),
    ("Provider switch", "MyMemory or OpenAI"),
    ("Copy to clipboard", "One click"),
]
cols = 4
cell_w = Inches(2.95)
cell_h = Inches(1.5)
start_x = Inches(0.6)
start_y = Inches(1.7)
for i, (name, desc) in enumerate(features):
    r, c = divmod(i, cols)
    x = start_x + c * (cell_w + Inches(0.1))
    y = start_y + r * (cell_h + Inches(0.2))
    add_rect(s, x, y, cell_w, cell_h, LIGHT_BG)
    add_text(s, x + Inches(0.15), y + Inches(0.15), cell_w - Inches(0.3), Inches(0.5),
             name, size=15, bold=True, color=ACCENT)
    add_text(s, x + Inches(0.15), y + Inches(0.7), cell_w - Inches(0.3), Inches(0.7),
             desc, size=12, color=DARK)

# 9. Demo flow (numbered)
s = prs.slides.add_slide(BLANK)
slide_header(s, "Demo", "Try it yourself")
demo = [
    "Run npm start — Vite + Electron launch together.",
    "Open test-translation.txt and highlight any line.",
    "Press Ctrl+T — popup opens beside cursor.",
    "Switch target language from the dropdown.",
    "Click 📜 to see history, ⚙️ for settings, ✕ to close.",
]
for i, line in enumerate(demo):
    y = Inches(1.7) + i * Inches(0.85)
    add_rect(s, Inches(0.8), y, Inches(0.7), Inches(0.7), ACCENT)
    add_text(s, Inches(0.8), y + Inches(0.12), Inches(0.7), Inches(0.5),
             str(i + 1), size=22, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_text(s, Inches(1.7), y + Inches(0.18), Inches(11.0), Inches(0.5),
             line, size=18, color=DARK)

# 10. Challenges & Solutions
s = prs.slides.add_slide(BLANK)
slide_header(s, "Challenges We Solved")
issues = [
    ("Selection capture across apps",
     "Simulate Cmd/Ctrl+C via OS APIs (AppleScript, SendKeys, xdotool)."),
    ("Stale dev servers blocking port 3000",
     "Added stop:vite / stop:all scripts + npm start always restarts cleanly."),
    ("Electron transparency = white box on macOS",
     "Switched to small opaque panel sized to React content; no more 700×600 ghost."),
    ("'write EIO' crash when terminal closes",
     "Wrapped console + uncaughtException to swallow EIO from headless launches."),
    ("MyMemory rate limit (429)",
     "Cache + provider switch to OpenAI with a stored API key."),
]
for i, (title, body) in enumerate(issues):
    y = Inches(1.6) + i * Inches(1.05)
    add_rect(s, Inches(0.8), y, Inches(11.7), Inches(0.95), WHITE, line=ACCENT)
    add_text(s, Inches(1.0), y + Inches(0.1), Inches(11.3), Inches(0.4),
             title, size=15, bold=True, color=ACCENT)
    add_text(s, Inches(1.0), y + Inches(0.5), Inches(11.3), Inches(0.45),
             body, size=12, color=DARK)

# 11. Roadmap
s = prs.slides.add_slide(BLANK)
slide_header(s, "What's Next")
add_bullets(s, Inches(0.8), Inches(1.7), Inches(11.7), Inches(5),
            [
                "DeepL / Google Cloud providers + auto-fallback when one hits a limit.",
                "OCR for image-only text (screenshots, PDFs without text layer).",
                "Inline replace — write the translation back into the source app.",
                "Phrase pinning + offline dictionary for the top 1k words per pair.",
                "Auto-update channel (electron-updater).",
            ], size=17)

# 12. Thanks
s = prs.slides.add_slide(BLANK)
add_rect(s, Inches(0), Inches(0), prs.slide_width, prs.slide_height, ACCENT)
add_text(s, Inches(0.8), Inches(2.6), Inches(11.7), Inches(1.5),
         "Thanks!", size=72, bold=True, color=WHITE)
add_text(s, Inches(0.8), Inches(4.0), Inches(11.7), Inches(0.7),
         "Highlight → Ctrl+T → done.", size=24, color=WHITE)
add_text(s, Inches(0.8), Inches(6.5), Inches(11.7), Inches(0.5),
         "github.com/SandyAbasman/codeplain", size=16, color=WHITE)

prs.save(OUT_PATH)
print(f"Saved {OUT_PATH}")
