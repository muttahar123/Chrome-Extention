const $ = (id) => document.getElementById(id);
const save = (key, value) => chrome.storage.sync.set({ [key]: value });
const load = (key, cb) => chrome.storage.sync.get(key, (d) => cb(d[key]));

const DEFAULTS = {
  enableTranslator: false,
  autoTranslate: false,
  sourceLang: "en",
  targetLanguage: "ur",
  darkMode: false,
  styleSelect: "default",
  fontSelect: "Inter",
  showCopy: false,
  showSpeaker: false,
};

// Translation button
const translateBtn = $("translateBtn");
 const textarea = document.getElementById("inputText");
  const charCount = document.getElementById("charCount");
  const maxLength = 1000;

  textarea.addEventListener("input", () => {
    const length = textarea.value.length;
    charCount.textContent = `${length}/${maxLength}`;

    // Change color if exceeds limit
    if (length > maxLength) {
      charCount.style.color = "red";
    } else {
      charCount.style.color = "gray";
    }
  });

if (translateBtn) {
  translateBtn.addEventListener("click", async () => {
    const text = $("inputText").value.trim();
    const from = $("fromLanguage").value;
    const to = $("targetLanguage").value;

    if (!text) {
      $("outputText").innerText = "<-- Please enter text.";
      return;
    }
    
    if (textarea.value.length > maxLength) {
      $("outputText").innerText = "Maximum 1000 characters allowed!";
      $("outputText").style.color = "red";
      return; // translation call stop
    }

    try {
      const { translatedText } = await translateText(text, to, from);
      $("outputText").innerText = translatedText;
    } catch (err) {
      $("outputText").innerText = "Translation failed.";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const keys = [
    "enableTranslator",
    "autoTranslate",
    "sourceLang",
    "targetLanguage",
    "darkMode",
    "styleSelect",
    "fontSelect",
    "showCopy",
    "showSpeaker",
  ];

  keys.forEach((key) => {
    load(key, (val) => {
      const el = $(key);
      if (!el) return;
      if (el.type === "checkbox") el.checked = !!val;
      if (el.tagName === "SELECT") el.value = val ?? el.value;
      if (key === "fontSelect" && val) applyFont(val);
      if (key === "darkMode" && val) document.body.classList.add("dark");
    });
  });

  updateLangVisibility();
  updateFromLangVisibility();

  const toggleSections = [
    { btnId: "toggleAppearance", sectionId: "appearanceSection" },
    { btnId: "toggleAdvanced", sectionId: "advancedSection" },
  ];

  toggleSections.forEach(({ btnId, sectionId }) => {
    const btn = $(btnId);
    const section = $(sectionId);
    if (btn && section) {
      btn.addEventListener("click", () => {
        section.classList.toggle("hidden");
        btn.textContent = section.classList.contains("hidden")
          ? `Show ${btnId.replace("toggle", "")}`
          : `Hide ${btnId.replace("toggle", "")}`;
      });
    }
  });

  [
    "enableTranslator",
    "autoTranslate",
    "darkMode",
    "showCopy",
    "showSpeaker",
  ].forEach((id) => {
    const el = $(id);
    if (!el) return;

    el.addEventListener("change", (e) => {
      const isChecked = e.target.checked;
      save(id, isChecked);

      if (id === "darkMode") {
        document.body.classList.toggle("dark", isChecked);
      }

      if (id === "autoTranslate") {
        updateLangVisibility();
        updateFromLangVisibility();
      }

      if (id === "enableTranslator") {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs[0]) {
            chrome.tabs.sendMessage(
              tabs[0].id,
              { type: "TOGGLE_TOOLTIP", enabled: isChecked },
              () => {
                if (chrome.runtime.lastError) {
                  console.warn(
                    "No content script found:",
                    chrome.runtime.lastError.message
                  );
                }
              }
            );
          }
        });
      }

      showStatus();
    });
  });

  ["sourceLang", "targetLanguage", "styleSelect"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("change", (e) => {
      save(id, e.target.value);
      showStatus();
    });
  });

  const fontEl = $("fontSelect");
  if (fontEl) {
    fontEl.addEventListener("change", (e) => {
      const font = e.target.value;
      save("fontSelect", font);
      applyFont(font);
      showStatus();
    });
  }

  const resetBtn = $("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      chrome.storage.sync.set(DEFAULTS, () => location.reload());
    });
  }

  const toggle = $("enableTranslatorbox");
  if (toggle) {
    chrome.storage.sync.get(
      "enableTranslatorbox",
      ({ enableTranslatorbox }) => {
        toggle.checked = enableTranslatorbox || false;
      }
    );

    toggle.addEventListener("change", () => {
      chrome.storage.sync.set({ enableTranslatorbox: toggle.checked });
    });
  }
});

function updateLangVisibility() {
  const auto = $("autoTranslate");
  const langSel = $("languageSelectors");
  if (auto && langSel) {
    langSel.classList.toggle("hidden", !auto.checked);
  }
}

function updateFromLangVisibility() {
  const auto = $("autoTranslate");
  const from = $("fromLanguage");

  if (auto && from) {
    from.parentElement.classList.remove("hidden");
    if (auto.checked && from.value !== "auto") {
      from.value = "auto";
      save("sourceLang", "auto");
    }
  }
}

function applyFont(fontName) {
  // Remove any existing font-* class
  document.body.classList.forEach((cls) => {
    if (cls.startsWith("font-")) {
      document.body.classList.remove(cls);
    }
  });

  // Add the selected font class
  document.body.classList.add(`font-${fontName}`);
}

function showStatus() {
  const s = $("status");
  if (!s) return;
  s.classList.add("active");
  setTimeout(() => s.classList.remove("active"), 1000);
}

// FIXED translateText
async function translateText(text, targetLanguage, fromLanguage) {
  const API_KEY = "";
  let prompt;
  if (fromLanguage === "auto") {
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
**${targetLanguage}**

# OUTPUT FORMAT (strict):
[Detected Language: <DetectedLanguage>]
<TranslatedTextOnly>
`.trim();
  } else {
    prompt = `
    # ROLE
You are a highly accurate and context-aware multilingual translation model.

# OBJECTIVE
Translate any given input sentence into the specified target language with 100% accuracy — preserving tone, meaning, and grammar.

# LANGUAGE DETECTION
- Automatically detect the language(s) used in the input.
- Handle single-language and mixed-language inputs.
- Normalize and interpret the sentence as written.

# TRANSLATION RULES
- Translate only into the specified target language — no dual-language, hybrid, or mixed-script output.
- Maintain:
  - Original tone (formal/informal)
  - Sentence structure and punctuation
  - Accurate grammar, idioms, and expressions
- Do not:
  - Rephrase or simplify
  - Summarize or expand
  - Add or guess missing meaning
  - Add labels, prefixes, suffixes, or notes

# SCRIPT HANDLING
- Use only the correct script for the target language.
- Do not mix multiple writing systems in the output.

# INVALID INPUT CHECK
If the input contains:
- Gibberish
- Emojis
- Repeated symbols
- Incomplete or meaningless text

Then respond exactly with:
[Invalid input. Please select meaningful text for translation.]

# TRANSLATION TASK
Translate the following from ${fromLanguage} to ${targetLanguage}. Return only the translated sentence.

"${text}"
`.trim();
  }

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

    if (fromLanguage === "auto") {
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

      const dropdown = $("fromLanguage");
      if (dropdown) {
        const autoOption = [...dropdown.options].find(
          (opt) => opt.value === "auto"
        );
        if (autoOption) autoOption.textContent = `${detectedLang} (Detected)`;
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
