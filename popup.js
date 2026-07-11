// UWV Helper AI - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

  setupTabs();
  setupChat(geminiApiKey, geminiModel);
  setupPagePanel();
  setupSettings(geminiApiKey, geminiModel);

  // Show API key warning banner in chat if not configured
  if (!geminiApiKey) {
    showNoKeyBanner();
  }
});

// ── Tabs ──────────────────────────────────────────────
function setupTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const id = tab.dataset.tab;
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`panel-${id}`).classList.add('active');
    });
  });
}

// ── No API key banner ─────────────────────────────────
function showNoKeyBanner() {
  const banner = document.createElement('div');
  banner.className = 'no-key-banner';
  banner.innerHTML = `
    ⚠️ Geen API-sleutel ingesteld.
    <a id="go-settings">Instellen →</a>
  `;
  document.getElementById('panel-chat').insertBefore(
    banner,
    document.getElementById('chips')
  );
  document.getElementById('go-settings').addEventListener('click', () => {
    document.querySelector('[data-tab="settings"]').click();
  });
}

// ── Chat ──────────────────────────────────────────────
function setupChat(apiKey, model) {
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');
  const messagesEl = document.getElementById('messages');
  let chipsVisible = true;

  // Quick chips
  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.q;
      sendMessage();
    });
  });

  sendBtn.addEventListener('click', sendMessage);

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 80) + 'px';
  });

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

    if (!geminiApiKey) {
      addBotMsg('Stel eerst een Gemini API-sleutel in via de tab ⚙️ Instellingen.');
      document.querySelector('[data-tab="settings"]').click();
      return;
    }

    addUserMsg(text);
    input.value = '';
    input.style.height = 'auto';

    if (chipsVisible) {
      document.getElementById('chips').style.display = 'none';
      chipsVisible = false;
    }

    sendBtn.disabled = true;
    const typingId = showTyping();

    try {
      // Optionally get page context
      let pageContext = '';
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab.url && tab.url.includes('uwv.nl')) {
          const result = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => document.body.innerText.slice(0, 1500)
          });
          pageContext = result[0]?.result || '';
        }
      } catch (_) {}

      const response = await chrome.runtime.sendMessage({
        type: 'GEMINI_CHAT',
        prompt: text,
        pageContext,
        apiKey: geminiApiKey,
        model: geminiModel || 'gemini-2.0-flash'
      });

      removeEl(typingId);

      if (response.error) {
        addBotMsg(`❌ ${response.error}`);
      } else {
        addBotMsg(response.text);
      }
    } catch (e) {
      removeEl(typingId);
      addBotMsg('Er is een fout opgetreden. Controleer uw API-sleutel en probeer opnieuw.');
    }

    sendBtn.disabled = false;
    input.focus();
  }

  function addUserMsg(text) {
    const el = document.createElement('div');
    el.className = 'msg user';
    el.innerHTML = `
      <div class="msg-avatar">👤</div>
      <div class="msg-bubble">${escHtml(text).replace(/\n/g, '<br>')}</div>
    `;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addBotMsg(text) {
    const el = document.createElement('div');
    el.className = 'msg bot';
    el.innerHTML = `
      <div class="msg-avatar">🏛️</div>
      <div class="msg-bubble">${formatMsg(text)}</div>
    `;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const id = 'typing-' + Date.now();
    const el = document.createElement('div');
    el.className = 'msg bot';
    el.id = id;
    el.innerHTML = `
      <div class="msg-avatar">🏛️</div>
      <div class="msg-bubble">
        <div class="typing-dots">
          <div class="dot"></div><div class="dot"></div><div class="dot"></div>
        </div>
      </div>
    `;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return id;
  }
}

