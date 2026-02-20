// UWV Form Helper - Formulier ondersteuning
console.log('📋 UWV Form Helper loaded');

// Formulier velden vertalingen
const FORM_FIELD_HELP = {
  // WW Aanvraag
  'arbeidsverhouding': {
    simple: 'Wat voor contract had je?',
    help: 'Kies: Loondienst (gewoon contract), ZZP, of Freelance',
    example: 'Bijvoorbeeld: Vast contract, tijdelijk contract, of eigen bedrijf'
  },
  'einddatum-arbeidsovereenkomst': {
    simple: 'Wanneer stopte je contract?',
    help: 'Datum van je laatste werkdag (niet opzegtermijn)',
    example: '01-02-2026 (dag dat je voor het laatst werkte)'
  },
  'reden-werkloosheid': {
    simple: 'Waarom ben je werkloos geworden?',
    help: 'Eerlijk zijn - dit bepaalt of je wachttijd krijgt',
    example: 'Ontslag door werkgever = geen wachttijd, zelf weggaan = wel wachttijd'
  },
  'arbeidsverleden': {
    simple: 'Waar heb je de afgelopen jaren gewerkt?',
    help: 'Alle werkgevers van de laatste 5 jaar',
    example: 'Begin met je laatste baan en werk terug in tijd'
  },
  'loongegevens': {
    simple: 'Hoeveel verdiende je brutto per maand?',
    help: 'Bedrag voor belasting en premies, inclusief vakantiegeld',
    example: '€3.500 per maand inclusief vakantiegeld'
  },
  
  // WIA Aanvraag
  'ziektegeschiedenis': {
    simple: 'Wat is er mis met je gezondheid?',
    help: 'Leg uit wat je beperkt in het werk, wees compleet',
    example: 'Rugpijn waardoor ik niet kan tillen, of depressie waardoor ik niet kan concentreren'
  },
  'behandelend-arts': {
    simple: 'Wie behandelt je ziekte?',
    help: 'Naam en adres van je huisarts, specialist of ziekenhuis',
    example: 'Dr. Jansen, Huisartsenpraktijk Centrum, Hoofdstraat 1 Amsterdam'
  },
  'medicijngebruik': {
    simple: 'Welke medicijnen slik je?',
    help: 'Alle medicijnen die invloed hebben op je werk',
    example: 'Pijnstillers, antidepressiva, bloeddrukverlagers'
  },
  'werkzaamheden': {
    simple: 'Wat deed je precies op je werk?',
    help: 'Beschrijf een normale werkdag: tillen, computerwerk, stress?',
    example: 'Zware dozen tillen, veel staan, deadlines, klantencontact'
  },
  'beperkingen': {
    simple: 'Wat kun je niet meer doen door je ziekte?',
    help: 'Concreet: hoeveel uur, hoeveel gewicht, welke bewegingen?',
    example: 'Kan maximaal 2 uur per dag werken, niet meer dan 5 kg tillen'
  },

  // Bijstand Aanvraag  
  'vermogen': {
    simple: 'Hoeveel geld heb je op de bank?',
    help: 'Alles: spaarrekening, aandelen, crypto, sieraden boven €500',
    example: '€1.200 spaarrekening + €300 op betaalrekening = €1.500 totaal'
  },
  'woonsituatie': {
    simple: 'Waar woon je en met wie?',
    help: 'Eigen huis, huur, bij ouders? Alleen of samen?',
    example: 'Huurhuis €800/maand, samen met partner en 2 kinderen'
  },
  'inkomsten-partner': {
    simple: 'Hoeveel verdient je partner?',
    help: 'Alle inkomsten: werk, uitkering, pensioen, alimentatie',
    example: '€2.100 netto loon + €150 kinderbijslag = €2.250 per maand'
  },
  'schulden': {
    simple: 'Hoeveel schuld heb je?',
    help: 'Alles: hypotheek, leningen, achterstanden, creditcard',
    example: '€15.000 studielening + €2.000 zorgverzekering achterstand'
  },

  // Algemene velden
  'burgerservicenummer': {
    simple: 'Je BSN nummer',
    help: '9 cijfers op je paspoort, ID-kaart of rijbewijs',
    example: '123456789 (geen streepjes of spaties)'
  },
  'iban-rekeningnummer': {
    simple: 'Je bankrekening voor uitbetaling',
    help: 'Nederlands bankrekeningnummer beginnend met NL',
    example: 'NL12ABNA0123456789'
  },
  'correspondentieadres': {
    simple: 'Waar wil je post ontvangen?',
    help: 'Meestal je woonadres, tenzij je tijdelijk ergens anders bent',
    example: 'Hoofdstraat 123, 1234AB Amsterdam'
  },
  'telefoonnummer': {
    simple: 'Je mobiele nummer',
    help: 'Nummer waar UWV je kan bereiken voor afspraken',
    example: '06-12345678 (geen spaties of streepjes)'
  }
};

