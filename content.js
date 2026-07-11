// UWV Helper AI - Content Script
console.log('🏛️ UWV Helper AI geactiveerd');

// ── Dictionary ────────────────────────────────────────
const UWV_JARGON = {
  'inkomstenverzekering': {
    simple: 'geld dat je krijgt als je werkloos bent',
    action: 'Aanvragen binnen 1 week na ontslag via Mijn UWV'
  },
  'ww-uitkering': {
    simple: 'werkloosheidsgeld van UWV',
    action: 'Meld je binnen 1 week werkloos op uwv.nl'
  },
  'wachtgeld': {
    simple: 'uitkering voor ambtenaren die werkloos worden',
    action: 'Wordt automatisch via je werkgever geregeld'
  },
  'bovenwettelijke uitkering': {
    simple: 'extra geld bovenop WW van je werkgever',
    action: 'Check je arbeidscontract of cao-regeling'
  },
  'participatiewet': {
    simple: 'wet die bepaalt wie hulp krijgt bij werk zoeken',
    action: 'Ga naar je gemeente voor een intakegesprek'
  },
  'bijstandsuitkering': {
    simple: 'geld van de gemeente als laatste vangnet',
    action: 'Aanvragen bij gemeente na afwijzing WW'
  },
  'sociale recherche': {
    simple: 'gemeente controleert of je geen fraude pleegt',
    action: 'Bewaar alle bonnen en documenten'
  },
  'tegenprestatie': {
    simple: 'vrijwilligerswerk doen in ruil voor je uitkering',
    action: 'Verplicht meedoen, anders korting op uitkering'
  },
  'arbeidsgeschiktheid': {
    simple: 'of je nog kunt werken met je ziekte of beperking',
    action: 'UWV bepaalt dit via een medisch onderzoek'
  },
  'wia-uitkering': {
    simple: 'geld als je niet meer volledig kunt werken door ziekte',
    action: 'Aanvragen bij UWV na 2 jaar ziektewet'
  },
  'ziektewet': {
    simple: 'loondoorbetaling als je ziek bent (eerste 2 jaar)',
    action: 'Je werkgever betaalt dit — niet UWV'
  },
  'arbeidsgeschiktheidsonderzoek': {
    simple: 'medische keuring of je nog kunt werken',
    action: 'Verplicht meewerken, anders geen uitkering'
  },
  'functionele mogelijkheden': {
    simple: 'wat je nog wél kunt doen met je beperking',
    action: 'UWV stelt dit vast — het bepaalt je uitkering'
  },
  'reïntegratie': {
    simple: 'begeleiding om weer aan het werk te komen',
    action: 'Verplichte trajecten via UWV of gemeente'
  },
  'sollicitatieplicht': {
    simple: 'je bent verplicht actief naar werk te zoeken',
    action: 'Bewijs je sollicitaties — anders geen uitkering'
  },
  'passende arbeid': {
    simple: 'werk dat past bij je opleiding en ervaring',
    action: 'Na 6 maanden ook lager werk accepteren'
  },
  'arbeidsmarktperspectief': {
    simple: 'hoe groot de kans is dat je werk vindt',
    action: 'UWV bepaalt dit voor jouw regio en beroep'
  },
  'individuele inzetbaarheid': {
    simple: 'hoe goed jouw kansen zijn op de arbeidsmarkt',
    action: 'Bepaalt welke hulp je van UWV krijgt'
  },
  'bezwaarschrift': {
    simple: 'officiële klacht tegen een beslissing van UWV',
    action: 'Indienen binnen 6 weken na het besluit'
  },
  'beroepschrift': {
    simple: 'naar de rechter als je bezwaar wordt afgewezen',
    action: 'Indienen binnen 6 weken na bezwaarbeslissing'
  },
  'beschikking': {
    simple: 'officieel besluit van UWV over je aanvraag',
    action: 'Goed lezen — hier staan je rechten en plichten'
  },
  'herziening': {
    simple: 'UWV kijkt opnieuw naar je situatie',
    action: 'Kan leiden tot meer of minder uitkering'
  },
  'inkomensverklaring': {
    simple: 'formulier met je inkomsten voor UWV',
    action: 'Eerlijk invullen — UWV controleert dit'
  },
  'uitkeringsperiode': {
    simple: 'hoe lang je een uitkering ontvangt',
    action: 'Afhankelijk van je arbeidsverleden'
  },
  'wachttijd': {
    simple: 'periode zonder uitkering aan het begin',
    action: 'Komt voor bij ontslag op eigen verzoek'
  },
  'opbouwperiode': {
    simple: 'periode dat je hebt gewerkt voor uitkeringsrecht',
    action: 'Minimaal 26 weken in de laatste 36 weken'
  },
  'referteperiode': {
    simple: 'periode waar UWV naar kijkt voor je aanvraag',
    action: 'Meestal de laatste 36 weken voor aanvraag'
  },
  'dagloon': {
    simple: 'je gemiddelde loon per dag',
    action: 'Basis voor berekening van je uitkering'
  },
  'uitkeringspercentage': {
    simple: 'hoeveel procent van je loon je krijgt',
    action: '75% eerste 2 maanden, daarna 70%'
  },
  'maatregel': {
    simple: 'straf: korting op je uitkering',
    action: 'Voorkom dit door alle afspraken na te komen'
  },
  'opschorting': {
    simple: 'je uitkering wordt tijdelijk stopgezet',
    action: 'Herstel samenwerking om uitkering te hervatten'
  },
  'terugvordering': {
    simple: 'je moet geld terugbetalen aan UWV',
    action: 'Vraag een betalingsregeling als je het niet kunt'
  },
  'controle-onderzoek': {
    simple: 'UWV checkt of je nog recht hebt op uitkering',
    action: 'Eerlijk meewerken en documenten aanleveren'
  }
};

