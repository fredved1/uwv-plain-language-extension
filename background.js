// UWV Plain Language Helper - Background Service Worker

console.log('🚀 UWV Helper background script loaded');

// Install/update handling
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('📦 Extension installed/updated:', details.reason);
  
  // Initialize storage
  await chrome.storage.local.set({
    pagesHelped: 0,
    wordsTranslated: 0,
    jargonClicks: 0,
    formHelpsUsed: 0,
    fieldsExplained: 0,
    formsCompleted: 0,
    installDate: Date.now(),
    version: '2.0.0'
  });

  // Show welcome notification
  if (details.reason === 'install') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: '🎉 UWV Helper geïnstalleerd!',
      message: 'Ga naar UWV.nl om te beginnen met begrijpelijkere overheid.'
    });
  }
});

// Handle messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('📨 Background received message:', message.type);

  switch (message.type) {
    case 'PAGE_SCANNED':
      handlePageScanned(message);
      break;
      
    case 'JARGON_CLICKED':
      handleJargonClicked(message);
      break;
      
    case 'FORM_HELP_USED':
      handleFormHelpUsed(message);
      break;
      
    case 'GET_JARGON_COUNT':
      // This will be handled by content script
      break;
      
    default:
      console.warn('Unknown message type:', message.type);
  }
});

// Handle page scanning
async function handlePageScanned(data) {
  try {
    // Update statistics
    const stats = await chrome.storage.local.get([
      'pagesHelped', 
      'totalJargonFound'
    ]);
    
    const newStats = {
      pagesHelped: (stats.pagesHelped || 0) + 1,
      totalJargonFound: (stats.totalJargonFound || 0) + data.jargonCount
    };
    
    await chrome.storage.local.set(newStats);
    
    // Track usage patterns
    await trackUsage('page_scanned', {
      url: data.url,
      jargonCount: data.jargonCount,
      timestamp: Date.now()
    });
    
    console.log(`📊 Page scanned: ${data.jargonCount} jargon terms found`);
    
  } catch (error) {
    console.error('Error handling page scan:', error);
  }
}

// Handle jargon clicks
async function handleJargonClicked(data) {
  try {
    // Update click statistics
    const stats = await chrome.storage.local.get(['jargonClicks', 'wordsTranslated']);
    
    const newStats = {
      jargonClicks: (stats.jargonClicks || 0) + 1,
      wordsTranslated: (stats.wordsTranslated || 0) + 1
    };
    
    await chrome.storage.local.set(newStats);
    
    // Track which terms are most clicked
    await trackUsage('jargon_clicked', {
      term: data.term,
      url: data.url,
      timestamp: Date.now()
    });
    
    console.log(`👆 Jargon clicked: ${data.term}`);
    
  } catch (error) {
    console.error('Error handling jargon click:', error);
  }
}

// Handle form help usage
async function handleFormHelpUsed(data) {
  try {
    // Update form help statistics
    const stats = await chrome.storage.local.get(['formHelpsUsed', 'fieldsExplained']);
    
    const newStats = {
      formHelpsUsed: (stats.formHelpsUsed || 0) + 1,
      fieldsExplained: (stats.fieldsExplained || 0) + 1
    };
    
    await chrome.storage.local.set(newStats);
    
    // Track which form fields need most help
    await trackUsage('form_help_used', {
      field: data.field,
      url: data.url,
      timestamp: Date.now()
    });
    
    console.log(`📋 Form help used: ${data.field}`);
    
  } catch (error) {
    console.error('Error handling form help usage:', error);
  }
}

// Track usage patterns for analytics
async function trackUsage(eventType, data) {
  try {
    const usageData = await chrome.storage.local.get('usageData') || { usageData: [] };
    const events = usageData.usageData || [];
    
    // Add new event
    events.push({
      type: eventType,
      data: data,
      timestamp: Date.now()
    });
    
    // Keep only last 1000 events to prevent storage bloat
    if (events.length > 1000) {
      events.splice(0, events.length - 1000);
    }
    
    await chrome.storage.local.set({ usageData: events });
    
  } catch (error) {
    console.error('Error tracking usage:', error);
  }
}

// Badge management
async function updateBadge(tabId, jargonCount) {
  if (jargonCount > 0) {
    chrome.action.setBadgeText({
      text: jargonCount.toString(),
      tabId: tabId
    });
    chrome.action.setBadgeBackgroundColor({
      color: '#667eea',
      tabId: tabId
    });
  } else {
    chrome.action.setBadgeText({
      text: '',
      tabId: tabId
    });
  }
}

// Tab update handling
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('uwv.nl')) {
    console.log('📄 UWV page loaded, ready for analysis');
    
    // Reset badge
    chrome.action.setBadgeText({
      text: '...',
      tabId: tabId
    });
  }
});

// Context menu (right-click) integration
chrome.contextMenus.create({
  id: 'explain-selection',
  title: '🔍 Leg "%s" uit (UWV Helper)',
  contexts: ['selection'],
  documentUrlPatterns: ['*://*.uwv.nl/*']
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'explain-selection') {
    // Send selected text to content script for explanation
    chrome.tabs.sendMessage(tab.id, {
      type: 'EXPLAIN_SELECTION',
      text: info.selectionText
    });
  }
});

// Periodic cleanup of old data
chrome.alarms.create('cleanup', { periodInMinutes: 60 * 24 }); // Daily

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'cleanup') {
    console.log('🧹 Running daily cleanup');
    
    try {
      const data = await chrome.storage.local.get('usageData');
      const events = data.usageData || [];
      
      // Remove events older than 30 days
      const cutoff = Date.now() - (30 * 24 * 60 * 60 * 1000);
      const filtered = events.filter(event => event.timestamp > cutoff);
      
      await chrome.storage.local.set({ usageData: filtered });
      
      console.log(`📊 Cleaned up ${events.length - filtered.length} old usage events`);
      
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }
});

// Export analytics data (for Thomas's reporting)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_ANALYTICS') {
    getAnalyticsData().then(data => {
      sendResponse(data);
    });
    return true; // Keep message channel open for async response
  }
});

async function getAnalyticsData() {
  try {
    const [stats, usageData] = await Promise.all([
      chrome.storage.local.get(['pagesHelped', 'wordsTranslated', 'jargonClicks', 'installDate']),
      chrome.storage.local.get('usageData')
    ]);
    
    const events = usageData.usageData || [];
    
    // Most clicked terms
    const termClicks = events
      .filter(e => e.type === 'jargon_clicked')
      .reduce((acc, event) => {
        acc[event.data.term] = (acc[event.data.term] || 0) + 1;
        return acc;
      }, {});
    
    const mostClickedTerms = Object.entries(termClicks)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);
    
    return {
      stats: {
        pagesHelped: stats.pagesHelped || 0,
        wordsTranslated: stats.wordsTranslated || 0,
        jargonClicks: stats.jargonClicks || 0,
        daysActive: Math.floor((Date.now() - (stats.installDate || Date.now())) / (24 * 60 * 60 * 1000))
      },
      mostClickedTerms,
      totalEvents: events.length
    };
    
  } catch (error) {
    console.error('Error getting analytics:', error);
    return null;
  }
}