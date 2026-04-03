// Tooltip Translator: Cleaned-up & Fixed Version

function removePreviousBox() {
  const old = document.getElementById("selected-text-box");
  if (old) old.remove();
}

function placeTooltip(box, top, left) {
  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
  box.style.transform = "translateX(-50%)";
  document.body.appendChild(box);
  requestAnimationFrame(() => (box.style.opacity = "1"));
}

const style = document.createElement("style");
style.textContent = `
@keyframes cloudyDotFade {
  0% { opacity: 0; transform: scale(0.5); }
  100% { opacity: 1; transform: scale(1); }
}`;
document.head.appendChild(style);

let tooltipEnabled = false;
let selectionTimer = null;
let selectedText = "";
let box = null;

chrome.storage.sync.get("enableTranslator", ({ enableTranslator }) => {
  tooltipEnabled = enableTranslator;
  if (tooltipEnabled) activateTooltip();
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TOGGLE_TOOLTIP") {
    tooltipEnabled = msg.enabled;
    if (tooltipEnabled) activateTooltip();
    else {
      document.removeEventListener("mouseup", handleMouseUp);
      removePreviousBox();
    }
  }
});

function activateTooltip() {
  document.removeEventListener("mouseup", handleMouseUp);
  document.addEventListener("mouseup", handleMouseUp);
}

function handleMouseUp(e) {
  if (!tooltipEnabled || !window.getSelection || !chrome.runtime?.id) return;

  const tooltipEl = document.getElementById("selected-text-box");
  if (tooltipEl && tooltipEl.contains(e.target)) return;

  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;

  selectedText = selection.toString().trim();
  if (selectedText.length === 0) {
    removePreviousBox();
    return;
  }

  if (selectionTimer) clearTimeout(selectionTimer);

  selectionTimer = setTimeout(() => {
    const currentSelection = window.getSelection().toString().trim();
    if (!currentSelection || currentSelection !== selectedText) return;

    chrome.storage.sync.get(["toLang", "fromLang"], ({ toLang, fromLang }) => {
      translateText(selectedText, toLang || "Urdu", fromLang || "auto")
        .then(({ translatedText, detectedLang }) => {
          if (detectedLang === toLang) {
            showSelectedText("Already in target language!", detectedLang);
          } else {
            showSelectedText(translatedText, detectedLang);
          }
          if (!chrome.runtime?.id) return;
        })
        .catch((err) => console.warn("Translation error:", err.message));
    });
  }, 800);
}

document.addEventListener("mouseup", handleMouseUp);
document.addEventListener("keyup", (e) => {
  const allowedKeys = [
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Shift",
    "Control",
    "Meta",
    "a",
    "A",
    "End",
    "Home",
    "PageUp",
    "PageDown",
  ];
  if (allowedKeys.includes(e.key)) setTimeout(handleMouseUp, 300);
});

