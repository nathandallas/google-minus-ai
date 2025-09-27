(function () {
  "use strict";

  console.log("Google Search Minus AI loaded");

  function removeAI() {
    // Remove main AI overview
    const aiOverview = document.querySelector(".MUlh8e");
    if (aiOverview) {
      console.log("Removing AI overview");
      aiOverview.remove();
    }

    // Remove AI response sections
    const aiSections = document.querySelectorAll(".L1AAkb, .XTYjQe");
    aiSections.forEach(section => {
      section.remove();
    });

    // Remove AI buttons
    document.querySelectorAll("button").forEach(button => {
      const text = button.textContent || "";
      if (text.includes("Generate AI overview") || text.includes("Ask a follow-up")) {
        button.remove();
      }
    });
  }

  // Run when page loads
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(removeAI, 1000);
    });
  } else {
    setTimeout(removeAI, 1000);
  }

  // Watch for new AI content
  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.addedNodes.length > 0) {
        setTimeout(removeAI, 500);
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
})();
