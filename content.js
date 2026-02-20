// UWV Plain Language Helper - Content Script
console.log('🚀 UWV Plain Language Helper geactiveerd');

// UWV jargon dictionary met vertalingen - UITGEBREID
const UWV_JARGON = {
  // Werkloosheid
  'inkomstenverzekering': {
    simple: 'geld dat je krijgt als je werkloos bent',
    action: 'Aanvragen binnen 1 week na ontslag bij je gemeente'
  },
  'ww-uitkering': {
    simple: 'werkloosheidsgeld', 
    action: 'Meld je binnen 1 week werkloos op UWV.nl'
  },
  'wachtgeld': {
    simple: 'uitkering voor ambtenaren die werkloos worden',
    action: 'Automatisch via je werkgever, geen aanvraag nodig'
  },
  'bovenwettelijke uitkering': {
    simple: 'extra geld bovenop WW van je werkgever',
    action: 'Check je arbeidscontract of cao-regeling'
  },

  // Bijstand & Participatie
  'participatiewet': {
    simple: 'wet die bepaalt wie hulp krijgt bij werk zoeken',
    action: 'Ga naar je gemeente voor intake gesprek'
  },
  'bijstandsuitkering': {
    simple: 'geld van gemeente als laatste vangnet',
    action: 'Aanvragen bij gemeente na afwijzing WW'
  },
  'sociale recherche': {
    simple: 'gemeente controleert of je geen fraude pleegt',
    action: 'Bewaar alle bonnetjes en documenten'
  },
  'tegenprestatie': {
    simple: 'werk dat je moet doen voor je uitkering',
    action: 'Verplicht meedoen, anders korting uitkering'
  },

  // Ziekte & Arbeidsongeschiktheid  
  'arbeidsgeschiktheid': {
    simple: 'of je nog kunt werken met je ziekte/beperking',
    action: 'UWV bepaalt dit via medisch onderzoek'
  },
  'wia-uitkering': {
    simple: 'geld als je niet meer volledig kunt werken door ziekte',
    action: 'Aanvragen bij UWV na 2 jaar ziektewet'
  },
  'ziektewet': {
    simple: 'je loon doorbetaling als je ziek bent (eerste 2 jaar)',
    action: 'Je werkgever betaalt dit, niet UWV'
  },
  'wao-uitkering': {
    simple: 'oude regeling voor arbeidsongeschikten (voor 2006)',
    action: 'Wordt automatisch omgezet naar WIA'
  },
  'arbeidsgeschiktheidsonderzoek': {
    simple: 'medische keuring of je nog kunt werken',
    action: 'Verplicht meewerken, anders geen uitkering'
  },
  'functionele mogelijkheden': {
    simple: 'wat je nog wel kunt doen met je beperking',
    action: 'UWV bepaalt dit, belangrijk voor uitkering'
  },

  // Werk & Solliciteren
  'reïntegratie': {
    simple: 'hulp om weer aan het werk te komen',
    action: 'Verplichte trajecten via UWV of gemeente'
  },
  'sollicitatieplicht': {
    simple: 'je moet actief naar werk zoeken',
    action: 'Bewijs dat je solliciteert, anders geen uitkering'
  },
  'passende arbeid': {
    simple: 'werk dat bij je opleiding en ervaring past',
    action: 'Na 6 maanden ook lager niveau accepteren'
  },
  'arbeidsmarktperspectief': {
    simple: 'hoe groot de kans is dat je werk vindt',
    action: 'UWV bepaalt dit voor je regio en beroep'
  },
  'individuele inzetbaarheid': {
    simple: 'hoe goed jouw kansen zijn op de arbeidsmarkt',
    action: 'Bepaalt welke hulp je krijgt'
  },

  // Procedures & Regelgeving
  'bezwaarschrift': {
    simple: 'officiële klacht tegen UWV beslissing',
    action: 'Indienen binnen 6 weken na besluit'
  },
  'beroepschrift': {
    simple: 'naar rechter als bezwaar wordt afgewezen',
    action: 'Indienen binnen 6 weken na bezwaarbeslissing'
  },
  'beschikking': {
    simple: 'officieel besluit van UWV over je aanvraag',
    action: 'Goed lezen - hier staan je rechten en plichten'
  },
  'herziening': {
    simple: 'UWV kijkt opnieuw naar je situatie',
    action: 'Kan leiden tot meer of minder uitkering'
  },
  'inkomensverklaring': {
    simple: 'formulier over je inkomsten',
    action: 'Eerlijk invullen, UWV controleert dit'
  },

  // Termijnen & Periodes
  'uitkeringsperiode': {
    simple: 'hoe lang je uitkering krijgt',
    action: 'Afhankelijk van je arbeidsverleden'
  },
  'wachttijd': {
    simple: 'periode zonder uitkering aan het begin',
    action: 'Meestal bij ontslag op eigen verzoek'
  },
  'opbouwperiode': {
    simple: 'tijd dat je gewerkt hebt voor uitkeringsrecht',
    action: 'Minimaal 26 weken in laatste 36 weken'
  },
  'referteperiode': {
    simple: 'periode waar UWV naar kijkt voor je recht',
    action: 'Meestal laatste 36 weken voor aanvraag'
  },

  // Bedragen & Berekening
  'dagloon': {
    simple: 'je gemiddelde loon per dag',
    action: 'Basis voor berekening uitkering'
  },
  'uitkeringspercentage': {
    simple: 'hoeveel procent van je loon je krijgt',
    action: '75% eerste 2 maanden, daarna 70%'
  },
  'minimum jeugdloon': {
    simple: 'laagste loon voor jongeren onder 23',
    action: 'Bepaalt hoogte van je uitkering'
  },
  'vakantiegeld': {
    simple: 'extra geld in mei (8% van uitkering)',
    action: 'Krijg je automatisch, geen aanvraag'
  },

  // Sancties & Verplichtingen
  'maatregel': {
    simple: 'straf in vorm van korting op uitkering',
    action: 'Voorkomen door afspraken na te komen'
  },
  'opschorting': {
    simple: 'uitkering wordt tijdelijk stopgezet',
    action: 'Meestal tot je weer meewerkt'
  },
  'terugvordering': {
    simple: 'je moet geld terugbetalen aan UWV',
    action: 'Komt door fout in aangifte of fraude'
  },
  'controle-onderzoek': {
    simple: 'UWV checkt of je nog recht hebt op uitkering',
    action: 'Eerlijk meewerken, documenten aanleveren'
  }
};

