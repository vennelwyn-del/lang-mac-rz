/* ==========================================================================
   THEME MANAGER: LIGHT (PEARL GLOW) & DARK (OCEAN DEPTHS)
   ========================================================================== */

(function () {
  var STORAGE_KEY = 'lm_theme';

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme, persist) {
    var safeTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', safeTheme);

    var metaTheme = document.getElementById('metaThemeColor');
    if (metaTheme) {
      metaTheme.setAttribute('content', safeTheme === 'dark' ? '#05275E' : '#FAF6F0');
    }

    var icon = document.getElementById('themeToggleIcon');
    var text = document.getElementById('themeToggleText');
    var btn = document.getElementById('themeToggleBtn');
    var drawerLabel = document.getElementById('drawerThemeLabel');

    if (icon) icon.textContent = safeTheme === 'dark' ? '☀' : '☾';
    if (text) {
      var isShort = text.getAttribute('data-short') === 'true';
      text.textContent = isShort
        ? (safeTheme === 'dark' ? 'Sáng' : 'Tối')
        : (safeTheme === 'dark' ? 'Chế độ Sáng' : 'Chế độ Tối');
    }
    if (btn) btn.setAttribute('aria-pressed', String(safeTheme === 'dark'));
    if (drawerLabel) {
      drawerLabel.textContent =
        safeTheme === 'dark'
          ? '☀ Chuyển sang Giao diện Sáng'
          : '☾ Chuyển sang Giao diện Tối';
    }

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, safeTheme);
      } catch (e) {}
    }
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || 'light';
    var next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(getPreferredTheme(), false);

    var mainBtn = document.getElementById('themeToggleBtn');
    var drawerBtn = document.getElementById('drawerThemeBtn');

    if (mainBtn) mainBtn.addEventListener('click', toggleTheme);
    if (drawerBtn) drawerBtn.addEventListener('click', toggleTheme);
  });

  window.ThemeManager = {
    apply: applyTheme,
    toggle: toggleTheme
  };
})();