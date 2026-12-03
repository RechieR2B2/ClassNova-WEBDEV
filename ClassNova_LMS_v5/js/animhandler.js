/* =========================================================
   ClassNova LMS v3 - Theme Persistence, Accent & Toast Handler
   ========================================================= */

(function initAppearance() {
  const savedTheme = localStorage.getItem('cn_theme') || 'light';
  const savedAccent = localStorage.getItem('cn_accent') || '#0d9488';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.documentElement.style.setProperty('--accent', savedAccent);
})();

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('cn_theme', next);
  updateThemeLabels();
  if (typeof renderPerformanceCharts === 'function') {
    renderPerformanceCharts();
  }
}

function setAccentColor(colorHex) {
  document.documentElement.style.setProperty('--accent', colorHex);
  localStorage.setItem('cn_accent', colorHex);
  showToast('Theme accent color updated.');
  if (typeof renderPerformanceCharts === 'function') {
    renderPerformanceCharts();
  }
}

function updateThemeLabels() {
  const isDark = (document.documentElement.getAttribute('data-theme') || 'light') === 'dark';
  document.querySelectorAll('.theme-label').forEach(el => {
    el.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  });
}

function showToast(message) {
  let toast = document.getElementById('cnToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'cnToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', () => {
  updateThemeLabels();
  document.querySelectorAll('.btn, .nav-item').forEach(el => {
    el.addEventListener('mouseenter', function () {
      this.classList.add('bounceanim');
      this.addEventListener('animationend', () => this.classList.remove('bounceanim'), { once: true });
    });
  });
});