// ── Jargon highlighting ───────────────────────────────
function highlightJargon() {
  // Avoid re-highlighting
  if (document.body.dataset.uwvHighlighted) return;
  document.body.dataset.uwvHighlighted = '1';

  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const tag = node.parentNode?.tagName?.toUpperCase();
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT'].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }
        if (node.parentNode?.closest?.('.uwv-panel, .uwv-tooltip-el')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const nodes = [];
  let node;
  while ((node = walker.nextNode())) nodes.push(node);

  nodes.forEach(textNode => {
    const text = textNode.textContent;
    const lower = text.toLowerCase();
    const matches = Object.keys(UWV_JARGON).filter(t => lower.includes(t));
    if (!matches.length) return;

    let html = text;
    matches.forEach(term => {
      const re = new RegExp(`(${escapeRegex(term)})`, 'gi');
      html = html.replace(re, `<mark class="uwv-hl" data-term="${term}">$1</mark>`);
    });

    if (html !== text) {
      const span = document.createElement('span');
      span.innerHTML = html;
      textNode.parentNode.replaceChild(span, textNode);
    }
  });

  // Click handlers on highlights
  document.querySelectorAll('.uwv-hl').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      showTooltip(el);

      chrome.runtime.sendMessage({
        type: 'JARGON_CLICKED',
        term: el.dataset.term,
        url: location.href
      });
    });
  });
}

// ── Tooltip ───────────────────────────────────────────
let activeTooltip = null;

function showTooltip(el) {
  closeTooltip();

  const term = el.dataset.term;
  const info = UWV_JARGON[term];
  if (!info) return;

  const tip = document.createElement('div');
  tip.className = 'uwv-tooltip-el';
  tip.innerHTML = `
    <div class="uwv-tip-header">
      <span class="uwv-tip-term">${escHtml(term)}</span>
      <button class="uwv-tip-close">✕</button>
    </div>
    <div class="uwv-tip-body">
      <p class="uwv-tip-simple">${escHtml(info.simple)}</p>
      <p class="uwv-tip-action">💡 ${escHtml(info.action)}</p>
    </div>
    <div class="uwv-tip-footer">
      <button class="uwv-tip-ai-btn">✨ Vraag AI om meer uitleg</button>
    </div>
  `;

  document.body.appendChild(tip);
  activeTooltip = tip;

  // Position
  const rect = el.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  let top = rect.bottom + window.scrollY + 8;
  let left = rect.left + window.scrollX;

  // Keep within viewport
  if (left + tipRect.width > window.innerWidth - 16) {
    left = window.innerWidth - tipRect.width - 16;
  }
  if (left < 8) left = 8;

  tip.style.top = top + 'px';
  tip.style.left = left + 'px';

  // Close button
  tip.querySelector('.uwv-tip-close').addEventListener('click', closeTooltip);

  // AI button
  tip.querySelector('.uwv-tip-ai-btn').addEventListener('click', async () => {
    const btn = tip.querySelector('.uwv-tip-ai-btn');
    btn.textContent = '⏳ Even geduld…';
    btn.disabled = true;

    const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

    if (!geminiApiKey) {
      showPanel(`Stel een Gemini API-sleutel in via de extensie-popup (⚙️ Instellingen).`);
      closeTooltip();
      return;
    }

    const response = await chrome.runtime.sendMessage({
      type: 'GEMINI_CHAT',
      prompt: `Leg de term "${term}" uit in het UWV-context. Wat betekent dit voor een gewone burger? Wat moet diegene concreet doen?`,
      pageContext: '',
      apiKey: geminiApiKey,
      model: geminiModel || 'gemini-2.0-flash'
    });

    closeTooltip();
    showPanel(response.text || response.error, term);
  });
}