// Detecteer jargon in tekst
function detectJargon(text) {
  const found = [];
  const lowerText = text.toLowerCase();
  
  Object.keys(UWV_JARGON).forEach(term => {
    if (lowerText.includes(term)) {
      found.push({
        term: term,
        translation: UWV_JARGON[term]
      });
    }
  });
  
  return found;
}

// Maak tooltip voor jargon
function createTooltip(term, translation) {
  const tooltip = document.createElement('div');
  tooltip.className = 'uwv-tooltip';
  tooltip.innerHTML = `
    <div class="uwv-tooltip-content">
      <strong>"${term}"</strong> betekent:<br>
      ${translation.simple}<br><br>
      <em>💡 Wat nu? ${translation.action}</em>
    </div>
  `;
  return tooltip;
}

// Highlight jargon op de pagina
function highlightJargon() {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  const textNodes = [];
  let node;
  while (node = walker.nextNode()) {
    if (node.parentNode.tagName !== 'SCRIPT' && node.parentNode.tagName !== 'STYLE') {
      textNodes.push(node);
    }
  }

  textNodes.forEach(textNode => {
    const text = textNode.textContent;
    const jargonFound = detectJargon(text);
    
    if (jargonFound.length > 0) {
      let newHTML = text;
      
      jargonFound.forEach(({term, translation}) => {
        const regex = new RegExp(`\\b${term}\\b`, 'gi');
        newHTML = newHTML.replace(regex, 
          `<span class="uwv-jargon-highlight" data-term="${term}">${term}</span>`
        );
      });
      
      if (newHTML !== text) {
        const wrapper = document.createElement('span');
        wrapper.innerHTML = newHTML;
        textNode.parentNode.replaceChild(wrapper, textNode);
      }
    }
  });

  // Add click handlers
  document.querySelectorAll('.uwv-jargon-highlight').forEach(el => {
    el.addEventListener('click', function(e) {
      e.preventDefault();
      const term = this.dataset.term;
      const translation = UWV_JARGON[term];
      
      // Remove existing tooltips
      document.querySelectorAll('.uwv-tooltip').forEach(t => t.remove());
      
      // Create new tooltip
      const tooltip = createTooltip(term, translation);
      document.body.appendChild(tooltip);
      
      const rect = this.getBoundingClientRect();
      tooltip.style.left = rect.left + 'px';
      tooltip.style.top = (rect.bottom + 10) + 'px';
      
      // Auto-hide after 5 seconds
      setTimeout(() => tooltip.remove(), 5000);
      
      // Track usage
      chrome.runtime.sendMessage({
        type: 'JARGON_CLICKED',
        term: term,
        url: window.location.href
      });
    });
  });
}

