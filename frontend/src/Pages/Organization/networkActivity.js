// Counts the fetch() requests that are currently in flight so a page can tell
// when "everything has finished loading". It only counts; it never changes a
// request or its response. Installed once, on first import.
let inFlight = 0;

if (typeof window !== "undefined" && typeof window.fetch === "function" && !window.__fetchActivityCounter) {
  const originalFetch = window.fetch.bind(window);
  window.__fetchActivityCounter = true;
  window.fetch = (...args) => {
    inFlight += 1;
    return originalFetch(...args).finally(() => {
      inFlight -= 1;
    });
  };
}

export const getInFlightRequests = () => inFlight;
