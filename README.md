# ProFlow — Chrome Productivity Extension

A powerful 4-in-1 Chrome extension featuring:
- 🚫 **Distraction Blocker** — Block any website by domain
- 📑 **Tab Saver** — Save & restore tabs anytime
- 📝 **Quick Notes** — Auto-saved sticky notepad
- 🎨 **Page Customizer** — Dark mode, font size, ad hiding, reading mode

---

## Installation

1. Open Chrome and go to: `chrome://extensions`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select this folder: `productivity-extension/`
5. The ProFlow icon will appear in your toolbar!

---

## How to Use

### 🚫 Blocker Tab
- Toggle the switch ON to activate blocking
- Type a domain (e.g. `twitter.com`) and click **Add**
- Sites are blocked instantly at the network level

### 📑 Tabs Tab
- **Save Current Tab** — saves the active tab
- **Save All Tabs** — saves every open tab in the window
- Click any saved tab to reopen it

### 📝 Notes Tab
- Type freely — notes auto-save as you type
- **Copy** button copies all notes to clipboard
- **Clear** wipes the notepad

### 🎨 Style Tab
- Toggle **Dark Mode**, **Hide Ads**, **Reading Mode**
- Adjust **Font Size** with +/− controls
- Pick an **Accent Color**
- Click **Apply to Current Page** to inject styles

---

## File Structure

```
productivity-extension/
├── manifest.json       # Extension config
├── popup.html          # Main UI
├── popup.js            # UI logic & storage
├── background.js       # Service worker (blocking rules)
├── content.js          # Page customization injector
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```