// Maak floating helper button
function createHelperButton() {
  const button = document.createElement('div');
  button.className = 'uwv-helper-button';
  button.innerHTML = '🔍 UWV Helper';
  button.title = 'Klik voor uitleg van deze pagina';
  
  button.addEventListener('click', function() {
    explainCurrentPage();
  });
  
  document.body.appendChild(button);
}

// Verklaar hele pagina
function explainCurrentPage() {
  const pageContent = document.body.innerText;
  const jargonFound = detectJargon(pageContent);
  
  if (jargonFound.length === 0) {
    showPageExplanation('Deze pagina bevat geen complexe UWV-termen. 👍');
    return;
  }
  
  let explanation = `📋 <strong>Deze pagina uitgelegd:</strong><br><br>`;
  
  jargonFound.forEach(({term, translation}) => {
    explanation += `<strong>"${term}"</strong> = ${translation.simple}<br>`;
    explanation += `💡 <em>${translation.action}</em><br><br>`;
  });
  
  explanation += `<div class="uwv-next-steps">
    <strong>🎯 Wat zijn je volgende stappen?</strong><br>
    1. Lees de pagina nogmaals met deze uitleg<br>
    2. Klik op gemarkeerde woorden voor meer info<br>
    3. Heb je nog vragen? Bel UWV: 0800 - 899 8787
  </div>`;
  
  showPageExplanation(explanation);
}

