// UWV Helper AI - Background Service Worker

// ── Install ───────────────────────────────────────────
chrome.runtime.onInstalled.addListener(async details => {
  if (details.reason === 'install') {
    await chrome.storage.local.set({
      pagesHelped: 0,
      wordsTranslated: 0,
      jargonClicks: 0,
      installDate: Date.now(),
      geminiModel: 'gemini-2.0-flash'
    });
  }
});

// ── Context menu ──────────────────────────────────────
chrome.contextMenus.create({
  id: 'uwv-explain',
  title: '🏛️ Leg "%s" uit (UWV Helper)',
  contexts: ['selection'],
  documentUrlPatterns: ['*://*.uwv.nl/*']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'uwv-explain' && info.selectionText) {
    chrome.tabs.sendMessage(tab.id, {
      type: 'EXPLAIN_SELECTION',
      text: info.selectionText
    });
  }
});

// ── Tab badge ─────────────────────────────────────────
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('uwv.nl')) {
    chrome.action.setBadgeBackgroundColor({ color: '#003082', tabId });
    chrome.action.setBadgeText({ text: '', tabId });
  }
});

// ── Message router ────────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case 'GEMINI_CHAT':
      handleGeminiChat(msg).then(sendResponse);
      return true; // keep channel open for async

    case 'PAGE_SCANNED':
      handlePageScanned(msg);
      break;

    case 'JARGON_CLICKED':
      handleJargonClicked(msg);
      break;

    case 'GET_ANALYTICS':
      getAnalytics().then(sendResponse);
      return true;
  }
});

// ── Gemini API ────────────────────────────────────────
const SYSTEM_PROMPT = `Je bent een vriendelijke en behulpzame UWV-assistent voor Nederlandse burgers.
Je helpt mensen begrijpen wat UWV-brieven, beschikkingen en webpagina's betekenen.
Je geeft altijd antwoord in helder, begrijpelijk Nederlands — geen ambtelijke taal.
Je bent empathisch: mensen met UWV-vragen hebben het soms moeilijk.
Geef concrete vervolgstappen als dat van toepassing is.
Houd antwoorden beknopt: maximaal 150 woorden.
Als je het niet weet, zeg dat eerlijk en verwijs naar uwv.nl of 0800-8998787.`;

async function handleGeminiChat({ prompt, pageContext, apiKey, model }) {
  if (!apiKey) {
    return { error: 'Geen API-sleutel geconfigureerd. Stel deze in via Instellingen.' };
  }

  const selectedModel = model || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`;

  const userText = pageContext
    ? `Paginacontext van UWV-website:\n"""\n${pageContext}\n"""\n\nVraag van gebruiker: ${prompt}`
    : prompt;

  const body = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }]
    },
    contents: [
      { role: 'user', parts: [{ text: userText }] }
    ],
    generationConfig: {
      maxOutputTokens: 400,
      temperature: 0.6,
      topP: 0.9
    }
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err?.error?.message || `HTTP ${res.status}`;

      if (res.status === 401 || res.status === 400) {
        return { error: 'Ongeldige API-sleutel. Controleer uw sleutel in Instellingen.' };
      }
      if (res.status === 429) {
        return { error: 'Te veel verzoeken. Wacht even en probeer opnieuw.' };
      }
      return { error: `API-fout: ${msg}` };
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return { error: 'Geen antwoord ontvangen van Gemini.' };
    }

    return { text: text.trim() };

  } catch (e) {
    return { error: `Netwerkfout: ${e.message}` };
  }
}

// ── Stats ─────────────────────────────────────────────
async function handlePageScanned({ jargonCount, url }) {
  try {
    const stats = await chrome.storage.local.get(['pagesHelped', 'totalJargon']);
    await chrome.storage.local.set({
      pagesHelped: (stats.pagesHelped || 0) + 1,
      totalJargon: (stats.totalJargon || 0) + (jargonCount || 0)
    });
  } catch (_) {}
}

async function handleJargonClicked({ term }) {
  try {
    const stats = await chrome.storage.local.get('wordsTranslated');
    await chrome.storage.local.set({ wordsTranslated: (stats.wordsTranslated || 0) + 1 });
  } catch (_) {}
}

async function getAnalytics() {
  return chrome.storage.local.get(['pagesHelped', 'wordsTranslated', 'jargonClicks', 'installDate']);
}
