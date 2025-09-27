// Enhanced content script that can modify the URL
(function () {
  "use strict";

  console.log("Google Minus AI: Content script loaded");

  // Function to modify the current URL if needed
  function modifyURLIfNeeded() {
    const url = new URL(window.location.href);
    const searchParams = new URLSearchParams(url.search);
    const query = searchParams.get("q");

    if (query && !query.includes("-ai") && !url.search.includes("udm=14")) {
      console.log("Modifying URL to add -ai to query:", query);

      searchParams.set("q", query + " -ai");
      searchParams.set("udm", "14");

      const newUrl = `${url.origin}${url.pathname}?${searchParams.toString()}`;

      // Ask background script to redirect
      chrome.runtime.sendMessage({
        action: "redirectSearch",
        newUrl: newUrl,
      });

      return true;
    }
    return false;
  }

  // Function to remove AI elements from the page
  function removeAIElements() {
    // ... (same AI removal code as before)
    const aiSelectors = [
      "[data-ai-feature]",
      ".ai-response",
      "#ai-answer",
      ".MUlh8e",
      ".L1AAkb",
      ".XTYjQe",
      ".HDBRye",
      '[aria-label*="AI"]',
      '[class*="ai" i]',
      '[data-entity-type="ai"]',
      '[jsname*="ai" i]',
      ".L1B1je",
      ".ai-insights",
      ".generated-answer",
      '[data-init*="ai"]',
      "[data-ai]",
      ".GeminiAnswer",
      ".AIResponse",
    ];

    aiSelectors.forEach(selector => {
      try {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => element.remove());
      } catch (error) {
        // Silent fail
      }
    });

    // Remove AI-related text
    const aiTextPatterns = [
      "Ask a follow-up",
      "Generate AI overview",
      "AI-powered",
      "Search with AI",
      "Ask AI",
      "Gemini",
      "Follow-up",
      "Generate",
    ];

    document.querySelectorAll("*").forEach(element => {
      const text = element.textContent || "";
      if (aiTextPatterns.some(pattern => text.includes(pattern))) {
        element.remove();
      }
    });
  }

  // Try to modify URL on page load
  if (modifyURLIfNeeded()) {
    console.log("URL modified successfully");
  } else {
    console.log("URL already has AI disabled or no query found");
  }

  // Remove any existing AI elements
  removeAIElements();

  // Set up MutationObserver for dynamic content
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      if (mutation.addedNodes.length > 0) {
        setTimeout(removeAIElements, 100);
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "modifySearch") {
      console.log("Received request to modify search:", request.originalQuery);
      modifyURLIfNeeded();
    }
  });
})();