// Error messages vertalingen
const ERROR_TRANSLATIONS = {
  'required': 'Dit veld is verplicht om in te vullen',
  'invalid-format': 'Het format is niet correct, zie het voorbeeld',
  'future-date': 'Deze datum ligt in de toekomst, dat kan niet kloppen',
  'invalid-bsn': 'BSN nummer klopt niet, controleer de 9 cijfers',
  'invalid-iban': 'Bankrekening nummer is niet geldig',
  'too-long': 'Te veel tekst, maak het korter en bondiger',
  'too-short': 'Te weinig informatie, geef meer details'
};

// Detect formulier velden en voeg hulp toe
function enhanceFormFields() {
  console.log('🔍 Scanning for form fields...');
  
  // Find all input, select, and textarea elements
  const formElements = document.querySelectorAll('input, select, textarea');
  
  formElements.forEach(element => {
    const fieldName = getFieldIdentifier(element);
    const helpInfo = FORM_FIELD_HELP[fieldName];
    
    if (helpInfo) {
      addFieldHelper(element, helpInfo);
    }
    
    // Add generic validation feedback
    addValidationHelper(element);
  });
}

// Get field identifier from various attributes
function getFieldIdentifier(element) {
  // Try different ways to identify the field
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
  element.parentNode.style.position = 'relative';
  
  // Insert help icon after the field
  element.parentNode.insertBefore(helpIcon, element.nextSibling);
  
  // Add click handler for detailed help
  helpIcon.addEventListener('click', (e) => {
    e.preventDefault();
    showFieldHelp(element, helpInfo, helpIcon);
  });
  
  // Add focus handler for subtle hint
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
  helpPopup.style.left = (rect.left - 200) + 'px';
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
  const existingHint = element.parentNode.querySelector('.uwv-field-hint');
  if (existingHint) return;
  
  const hintElement = document.createElement('div');
  hintElement.className = 'uwv-field-hint';
  hintElement.textContent = hint;
  
  element.parentNode.insertBefore(hintElement, element.nextSibling);
}

// Hide hint on blur  
function hideFieldHint(element) {
  const hint = element.parentNode.querySelector('.uwv-field-hint');
  if (hint) hint.remove();
}

// Add validation feedback
function addValidationHelper(element) {
  element.addEventListener('blur', () => {
    validateField(element);
  });
  
  element.addEventListener('input', () => {
    clearValidationError(element);
  });
}

// Validate field and show friendly errors
function validateField(element) {
  const value = element.value.trim();
  const fieldName = getFieldIdentifier(element);
  
  // Clear existing validation
  clearValidationError(element);
  
  let errorMessage = null;
  
  // Required field check
  if (element.required && !value) {
    errorMessage = ERROR_TRANSLATIONS['required'];
  }
  // BSN validation
  else if (fieldName.includes('bsn') && value && !isValidBSN(value)) {
    errorMessage = ERROR_TRANSLATIONS['invalid-bsn'];
  }
  // IBAN validation
  else if (fieldName.includes('iban') && value && !isValidIBAN(value)) {
    errorMessage = ERROR_TRANSLATIONS['invalid-iban'];
  }
  // Date validation
  else if (element.type === 'date' && value && new Date(value) > new Date()) {
    errorMessage = ERROR_TRANSLATIONS['future-date'];
  }
  
  if (errorMessage) {
    showValidationError(element, errorMessage);
  }
}

