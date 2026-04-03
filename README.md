# Translator-Extension
# Tap 2 Translate - Chrome Extension

**Tap 2 Translate** is a simple and elegant Chrome extension that allows users to translate any selected text instantly using the Groq LLM API. With customizable themes, floating translation UI, and support for audio playback and clipboard copy, it brings a smooth multilingual experience to your browsing.

---

### Features

Translate selected text instantly  
popup box with multiple styles (`default`, `glassy`, `bubble`, `chatbox`, `cloudy`, `dark`)  
Auto language detection & Gemini API integration  
Text-to-speech playback (`🔊`)  
One-click copy to clipboard (`📋`)  
Drag and move floating translator box  
Toggle on/off functionality  
Light and responsive design

---

### How It Works

1. **Select any text** on a webpage.  
2. A floating tooltip/inline Translation will appear showing the **translated** version in your chosen target language.  
3. Click `🔊` to hear it, or `📋` to copy.  
4. Customize popup style, toggle speaker/copy buttons, or disable tooltip using extension settings.

---

### Floating Translator Box

Besides the tooltip, this extension includes a draggable **floating translator UI** at the bottom-right corner of the page. It allows:

- Manual translation input  
- Language switching (e.g., English ⇄ Urdu)  
- Microphone button for future enhancements (voice input)  

It includes two text areas:  
- Left: Input text manually  
- Right: View translation  

---

### Technologies Used

- **JavaScript** for logic and DOM manipulation  
- **Chrome Extension APIs** (`storage.sync`, `runtime`)  
- **Gemini API** (Google Generative Language API)  
- **SpeechSynthesis** (Web Speech API)  
- **HTML/CSS** (for draggable translator box and styled tooltip)  

---

### Project Structure

```
Tap2Translate/
├── manifest.json
├── content.js
├── popup.html
├── popup.js
├── style.css (optional for themes)
└── icons/
```

---

### API Setup

1. Get your **Groq LLM API Key** from: [Groq AI Studio](console.groq.com)  
2. Replace the placeholder in `translateText()` function in `content.js`:  
```js
const API_KEY = "YOUR_GROQ_API_KEY_HERE";
```

---

### Settings Stored via chrome.storage

| Key                | Type      | Description                            |
|------------------  |---------  |--------------------------------------- |
| `enableTranslator` | Boolean   | Enables/disables tooltip translation   |
| `targetLang`       | String    | Language to translate into             |
| `styleSelect`      | String    | Selected popup style (theme)           |
| `showSpeaker`      | Boolean   | Show 🔊 speaker button                |
| `showCopy`         | Boolean   | Show 📋 copy button                    |

---

### Custom Styles (Popup Themes)

| Style     | Description                          |
|-----------|--------------------------------------|
| `default` | Clean white background               |
| `glassy`  | Blurred, transparent background      |
| `bubble`  | Rounded with yellow accent           |
| `chatbox` | Messenger-style tooltip              |
| `cloudy`  | Animated dots with cloud puff design |
| `dark`    | Sleek dark mode                      |

---

### Future Improvements

- 🎙️ Voice-to-text translation  
- 🌐 Add more languages  
- 📤 Upload/translate documents  
- 📁 Add history for previous translations  

