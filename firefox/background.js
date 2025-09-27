// Firefox Manifest V2 background script
(function () {
  "use strict";

  // Use Firefox's preferred browser API if available, fallback to chrome
  const browserAPI = typeof browser !== "undefined" ? browser : chrome;

  console.log("Google Minus AI: Background script loaded");

  browserAPI.webRequest.onBeforeRequest.addListener(
    function (details) {
      // Only process main document requests
      if (details.type === "main_frame") {
        const url = new URL(details.url);

        // Check if this is a Google search URL
        if (url.hostname.includes("google.") && url.pathname.includes("/search")) {
          const searchParams = new URLSearchParams(url.search);
          const query = searchParams.get("q");

          // If it's a search with a query and doesn't already have AI disabled
          if (query && !query.includes("-ai") && !url.search.includes("udm=14")) {
            console.log("Adding -ai to search query:", query);

            // Add -ai to the query and set udm=14
            searchParams.set("q", query + " -ai");
            searchParams.set("udm", "14");

            const newUrl = `${url.origin}${url.pathname}?${searchParams.toString()}`;
            return { redirectUrl: newUrl };
          }
        }
      }
    },
    {
      urls: ["https://www.google.com/search*", "https://www.google.com/*/search*"],
    },
    ["blocking"]
  );
})();
