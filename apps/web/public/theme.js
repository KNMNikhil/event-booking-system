/* global window, document */
// Runs before the page paints, so a dark-theme visitor never sees a white flash.
try {
  var saved = localStorage.getItem('ebs.theme');
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = saved || (prefersDark ? 'dark' : 'light');
} catch {
  document.documentElement.dataset.theme = 'light';
}