function showSelectedText(translated, detectedLang) {
  removePreviousBox();

  box = document.createElement("div");
  box.id = "selected-text-box";

  const copyIconURL = chrome.runtime.getURL("icons/copy.svg");
  const micIconURL = chrome.runtime.getURL("icons/mic.svg");

  // --- START: REPLACE FROM HERE (inside showSelectedText) ---
  const scrollBox = document.createElement("div");
  Object.assign(scrollBox.style, {
    maxHeight: "6em",
    minHeight: "3em",
    overflowY: "auto",
    wordBreak: "break-word",
    lineHeight: "1.5em",
    minWidth: "180px",
    maxWidth: "630px",
    padding: "10px",
    background: "#ffffff",
    borderRadius: "6px",
    marginBottom: "10px",
    border: "1px solid #d1d5db",
    fontSize: "18px",
    color: "#1f2937",
    userSelect: "none",
  });
  scrollBox.textContent = translated;

  // --- Character count + warning elements ---
  const maxChars = 1000;

  const warningEl = document.createElement("div");
  Object.assign(warningEl.style, {
    fontSize: "12px",
    color: "#dc2626", // red
    fontWeight: "600",
    marginTop: "6px",
    display: "none",
    userSelect: "none",
  });
  warningEl.textContent = "";

  const charCountEl = document.createElement("div");
  Object.assign(charCountEl.style, {
    left: "12px",
    bottom: "8px",
    fontSize: "12px",
    background: "transparent",
    color: "#6b7280", // gray-ish
    userSelect: "none",
    pointerEvents: "none",
  });

  function updateCharCount(text) {
    const len = text ? text.length : 0;
    charCountEl.textContent = `${len}/${maxChars}`;
    if (len > maxChars) {
      charCountEl.style.color = "#dc2626";
      setTimeout(warningEl.textContent = "Text limit exceeded",200)
      warningEl.style.display = "block";
    } else {
      charCountEl.style.color = "#6b7280";
      warningEl.style.display = "none";
    }
    
  }

  // initial update (for the first translated text we show)
  updateCharCount(scrollBox.textContent);

  const fromLang = document.createElement("select");
  fromLang.id = "fromLang";
  const toLang = document.createElement("select");
  const langs = [
    ["auto", "Auto Detect"],
    ["en", "English"],
    ["ur", "Urdu"],
    ["es", "Spanish"],
    ["fr", "French"],
    ["de", "German"],
    ["hi", "Hindi"],
    ["ar", "Arabic"],
    ["zh", "Chinese"],
    ["ru", "Russian"],
    ["it", "Italian"],
    ["ja", "Japanese"],
    ["ko", "Korean"],
    ["tr", "Turkish"],
    ["pt", "Portuguese"],
    ["fa", "Persian"],
  ];

  fromLang.appendChild(new Option("Auto Detect", "auto"));
  langs.forEach(([code, name]) => {
    toLang.appendChild(new Option(name, code));
  });

  fromLang.value = "auto";
  toLang.value = "ur";

  if (detectedLang && fromLang.options.length) {
    const autoOption = [...fromLang.options].find(
      (opt) => opt.value === "auto"
    );
    if (autoOption) autoOption.textContent = `${detectedLang} (Detected)`;
  }

  Object.assign(fromLang.style, {
    fontSize: "14px",
    padding: "2px 6px",
    borderRadius: "4px",
    border: "1px solid #ccc",
    backgroundColor: "#fff",
    maxWidth: "180px",
    minWidth: "120px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    color: "black",
  });

  Object.assign(toLang.style, {
    maxHeight: "70px",
    fontSize: "14px",
    padding: "2px 6px",
    borderRadius: "4px",
    border: "1px solid #ccc",
    backgroundColor: "#fff",
    maxWidth: "180px",
    minWidth: "120px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    color: "black",
  });

  const topBar = document.createElement("div");
  Object.assign(topBar.style, {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "10px",
    width: "100%",
  });

  const closeBtn = document.createElement("span");
  closeBtn.textContent = "×";
  Object.assign(closeBtn.style, {
    fontSize: "20px",
    fontWeight: "bold",
    cursor: "pointer",
    userSelect: "none",
    marginLeft: "auto",
    padding: "2px 6px",
    color: "black",
    background: "transparent",
    border: "none",
    outline: "none",
    lineHeight: "1",
  });
  closeBtn.onclick = (e) => {
    e.stopPropagation();
    removePreviousBox();
    speechSynthesis.cancel();
  };
  closeBtn.onmouseover = () => {
    closeBtn.style.color = "#d11a2a";
  };
  closeBtn.onmouseleave = () => {
    closeBtn.style.color = "black";
  };

  const langContainer = document.createElement("div");
  Object.assign(langContainer.style, {
    display: "flex",
    gap: "6px",
    alignItems: "center",
    userSelect: "none",
  });
  langContainer.append(fromLang, toLang);

  topBar.append(langContainer, closeBtn);

  const buttonGroup = document.createElement("div");
  buttonGroup.style.display = "flex";
  buttonGroup.style.justifyContent = "flex-end";
  buttonGroup.style.gap = "8px";

  const copyBtn = document.createElement("button");
  const micBtn = document.createElement("button");

  copyBtn.innerHTML = `<img src="${copyIconURL}" alt="Speak" style="width: 20px; filter: brightness(0) saturate(100%)"/>`;
  micBtn.innerHTML = `<img src="${micIconURL}" alt="Speak" style="width: 20px; filter: brightness(0) saturate(100%)"/>`;

  copyBtn.onclick = () => {
    navigator.clipboard.writeText(scrollBox.textContent);
    copyBtn.textContent = "Copied";
    setTimeout(
      () =>
        (copyBtn.innerHTML = `<img src="${copyIconURL}" alt="Speak" style="width: 20px; filter: brightness(0) saturate(100%)"/>`),
      1200
    );
  };
  let isSpeaking = false;
  let utterance;

  micBtn.onclick = () => {
    if (!isSpeaking) {
      utterance = new SpeechSynthesisUtterance(scrollBox.textContent);
      speechSynthesis.speak(utterance);
      isSpeaking = true;
      utterance.onend = () => {
        isSpeaking = false;
      };
    } else {
      speechSynthesis.cancel(); // Stop speaking immediately
      isSpeaking = false;
    }
  };
  buttonGroup.append(micBtn, copyBtn);

  [copyBtn, micBtn].forEach((btn) => {
    Object.assign(btn.style, {
      background: "none",
      border: "none",
      cursor: "pointer",
      padding: "4px",
      marginLeft: "4px",
      display: "flex",
      alignItems: "center",
      color: "black",
    });
  });

  const bottomBar = document.createElement("div");
  Object.assign(bottomBar.style, {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "6px",
    paddingTop: "6px",
    borderTop: "1px solid #e5e7eb",
  });

  bottomBar.append(charCountEl, buttonGroup);

  Object.assign(box.style, {
    position: "absolute",
    padding: "12px",
    borderRadius: "10px",
    zIndex: "999999",
    fontSize: "14px",
    fontFamily: `'Segoe UI', 'Noto Naskh Urdu', 'Tahoma', 'Arial', sans-serif`,
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    maxWidth: "90%",
    userSelect: "none",
    transition: "opacity 0.2s ease",
    opacity: "0",
    paddingBottom: "36px", // <- room for charcount
  });

  // Optional Theme
  chrome.storage.sync.get(["styleSelect"], (data) => {
    const style = data.styleSelect || "default";
    if (style === "dark") {
      box.style.background = "#1e1e1e";
      box.style.color = "#f1f5f9";
      scrollBox.style.background = "#2a2a2a";
      scrollBox.style.color = "#f1f5f9";
    } else if (style === "glassy") {
      box.style.background = "rgba(255,255,255,0.1)";
      box.style.backdropFilter = "blur(10px)";
      scrollBox.style.background = "rgba(255,255,255,0.2)";
    }
  });

  const rect = window.getSelection().getRangeAt(0).getBoundingClientRect();
  const top = rect.top + window.scrollY - 110;
  const left = rect.left + window.scrollX + rect.width / 2 + 25;
  placeTooltip(box, top, left);

  box.append(topBar, scrollBox, warningEl, bottomBar );

  document.body.appendChild(box);

  const runTranslation = () => {
  // check text length before calling API
  if (selectedText.length > maxChars) {
    scrollBox.textContent = "Text Limit Exceeded — please select less than 1000 characters";
    scrollBox.style.color = "#dc2626"; // red
    scrollBox.style.fontSize = "16px"
    updateCharCount(selectedText); // still update counter
    return; // stop here, no API call
  }

  translateText(selectedText, toLang.value, fromLang.value)
    .then(({ translatedText, detectedLang }) => {
      scrollBox.textContent = translatedText;
      scrollBox.style.color = "#1f2937"; // reset to normal color
      updateCharCount(scrollBox.textContent);

      if (fromLang.value === "auto" && detectedLang) {
        const autoOption = [...fromLang.options].find(
          (opt) => opt.value === "auto"
        );
        if (autoOption) autoOption.textContent = `${detectedLang} (Detected)`;
      }
    })
    .catch((err) => console.warn("Translation error:", err.message));
};


  fromLang.addEventListener("change", runTranslation);
  toLang.addEventListener("change", runTranslation);
}