// Toon pagina uitleg
function showPageExplanation(content) {
  // Remove existing explanation
  document.querySelectorAll('.uwv-page-explanation').forEach(e => e.remove());
  
  const modal = document.createElement('div');
  modal.className = 'uwv-page-explanation';
  modal.innerHTML = `
    <div class="uwv-modal-content">
      <span class="uwv-close">&times;</span>
      <div class="uwv-explanation-content">
        ${content}
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Close handler
  modal.querySelector('.uwv-close').addEventListener('click', () => {
    modal.remove();
  });
  
  // Click outside to close
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

// Initialize when page loads
function init() {
  // Only run on UWV pages
  if (!window.location.hostname.includes('uwv.nl')) {
    return;
  }
  
  console.log('🎯 Scanning UWV page for jargon...');
  
  // Wait for page to load completely
  setTimeout(() => {
    highlightJargon();
    createHelperButton();
    
    // Initialize form helpers if forms are present
    if (document.querySelector('form')) {
      console.log('📋 Forms detected, initializing form helpers...');
      initFormHelpers();
    }
    
    // Track page view
    chrome.runtime.sendMessage({
      type: 'PAGE_SCANNED',
      url: window.location.href,
      jargonCount: Object.keys(UWV_JARGON).filter(term => 
        document.body.innerText.toLowerCase().includes(term)
      ).length,
      hasForm: !!document.querySelector('form')
    });
  }, 1000);
}

// Form Helper Integration
function initFormHelpers() {
  // Enhanced form field help
  enhanceFormFields();
  addSmartSuggestions();
  
  // Update progress on field changes
  document.addEventListener('input', () => {
    setTimeout(addFormProgress, 100);
  });
  
  // Initial progress check
  addFormProgress();
}

// Formulier velden vertalingen
const FORM_FIELD_HELP = {
  // WW Aanvraag
  'arbeidsverhouding': {
    simple: 'Wat voor contract had je?',
    help: 'Kies: Loondienst (gewoon contract), ZZP, of Freelance',
    example: 'Bijvoorbeeld: Vast contract, tijdelijk contract, of eigen bedrijf'
  },
  'einddatum': {
    simple: 'Wanneer stopte je contract?',
    help: 'Datum van je laatste werkdag (niet opzegtermijn)',
    example: '01-02-2026 (dag dat je voor het laatst werkte)'
  },
  'reden': {
    simple: 'Waarom ben je werkloos geworden?',
    help: 'Eerlijk zijn - dit bepaalt of je wachttijd krijgt',
    example: 'Ontslag door werkgever = geen wachttijd, zelf weggaan = wel wachttijd'
  },
  'loon': {
    simple: 'Hoeveel verdiende je brutto per maand?',
    help: 'Bedrag voor belasting en premies, inclusief vakantiegeld',
    example: '€3.500 per maand inclusief vakantiegeld'
  },
  'burgerservicenummer': {
    simple: 'Je BSN nummer',
    help: '9 cijfers op je paspoort, ID-kaart of rijbewijs',
    example: '123456789 (geen streepjes of spaties)'
  },
  'iban': {
    simple: 'Je bankrekening voor uitbetaling',
    help: 'Nederlands bankrekeningnummer beginnend met NL',
    example: 'NL12ABNA0123456789'
  },
  'telefoon': {
    simple: 'Je mobiele nummer',
    help: 'Nummer waar UWV je kan bereiken voor afspraken',
    example: '06-12345678 (geen spaties of streepjes)'
  },
  'adres': {
    simple: 'Waar wil je post ontvangen?',
    help: 'Meestal je woonadres, tenzij je tijdelijk ergens anders bent',
    example: 'Hoofdstraat 123, 1234AB Amsterdam'
  }
};

// Enhanced form field detection and help
function enhanceFormFields() {
  console.log('🔍 Scanning for form fields...');
  
  const formElements = document.querySelectorAll('input, select, textarea');
  
  formElements.forEach(element => {
    const fieldName = getFieldIdentifier(element);
    
    // Check if we have help for this field
    Object.keys(FORM_FIELD_HELP).forEach(helpKey => {
      if (fieldName.toLowerCase().includes(helpKey.toLowerCase())) {
        addFieldHelper(element, FORM_FIELD_HELP[helpKey]);
      }
    });
    
    // Add validation helper
    addValidationHelper(element);
  });
}

// Get field identifier from various attributes
function getFieldIdentifier(element) {
  return element.name || 
         element.id || 
         element.getAttribute('data-field') ||
         element.className.toLowerCase() ||
         element.placeholder?.toLowerCase() ||
         '';
}

// Add helper tooltip to form field
function addFieldHelper(element, helpInfo) {
  // Create help icon
  const helpIcon = document.createElement('span');
  helpIcon.className = 'uwv-field-help-icon';
  helpIcon.innerHTML = '❓';
  helpIcon.title = 'Klik voor uitleg';
  
  // Position help icon
  element.style.position = 'relative';
  if (element.parentNode) {
    element.parentNode.style.position = 'relative';
    element.parentNode.insertBefore(helpIcon, element.nextSibling);
  }
  
  // Add click handler for detailed help
  helpIcon.addEventListener('click', (e) => {
    e.preventDefault();
    showFieldHelp(element, helpInfo, helpIcon);
  });
  
  // Add focus/blur handlers for hints
  element.addEventListener('focus', () => {
    showFieldHint(element, helpInfo.simple);
  });
  
  element.addEventListener('blur', () => {
    hideFieldHint(element);
  });
}

// Show detailed field help
function showFieldHelp(element, helpInfo, helpIcon) {
  // Remove existing help
  document.querySelectorAll('.uwv-field-help-popup').forEach(p => p.remove());
  
  const helpPopup = document.createElement('div');
  helpPopup.className = 'uwv-field-help-popup';
  helpPopup.innerHTML = `
    <div class="uwv-field-help-content">
      <h4>${helpInfo.simple}</h4>
      <p><strong>💡 Uitleg:</strong> ${helpInfo.help}</p>
      <p><strong>📝 Voorbeeld:</strong> ${helpInfo.example}</p>
      <button class="uwv-help-close">Sluiten</button>
    </div>
  `;
  
  document.body.appendChild(helpPopup);
  
  // Position popup
  const rect = helpIcon.getBoundingClientRect();
  helpPopup.style.left = Math.max(10, rect.left - 200) + 'px';
  helpPopup.style.top = (rect.bottom + 10) + 'px';
  
  // Close handler
  helpPopup.querySelector('.uwv-help-close').addEventListener('click', () => {
    helpPopup.remove();
  });
  
  // Auto-close after 10 seconds
  setTimeout(() => helpPopup.remove(), 10000);
  
  // Track usage
  chrome.runtime.sendMessage({
    type: 'FORM_HELP_USED',
    field: getFieldIdentifier(element),
    url: window.location.href
  });
}

// Show subtle hint on focus
function showFieldHint(element, hint) {
  const existingHint = element.parentNode?.querySelector('.uwv-field-hint');
  if (existingHint || !element.parentNode) return;
  
  const hintElement = document.createElement('div');
  hintElement.className = 'uwv-field-hint';
  hintElement.textContent = hint;
  
  element.parentNode.insertBefore(hintElement, element.nextSibling);
}

// Hide hint on blur  
function hideFieldHint(element) {
  const hint = element.parentNode?.querySelector('.uwv-field-hint');
  if (hint) hint.remove();
}

// Add validation feedback
function addValidationHelper(element) {
  element.addEventListener('blur', () => {
    validateField(element);
  });
}

// Simple field validation
function validateField(element) {
  const value = element.value.trim();
  const fieldName = getFieldIdentifier(element);
  
  if (element.required && !value) {
    showValidationError(element, 'Dit veld is verplicht om in te vullen');
  } else if (fieldName.includes('bsn') && value && value.replace(/\D/g, '').length !== 9) {
    showValidationError(element, 'BSN moet 9 cijfers zijn');
  } else if (fieldName.includes('iban') && value && !value.toUpperCase().startsWith('NL')) {
    showValidationError(element, 'Nederlandse rekening begint met NL');
  }
}

// Show validation error
function showValidationError(element, message) {
  // Remove existing error
  const existing = element.parentNode?.querySelector('.uwv-field-error');
  if (existing) existing.remove();
  
  const errorElement = document.createElement('div');
  errorElement.className = 'uwv-field-error';
  errorElement.textContent = message;
  
  element.classList.add('uwv-field-invalid');
  if (element.parentNode) {
    element.parentNode.insertBefore(errorElement, element.nextSibling);
  }
}

// Form progress tracker
function addFormProgress() {
  const form = document.querySelector('form');
  if (!form) return;
  
  const requiredFields = form.querySelectorAll('[required]');
  const filledFields = Array.from(requiredFields).filter(field => field.value.trim());
  
  if (requiredFields.length > 0) {
    const progress = Math.round((filledFields.length / requiredFields.length) * 100);
    
    // Update helper button with progress
    const helperButton = document.querySelector('.uwv-helper-button');
    if (helperButton) {
      helperButton.innerHTML = `📋 Formulier ${progress}% compleet`;
      
      if (progress === 100) {
        helperButton.style.background = 'linear-gradient(135deg, #00b894 0%, #00a085 100%)';
        helperButton.innerHTML = '✅ Formulier compleet!';
      }
    }
  }
}

// Smart suggestions
function addSmartSuggestions() {
  // Phone number suggestions
  document.querySelectorAll('input[type="tel"], input[name*="telefoon"]').forEach(field => {
    field.addEventListener('input', () => {
      const value = field.value.replace(/\D/g, '');
      if (value.length === 10 && !value.startsWith('06')) {
        showFieldSuggestion(field, 'Nederlandse mobiele nummers beginnen meestal met 06');
      }
    });
  });
  
  // Postcode suggestions
  document.querySelectorAll('input[name*="postcode"]').forEach(field => {
    field.addEventListener('input', () => {
      const value = field.value.replace(/\s/g, '');
      if (value.length === 6 && !/^\d{4}[A-Z]{2}$/i.test(value)) {
        showFieldSuggestion(field, 'Nederlandse postcodes: 4 cijfers + 2 letters (1234AB)');
      }
    });
  });
}

// Show field suggestion
function showFieldSuggestion(field, suggestion) {
  const existing = field.parentNode?.querySelector('.uwv-field-suggestion');
  if (existing) existing.remove();
  
  const suggestionElement = document.createElement('div');
  suggestionElement.className = 'uwv-field-suggestion';
  suggestionElement.innerHTML = `💡 ${suggestion}`;
  
  if (field.parentNode) {
    field.parentNode.insertBefore(suggestionElement, field.nextSibling);
  }
  
  setTimeout(() => suggestionElement.remove(), 5000);
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}