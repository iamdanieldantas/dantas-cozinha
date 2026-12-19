/** Keep the existing PWA scope under the GitHub Pages project path. */
export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () =>
      navigator.serviceWorker
        .register(new URL('sw.js', document.baseURI))
        .catch(() => {}),
    );
  }
}
