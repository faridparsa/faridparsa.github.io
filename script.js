(() => {
  const STORAGE_KEY = 'theme';
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {
      // Ignore storage errors in private browsing modes
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (toggleBtn) {
      const isDark = theme === 'dark';
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      toggleBtn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  applyTheme(getPreferredTheme());

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (_) {
        // Ignore storage errors
      }
    });
  }

  // Graceful headshot fallback: show photo if headshot.jpg exists, otherwise show monogram placeholder
  const headshotImg = document.getElementById('headshot-img');
  const headshotPlaceholder = document.getElementById('headshot-placeholder');

  if (headshotImg && headshotPlaceholder) {
    const showPhoto = () => {
      headshotImg.hidden = false;
      headshotPlaceholder.hidden = true;
    };
    const showFallback = () => {
      headshotImg.hidden = true;
      headshotPlaceholder.hidden = false;
    };

    headshotImg.addEventListener('load', showPhoto);
    headshotImg.addEventListener('error', showFallback);

    if (headshotImg.complete) {
      if (headshotImg.naturalWidth > 0) {
        showPhoto();
      } else {
        showFallback();
      }
    }
  }
})();
