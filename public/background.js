// Aethon Background Service Worker
// Minimal — just ensures the extension is ready for both Chrome and Firefox

chrome.action?.onClicked?.addListener(() => {
  // Popup opens automatically via manifest action.default_popup
  // This listener is a no-op but ensures compatibility
});

// Firefox compatibility: browser.action fallback
if (typeof browser !== 'undefined' && browser.action) {
  browser.action.onClicked.addListener(() => {});
}