// ── Pagina ────────────────────────────────────────────
async function setupPagePanel() {
  const body = document.getElementById('page-body');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab.url || !tab.url.includes('uwv.nl')) {
    body.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏛️</div>
        <h3>Geen UWV-pagina</h3>
        <p>Ga naar <strong>uwv.nl</strong> voor pagina-analyse en jargon-detectie.<br>De AI-chat is overal beschikbaar.</p>
      </div>
    `;
    return;
  }

  // Inject and get jargon
  let jargon = [];
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: collectPageJargon
    });
    jargon = results[0]?.result || [];
  } catch (_) {}

  const count = jargon.length;

  body.innerHTML = `
    <div class="card">
      <div class="card-header">Pagina-analyse</div>
      <div class="stat-row">
        <div class="stat-number">${count}</div>
        <div class="stat-info">
          <h3>${count} jargon-term${count !== 1 ? 'en' : ''} gevonden</h3>
          <p>${tab.url.replace('https://', '').split('/').slice(0,2).join('/')}</p>
        </div>
      </div>
      <div class="btn-group">
        <button class="btn-uwv" id="btn-ai-explain">✨ AI-uitleg van deze pagina</button>
        <button class="btn-outline" id="btn-highlight">🔍 Markeer jargon opnieuw</button>
      </div>
    </div>

    ${count > 0 ? `
    <div class="card">
      <div class="card-header">Gevonden termen</div>
      <div class="jargon-list">
        ${jargon.slice(0, 10).map(item => `
          <div class="jargon-item">
            <div class="jargon-term">${escHtml(item.term)}</div>
            <div class="jargon-def">${escHtml(item.simple)}</div>
          </div>
        `).join('')}
        ${count > 10 ? `<div class="jargon-item jargon-def">+${count - 10} meer termen…</div>` : ''}
      </div>
    </div>
    ` : ''}
  `;

  document.getElementById('btn-ai-explain')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-ai-explain');
    btn.textContent = '⏳ Even geduld…';
    btn.disabled = true;

    const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

    if (!geminiApiKey) {
      document.querySelector('[data-tab="settings"]').click();
      return;
    }

    let pageText = '';
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.body.innerText.slice(0, 2500)
      });
      pageText = results[0]?.result || '';
    } catch (_) {}

    const response = await chrome.runtime.sendMessage({
      type: 'GEMINI_CHAT',
      prompt: `Leg deze UWV-pagina uit in maximaal 5 duidelijke zinnen. Wat is de kern? Wat moet de burger doen?\n\n---\n${pageText}`,
      pageContext: '',
      apiKey: geminiApiKey,
      model: geminiModel || 'gemini-2.0-flash'
    });

    chrome.tabs.sendMessage(tab.id, {
      type: 'SHOW_AI_PANEL',
      text: response.text || response.error || 'Geen antwoord ontvangen.'
    });

    window.close();
  });

  document.getElementById('btn-highlight')?.addEventListener('click', () => {
    chrome.tabs.sendMessage(tab.id, { type: 'HIGHLIGHT_JARGON' });
    window.close();
  });
}

// Runs in page context — returns found jargon
function collectPageJargon() {
  const JARGON = {
    'inkomstenverzekering': 'geld dat je krijgt als je werkloos bent',
    'ww-uitkering': 'werkloosheidsgeld van UWV',
    'wachtgeld': 'uitkering voor ambtenaren die werkloos worden',
    'participatiewet': 'wet voor hulp bij werk zoeken',
    'bijstandsuitkering': 'geld van gemeente als laatste vangnet',
    'sociale recherche': 'gemeente controleert op fraude',
    'tegenprestatie': 'werk doen voor je uitkering',
    'arbeidsgeschiktheid': 'of je nog kunt werken met ziekte',
    'wia-uitkering': 'geld als je niet meer volledig kunt werken',
    'ziektewet': 'loondoorbetaling bij ziekte (eerste 2 jaar)',
    'arbeidsgeschiktheidsonderzoek': 'medische keuring of je nog kunt werken',
    'functionele mogelijkheden': 'wat je nog wel kunt doen met je beperking',
    'reïntegratie': 'hulp om weer aan het werk te komen',
    'sollicitatieplicht': 'verplicht actief naar werk zoeken',
    'passende arbeid': 'werk dat bij je opleiding en ervaring past',
    'arbeidsmarktperspectief': 'hoe groot de kans is dat je werk vindt',
    'bezwaarschrift': 'officiële klacht tegen UWV beslissing',
    'beroepschrift': 'naar rechter als bezwaar wordt afgewezen',
    'beschikking': 'officieel besluit van UWV over je aanvraag',
    'herziening': 'UWV kijkt opnieuw naar je situatie',
    'inkomensverklaring': 'formulier over je inkomsten',
    'uitkeringsperiode': 'hoe lang je uitkering duurt',
    'wachttijd': 'periode zonder uitkering aan het begin',
    'opbouwperiode': 'tijd dat je gewerkt hebt voor uitkeringsrecht',
    'referteperiode': 'periode waar UWV naar kijkt voor je recht',
    'dagloon': 'gemiddeld loon per dag (basis voor uitkering)',
    'uitkeringspercentage': 'hoeveel procent van je loon je krijgt',
    'maatregel': 'straf in vorm van korting op uitkering',
    'opschorting': 'uitkering tijdelijk stopgezet',
    'terugvordering': 'geld terugbetalen aan UWV',
    'bovenwettelijke uitkering': 'extra geld bovenop WW van werkgever',
    'individuele inzetbaarheid': 'je persoonlijke kansen op de arbeidsmarkt'
  };

  const text = document.body.innerText.toLowerCase();
  return Object.entries(JARGON)
    .filter(([term]) => text.includes(term))
    .map(([term, simple]) => ({ term, simple }));
}

// ── Settings ──────────────────────────────────────────
async function setupSettings(apiKey, model) {
  const keyInput = document.getElementById('api-key');
  const modelSelect = document.getElementById('model-select');

  if (apiKey) keyInput.value = apiKey;
  if (model) modelSelect.value = model;

  document.getElementById('get-key-link').addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://aistudio.google.com/app/apikey' });
  });

  document.getElementById('save-settings').addEventListener('click', async () => {
    const key = keyInput.value.trim();
    const selectedModel = modelSelect.value;

    if (!key) {
      showToast('Vul een API-sleutel in.', false);
      return;
    }

    await chrome.storage.local.set({ geminiApiKey: key, geminiModel: selectedModel });
    showToast('✓ Instellingen opgeslagen!', true);

    // Remove no-key banner if present
    document.querySelector('.no-key-banner')?.remove();
  });

  function showToast(msg, ok) {
    const el = document.getElementById('save-toast');
    el.textContent = msg;
    el.className = `toast ${ok ? 'ok' : 'err'}`;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 2500);
  }
}

// ── Helpers ───────────────────────────────────────────
function escHtml(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatMsg(text) {
  // Bold **text**, newlines → <br>
  return escHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function removeEl(id) {
  document.getElementById(id)?.remove();
}