async function translateText(text, toLang, fromLang = "auto") {
  const API_KEY = "";
  let prompt;

  prompt = `
# ROLE
You are a highly accurate and context-aware multilingual translation model.

# OBJECTIVE
Translate the input text into the specified target language with complete fidelity — preserving its tone, structure, and linguistic nuances.

# LANGUAGE DETECTION
- Automatically detect the language(s) present in the input text.
- Support both single-language and code-mixed inputs.
- Normalize and interpret the input exactly as written, preserving user intent.

# TRANSLATION RULES
- Translate strictly into the specified target language only.
- Preserve:
  - Tone (formal/informal)
  - Sentence structure and punctuation
  - Idiomatic expressions and grammatical accuracy
- Do not:
  - Rephrase or simplify
  - Summarize or elaborate
  - Add inferred meaning or remove ambiguity
  - Include prefixes, suffixes, or metadata in the output

# SCRIPT ENFORCEMENT
- Use only the correct writing system/script of the target language.
- Do not mix scripts or transliterations.

# INPUT VALIDATION
If the input contains:
- Gibberish or unreadable text
- Emojis or symbols
- Meaningless repetition
- Incomplete fragments

Then respond **exactly** with:
[Invalid input. Please select meaningful text for translation.]

# TRANSLATION INSTRUCTION
1. Detect and output the **full name of the detected language** in the format:
   [Detected Language: <Language>]

2. Then output the **translated text only** in the correct script of the target language.

3. Do **not** include both in one line. Maintain separation.

---

Input Text:
"${text}"

Target Language:
**${toLang}**

# OUTPUT FORMAT (strict):
[Detected Language: <DetectedLanguage>]
<TranslatedTextOnly>
`.trim();

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    const data = await res.json();
    const responseText =
      data?.choices?.[0]?.message?.content?.trim() || "Translation Failed";

    if (fromLang === "auto") {
      let detectedLang = "Unknown";
      let translatedText = responseText;

      const match = responseText.match(
        /\[Detected Language:\s*([^\]]+?)\s*\]/i
      );
      if (match) {
        detectedLang = match[1].trim();
        translatedText = responseText.replace(
          /\[Detected Language:\s*[^\]]+?\]\s*/i,
          ""
        );
      }

      chrome.storage.sync.set({ detectedLang });

      const dropdown = document.getElementById("fromLang");
      if (dropdown) {
        const autoOption = [...dropdown.options].find(
          (opt) => opt.value === "auto"
        );
        if (autoOption && !autoOption.textContent.includes("(Detected)")) {
          autoOption.textContent = `${detectedLang} (Detected)`;
        }
        dropdown.value = "auto";
      }

      return { translatedText, detectedLang };
    } else {
      return { translatedText: responseText };
    }
  } catch (err) {
    console.error("Translation error:", err);
    throw new Error(err.message);
  }
}
