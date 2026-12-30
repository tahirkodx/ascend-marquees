/* Light and dark mode for the Ascend Marquees demo */
(function () {
var api = (function () {
if (window.__ascendTheme) return window.__ascendTheme;
var root = document.documentElement, KEY = 'ascendTheme';
var F = 'invert(1) hue-rotate(180deg)';
var css = 'html[data-theme="dark"]{filter:' + F + ';background:#FAF7F1}' +
  'html[data-theme="dark"] [data-dk]{filter:' + F + '}' +
  'html[data-theme="dark"] [data-dk] [data-dk]{filter:none}' +
  'html[data-theme="dark"] img:not([data-dk] img),html[data-theme="dark"] video:not([data-dk] video),html[data-theme="dark"] iframe{filter:' + F + '}' +
  'html[data-theme="dark"] *:not([data-dk]):not([data-dk] *){box-shadow:none !important;text-shadow:none !important}' +
  'html[data-theme="dark"] [data-dkv]:not([data-dk] [data-dkv]){background-color:rgba(255,255,255,.55) !important}' +
  '.at-sun{display:none}html[data-theme="dark"] .at-sun{display:inline}html[data-theme="dark"] .at-moon{display:none}' +
  '@media (prefers-reduced-motion:no-preference){html.at-fade,html.at-fade body{transition:filter .35s ease,background-color .35s ease}}';
function ensureCss() {
  if (document.getElementById('ascend-dark-css')) return;
  var st = document.createElement('style'); st.id = 'ascend-dark-css'; st.textContent = css;
  (document.head || root).appendChild(st);
}
function isDark() { return root.getAttribute('data-theme') === 'dark'; }
function lum(c) {
  var m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 1;
  var p = m[1].split(',').map(parseFloat);
  if (p.length > 3 && p[3] < 0.55) return 1;
  return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
}
function veil(el) {
  var m = /rgba\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor || ''); if (!m) return false;
  var p = m[1].split(',').map(parseFloat);
  return p.length > 3 && p[3] >= 0.12 && p[3] < 0.55 && (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255 < 0.32;
}
function keep(el) {
  var cs = getComputedStyle(el), bi = cs.backgroundImage || '';
  if (bi.indexOf('url(') >= 0) return true;
  if (lum(cs.backgroundColor) < 0.32) { var r = el.getBoundingClientRect(); return r.width * r.height >= 300; }
  return false;
}
var scanning = false;
function scan() {
  if (!isDark() || !document.body) return;
  scanning = true;
  var marked = document.querySelectorAll('[data-dk]');
  for (var j = 0; j < marked.length; j++) { var m = marked[j]; if (m.hasAttribute('data-dk-fixed')) continue; if (!keep(m)) m.removeAttribute('data-dk'); }
  var veils = document.querySelectorAll('[data-dkv]');
  for (var k = 0; k < veils.length; k++) { if (!veil(veils[k])) veils[k].removeAttribute('data-dkv'); }
  var all = document.body.getElementsByTagName('*');
  for (var i = 0; i < all.length; i++) {
    var el = all[i];
    if (el.hasAttribute('data-dk')) continue;
    var tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEMPLATE' || tag === 'IMG' || tag === 'svg' || tag === 'path' || tag === 'VIDEO') continue;
    if (el.parentElement && el.parentElement.closest('[data-dk]')) continue;
    if (keep(el)) el.setAttribute('data-dk', '');
    else if (!el.hasAttribute('data-dkv') && veil(el)) el.setAttribute('data-dkv', '');
  }
  setTimeout(function () { scanning = false; }, 0);
}
var timer = 0;
function later() { clearTimeout(timer); timer = setTimeout(scan, 90); }
var watching = false;
function watch() {
  if (watching || !document.body || !window.MutationObserver) return;
  watching = true;
  new MutationObserver(function () { if (!scanning && isDark()) later(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'aria-pressed', 'aria-selected', 'aria-current', 'aria-checked'] });
}
function set(mode, fade) {
  ensureCss();
  if (fade) { root.classList.add('at-fade'); setTimeout(function () { root.classList.remove('at-fade'); }, 450); }
  if (mode === 'dark') root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
  try { window.localStorage.setItem(KEY, mode); } catch (e) {}
  scan(); watch();
  try { window.dispatchEvent(new CustomEvent('ascend:theme', { detail: { mode: mode } })); } catch (e) {}
}
var api = {
  isDark: isDark,
  toggle: function () { set(isDark() ? 'light' : 'dark', true); },
  init: function () {
    ensureCss();
    var saved = null; try { saved = window.localStorage.getItem(KEY); } catch (e) {}
    if (saved === 'dark') root.setAttribute('data-theme', 'dark');
    if (document.body) { scan(); watch(); }
    else document.addEventListener('DOMContentLoaded', function () { scan(); watch(); });
  },
  rescan: later
};
window.__ascendTheme = api;
return api;

})();
api.init();
document.addEventListener('click', function (e) {
  var path = e.composedPath ? e.composedPath() : [e.target];
  for (var i = 0; i < path.length; i++) { var n = path[i]; if (n && n.hasAttribute && n.hasAttribute('data-theme-toggle')) { e.preventDefault(); api.toggle(); return; } }
});
})();