function closeTooltip() {
  if (activeTooltip) {
    activeTooltip.remove();
    activeTooltip = null;
  }
}

// Close tooltip on outside click
document.addEventListener('click', e => {
  if (activeTooltip && !activeTooltip.contains(e.target)) {
    closeTooltip();
  }
});

// ── AI Side Panel ─────────────────────────────────────
let panelEl = null;

function showPanel(text, title = '') {
  closePanel();

  panelEl = document.createElement('div');
  panelEl.className = 'uwv-panel';
  panelEl.innerHTML = `
    <div class="uwv-panel-header">
      <span>🏛️ UWV Helper AI${title ? ' — ' + escHtml(title) : ''}</span>
      <button class="uwv-panel-close">✕</button>
    </div>
    <div class="uwv-panel-body">
      <div class="uwv-panel-text">${formatText(text)}</div>
    </div>
    <div class="uwv-panel-footer">
      <span>Gegenereerd door Google Gemini</span>
    </div>
  `;

  document.body.appendChild(panelEl);

  panelEl.querySelector('.uwv-panel-close').addEventListener('click', closePanel);

  // Animate in
  requestAnimationFrame(() => panelEl.classList.add('uwv-panel-open'));
}

function closePanel() {
  if (panelEl) {
    panelEl.classList.remove('uwv-panel-open');
    setTimeout(() => { panelEl?.remove(); panelEl = null; }, 300);
  }
}

// ── Floating button ───────────────────────────────────
function createFab() {
  const existing = document.getElementById('uwv-fab');
  if (existing) return;

  const fab = document.createElement('button');
  fab.id = 'uwv-fab';
  fab.className = 'uwv-fab';
  fab.title = 'UWV Helper AI — leg pagina uit';
  fab.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
    <span>AI Uitleg</span>
  `;

  document.body.appendChild(fab);

  fab.addEventListener('click', async () => {
    const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

    if (!geminiApiKey) {
      showPanel('Stel eerst een Gemini API-sleutel in via de extensie-popup (klik op het UWV Helper icoon in de balk, dan ⚙️ Instellingen).');
      return;
    }

    fab.classList.add('uwv-fab-loading');
    fab.querySelector('span').textContent = 'Laden…';

    const pageText = document.body.innerText.slice(0, 2500);

    const response = await chrome.runtime.sendMessage({
      type: 'GEMINI_CHAT',
      prompt: `Leg deze UWV-pagina uit in maximaal 5 duidelijke zinnen. Wat is de kern van de boodschap? Wat moet de burger doen?`,
      pageContext: pageText,
      apiKey: geminiApiKey,
      model: geminiModel || 'gemini-2.0-flash'
    });

    fab.classList.remove('uwv-fab-loading');
    fab.querySelector('span').textContent = 'AI Uitleg';

    showPanel(response.text || response.error, 'Samenvatting pagina');
  });
}

// ── Message listener ──────────────────────────────────
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  switch (msg.type) {
    case 'HIGHLIGHT_JARGON':
      delete document.body.dataset.uwvHighlighted;
      highlightJargon();
      break;

    case 'SHOW_AI_PANEL':
      showPanel(msg.text);
      break;

    case 'EXPLAIN_SELECTION':
      explainSelection(msg.text);
      break;

    case 'GET_JARGON_COUNT': {
      const text = document.body.innerText.toLowerCase();
      const count = Object.keys(UWV_JARGON).filter(t => text.includes(t)).length;
      sendResponse({ count });
      break;
    }
  }
});

async function explainSelection(selectedText) {
  const { geminiApiKey, geminiModel } = await chrome.storage.local.get(['geminiApiKey', 'geminiModel']);

  if (!geminiApiKey) {
    showPanel('Stel eerst een API-sleutel in via de extensie-popup.');
    return;
  }

  showPanel('⏳ Even geduld…');

  const response = await chrome.runtime.sendMessage({
    type: 'GEMINI_CHAT',
    prompt: `Leg de volgende UWV-tekst uit in gewone taal: "${selectedText}"`,
    pageContext: '',
    apiKey: geminiApiKey,
    model: geminiModel || 'gemini-2.0-flash'
  });

  closePanel();
  showPanel(response.text || response.error, 'Geselecteerde tekst');
}

// ── Helpers ───────────────────────────────────────────
function escHtml(str) {
  return (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatText(text) {
  return escHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
}

// ── Init ──────────────────────────────────────────────
function init() {
  if (!location.hostname.includes('uwv.nl')) return;

  setTimeout(() => {
    highlightJargon();
    createFab();

    const text = document.body.innerText.toLowerCase();
    const jargonCount = Object.keys(UWV_JARGON).filter(t => text.includes(t)).length;

    chrome.runtime.sendMessage({
      type: 'PAGE_SCANNED',
      url: location.href,
      jargonCount
    });
  }, 800);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
