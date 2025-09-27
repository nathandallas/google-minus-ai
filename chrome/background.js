// Manifest V3 - Non-blocking approach
chrome.webRequest.onBeforeRequest.addListener(
  function(details) {
    // We can't block/redirect without webRequestBlocking permission
    // But we can still log and use content scripts more aggressively
    const url = new URL(details.url);
    
    if (url.hostname.includes('google.') && url.pathname.includes('/search')) {
      const searchParams = new URLSearchParams(url.search);
      const query = searchParams.get('q');
      
      if (query && !query.includes('-ai') && !url.search.includes('udm=14')) {
        console.log('Detected search without -ai:', query);
        
        // Send message to content script to handle this search
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
          if (tabs[0]) {
            chrome.tabs.sendMessage(tabs[0].id, {
              action: 'modifySearch',
              originalQuery: query
            });
          }
        });
      }
    }
  },
  { 
    urls: [
      "https://www.google.com/search*",
      "https://www.google.com/*/search*"
    ] 
  }
  // Note: No ["blocking"] parameter since we don't have webRequestBlocking
);

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'redirectSearch') {
    // Content script can ask us to redirect
    chrome.tabs.update(sender.tab.id, { url: request.newUrl });
  }
});