// Show validation error
function showValidationError(element, message) {
  const errorElement = document.createElement('div');
  errorElement.className = 'uwv-field-error';
  errorElement.textContent = message;
  
  element.classList.add('uwv-field-invalid');
  element.parentNode.insertBefore(errorElement, element.nextSibling);
}

// Clear validation error
function clearValidationError(element) {
  element.classList.remove('uwv-field-invalid');
  const error = element.parentNode.querySelector('.uwv-field-error');
  if (error) error.remove();
}

// BSN validation (simplified)
function isValidBSN(bsn) {
  const cleaned = bsn.replace(/\D/g, '');
  return cleaned.length === 9 && /^\d{9}$/.test(cleaned);
}

// IBAN validation (simplified)
function isValidIBAN(iban) {
  const cleaned = iban.replace(/\s/g, '');
  return cleaned.startsWith('NL') && cleaned.length === 18;
}

// Progress tracker for multi-step forms
function addFormProgress() {
  const form = document.querySelector('form');
  if (!form) return;
  
  const requiredFields = form.querySelectorAll('[required]');
  const filledFields = Array.from(requiredFields).filter(field => field.value.trim());
  
  const progress = Math.round((filledFields.length / requiredFields.length) * 100);
  
  // Show progress in helper button
  const helperButton = document.querySelector('.uwv-helper-button');
  if (helperButton && requiredFields.length > 0) {
    helperButton.innerHTML = `📋 Formulier ${progress}% compleet`;
  }
}

// Smart form completion suggestions
function addSmartSuggestions() {
  // Detect common patterns and suggest completion
  document.querySelectorAll('input[type="tel"], input[name*="telefoon"]').forEach(field => {
    field.addEventListener('input', () => {
      if (field.value.length === 10 && !field.value.startsWith('06')) {
        showFieldSuggestion(field, 'Nederlandse mobiele nummers beginnen meestal met 06');
      }
    });
  });
  
  document.querySelectorAll('input[name*="postcode"]').forEach(field => {
    field.addEventListener('input', () => {
      const value = field.value.replace(/\s/g, '');
      if (value.length === 6 && !/^\d{4}[A-Z]{2}$/.test(value.toUpperCase())) {
        showFieldSuggestion(field, 'Nederlandse postcodes: 4 cijfers + 2 letters (1234AB)');
      }
    });
  });
}

// Show field suggestion
function showFieldSuggestion(field, suggestion) {
  const existing = field.parentNode.querySelector('.uwv-field-suggestion');
  if (existing) existing.remove();
  
  const suggestionElement = document.createElement('div');
  suggestionElement.className = 'uwv-field-suggestion';
  suggestionElement.innerHTML = `💡 ${suggestion}`;
  
  field.parentNode.insertBefore(suggestionElement, field.nextSibling);
  
  setTimeout(() => suggestionElement.remove(), 5000);
}

// Initialize form helpers
function initFormHelpers() {
  console.log('📋 Initializing form helpers...');
  
  // Wait for forms to load
  setTimeout(() => {
    enhanceFormFields();
    addSmartSuggestions();
    
    // Update progress on field changes
    document.addEventListener('input', () => {
      setTimeout(addFormProgress, 100);
    });
    
    // Initial progress check
    addFormProgress();
    
  }, 1500);
}

// Export for use in content script
if (typeof module !== 'undefined') {
  module.exports = { initFormHelpers, FORM_FIELD_HELP };
}