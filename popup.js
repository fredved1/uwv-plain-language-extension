// UWV Plain Language Helper - Popup Script

document.addEventListener('DOMContentLoaded', async function() {
  console.log('🚀 UWV Helper popup loaded');

  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  // Check if we're on UWV site
  if (!tab.url.includes('uwv.nl')) {
    showError('Deze extensie werkt alleen op UWV.nl websites');
    return;
  }

  // Load stats and initialize
  await loadStats();
  setupEventListeners();
  analyzeCurrentPage();
});

// Show error state
function showError(message) {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('main-content').style.display = 'none';
  document.getElementById('error-content').style.display = 'block';
  document.getElementById('error-message').textContent = message;
}

// Show main content
function showMainContent() {
  document.getElementById('loading').style.display = 'none';
  document.getElementById('error-content').style.display = 'none';
  document.getElementById('main-content').style.display = 'block';
}

// Load usage statistics
async function loadStats() {
  try {
    const stats = await chrome.storage.local.get([
      'pagesHelped', 
      'wordsTranslated',
      'formHelpsUsed',
      'totalJargonFound'
    ]);
    
    document.getElementById('pages-helped').textContent = stats.pagesHelped || 0;
    document.getElementById('words-translated').textContent = stats.wordsTranslated || 0;
    document.getElementById('form-helps').textContent = stats.formHelpsUsed || 0;
  } catch (error) {
    console.error('Error loading stats:', error);
  }
}

// Analyze current page for jargon
async function analyzeCurrentPage() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Inject content script and analyze
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: countJargonOnPage
    });
    
    // Get result via message
    chrome.tabs.sendMessage(tab.id, { type: 'GET_JARGON_COUNT' }, (response) => {
      if (response && response.count !== undefined) {
        document.getElementById('jargon-count').textContent = response.count;
        showMainContent();
      } else {
        showMainContent();
      }
    });
    
  } catch (error) {
    console.error('Error analyzing page:', error);
    showMainContent();
  }
}

// Function to inject into page context
function countJargonOnPage() {
  const UWV_JARGON = [
    'inkomstenverzekering', 'ww-uitkering', 'participatiewet', 
    'arbeidsgeschiktheid', 'wia-uitkering', 'ziektewet', 
    'reïntegratie', 'sollicitatieplicht'
  ];
  
  const pageText = document.body.innerText.toLowerCase();
  let count = 0;
  
  UWV_JARGON.forEach(term => {
    if (pageText.includes(term)) {
      count++;
    }
  });
  
  return count;
}

// Setup event listeners
function setupEventListeners() {
  // Explain page button
  document.getElementById('explain-page').addEventListener('click', async () => {
    const button = document.getElementById('explain-page');
    button.textContent = '⏳ Uitleg genereren...';
    button.disabled = true;
    
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { type: 'EXPLAIN_PAGE' });
      
      // Update stats
      await incrementStat('pagesHelped');
      
      // If forms are present, also track form interaction
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { type: 'HAS_FORMS' }, (response) => {
        if (response && response.hasForms) {
          incrementStat('formsInteracted');
        }
      });
      await loadStats();
      
      // Close popup after action
      setTimeout(() => window.close(), 500);
    } catch (error) {
      console.error('Error explaining page:', error);
      button.textContent = '❌ Fout opgetreden';
      setTimeout(() => {
        button.textContent = '📋 Leg deze pagina uit';
        button.disabled = false;
      }, 2000);
    }
  });

  // Highlight jargon button
  document.getElementById('highlight-jargon').addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { type: 'HIGHLIGHT_JARGON' });
      window.close();
    } catch (error) {
      console.error('Error highlighting jargon:', error);
    }
  });

  // Toggle helper button
  document.getElementById('toggle-helper').addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_HELPER' });
      window.close();
    } catch (error) {
      console.error('Error toggling helper:', error);
    }
  });

  // Retry button
  document.getElementById('retry-btn').addEventListener('click', () => {
    location.reload();
  });
}

// Increment usage statistics
async function incrementStat(statName) {
  try {
    const result = await chrome.storage.local.get(statName);
    const currentValue = result[statName] || 0;
    await chrome.storage.local.set({ [statName]: currentValue + 1 });
  } catch (error) {
    console.error('Error updating stats:', error);
  }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'POPUP_UPDATE_STATS') {
    loadStats();
  }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    document.getElementById('explain-page').click();
  } else if (event.key === 'h') {
    document.getElementById('highlight-jargon').click();
  } else if (event.key === 't') {
    document.getElementById('toggle-helper').click();
  }
});

// Track popup usage
chrome.storage.local.get('popupOpens').then(result => {
  const count = (result.popupOpens || 0) + 1;
  chrome.storage.local.set({ popupOpens: count });
});