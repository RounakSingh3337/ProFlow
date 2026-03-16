// ProFlow — Background Service Worker

let blockedSites = [];
let blockerEnabled = false;

// Load state on startup
chrome.storage.local.get(['proflow'], (result) => {
  if (result.proflow) {
    blockerEnabled = result.proflow.blockerEnabled || false;
    blockedSites = result.proflow.blockedSites || [];
    updateBlockingRules();
  }
});

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'UPDATE_BLOCKER') {
    blockerEnabled = msg.enabled;
    blockedSites = msg.sites;
    updateBlockingRules();
  }
});

function updateBlockingRules() {
  // Remove all existing dynamic rules
  chrome.declarativeNetRequest.getDynamicRules((existing) => {
    const existingIds = existing.map(r => r.id);

    const newRules = blockerEnabled
      ? blockedSites.map((site, i) => ({
          id: i + 1,
          priority: 1,
          action: { type: 'block' },
          condition: {
            urlFilter: `*://*.${site}/*`,
            resourceTypes: ['main_frame']
          }
        }))
      : [];

    chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existingIds,
      addRules: newRules
    }, () => {
      if (chrome.runtime.lastError) {
        console.warn('Rule update error:', chrome.runtime.lastError);
      }
    });
  });
}
