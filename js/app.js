// Wire up the top bar and start on the home screen.
(() => {
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    if (document.body.classList.contains('playing') && !confirm('Leave this game? It won\'t be saved.')) return;
    document.body.classList.remove('playing');
    // stop any running game by re-rendering; running games notice their stage is gone
    document.dispatchEvent(new CustomEvent('mindgym:leave'));
    Screens[b.dataset.go]();
    window.scrollTo(0, 0);
  }));

  // Offline + "Add to home screen" support when served over http(s) (not when opened as a file).
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  Screens.home();
})();
