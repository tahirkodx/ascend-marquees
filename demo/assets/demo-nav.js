/* All pages menu for the Ascend Marquees demo */
(function () {
  if (window.__ascendPages) return; window.__ascendPages = true;
  var hostEl = null;
  function init() {
  if (hostEl && hostEl.parentNode) hostEl.parentNode.removeChild(hostEl);
  var G = [
    ['Website', [['V5-Home', 'Homepage'], ['V5-Planner', 'Plan my marquee'], ['V5-Shop', 'Hire shop'], ['V5-Product', 'Product page'], ['V5-About', 'About us'], ['V5-Gallery', 'Gallery'], ['V5-Delivery', 'Delivery and collection'], ['V5-Terms', 'Hire terms'], ['V5-Contact', 'Contact']]],
    ['Customer booking', [['V5-Checkout', 'Send a booking request'], ['V5-Booking', 'Your booking'], ['V5-Pay', 'Payment link'], ['V5-Emails', 'Customer emails']]],
    ['Admin · Today', [['B2-Login', 'Staff sign in'], ['B2-Dashboard', 'Overview'], ['B2-Bookings', 'Bookings'], ['B2-BookingDetail', 'Review a booking'], ['B2-BookingNew', 'New booking by phone'], ['B2-Availability', 'Calendar'], ['B2-Deliveries', 'Deliveries'], ['B2-Reservations', 'Holds']]],
    ['Admin · Catalogue', [['B2-Products', 'Products'], ['B2-ProductEdit', 'Edit product'], ['B2-Categories', 'Categories'], ['B2-Inventory', 'Stock'], ['B2-DeliveryPricing', 'Delivery pricing']]],
    ['Admin · People and money', [['B2-Customers', 'Customers'], ['B2-Enquiries', 'Enquiries'], ['B2-Payments', 'Payments'], ['B2-Documents', 'Documents']]],
    ['Admin · Website and setup', [['B2-Seo', 'SEO'], ['B2-Articles', 'Articles'], ['B2-ArticleEdit', 'Write an article'], ['B2-Reports', 'Reports'], ['B2-Users', 'Team'], ['B2-Account', 'My account'], ['B2-States', 'Screen states']]]
  ];
  var all = []; G.forEach(function (g) { g[1].forEach(function (p) { all.push({ f: p[0], l: p[1], g: g[0] }); }); });
  var here = (location.pathname.split('/').pop() || '').replace('.html', '');
  var idx = -1; all.forEach(function (p, i) { if (p.f === here) idx = i; });
  var prev = idx > 0 ? all[idx - 1] : null, next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : (idx < 0 ? all[0] : null);

  var host = document.createElement('div'); hostEl = host;
  host.setAttribute('data-demo-pages', ''); host.setAttribute('data-dk', ''); host.setAttribute('data-dk-fixed', '');
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
  var css = ':host{all:initial}*{box-sizing:border-box}' +
    '.tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483000;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 7px;border:0;border-radius:12px 0 0 12px;background:#23362C;color:#FAF7F1;font:600 12.5px/1 Inter,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:-4px 6px 18px rgba(34,32,28,.25)}' +
    '.tab span{writing-mode:vertical-rl;transform:rotate(180deg)}.tab i{width:8px;height:8px;border-radius:50%;background:#E3BC5E}.tab:hover{background:#2E4638}.tab:focus-visible,.p a:focus-visible,.p button:focus-visible,.p input:focus-visible{outline:2px solid #E3BC5E;outline-offset:2px}' +
    '.sh{position:fixed;inset:0;z-index:2147483001;background:rgba(34,32,28,.38);opacity:0;pointer-events:none;transition:opacity .2s}.sh.on{opacity:1;pointer-events:auto}' +
    '.p{position:fixed;top:0;right:0;bottom:0;width:min(380px,92vw);z-index:2147483002;background:#FAF7F1;color:#22201C;font:14px/1.4 Inter,system-ui,sans-serif;display:flex;flex-direction:column;transform:translateX(105%);transition:transform .32s cubic-bezier(.22,1,.36,1);box-shadow:-20px 0 50px rgba(34,32,28,.22)}.p.on{transform:none}' +
    '.hd{background:#23362C;color:#FAF7F1;padding:18px 18px 16px;display:flex;flex-direction:column;gap:12px}.row{display:flex;align-items:center;gap:10px}.hd b{font:600 18px/1.2 "Space Grotesk",Inter,sans-serif;flex:1}.hd small{color:#C9C1AE;font-size:12.5px}' +
    '.x{width:34px;height:34px;border-radius:9px;border:0;background:rgba(250,247,241,.12);color:#FAF7F1;font-size:20px;line-height:1;cursor:pointer}.x:hover{background:rgba(250,247,241,.2)}' +
    '.p input{width:100%;height:40px;border-radius:10px;border:0;padding:0 12px;font:inherit;font-size:14px;background:#FAF7F1;color:#22201C}' +
    '.st{display:flex;gap:8px}.st a{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;height:36px;border-radius:9px;background:rgba(250,247,241,.12);color:#FAF7F1;text-decoration:none;font-size:13px;font-weight:600}.st a:hover{background:rgba(250,247,241,.22)}.st a[aria-disabled="true"]{opacity:.35;pointer-events:none}' +
    '.ls{flex:1;overflow:auto;padding:8px 10px 18px}.g{margin:12px 6px 4px;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#8A6416}' +
    '.ls a{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;color:#22201C;text-decoration:none}.ls a:hover{background:#EFE8DA}.ls a[aria-current="page"]{background:#E3BC5E;font-weight:600}.ls a small{margin-left:auto;color:#6A6358;font-size:12px}.ls a[aria-current="page"] small{color:#22201C}' +
    '.th{display:flex;align-items:center;justify-content:space-between;width:100%;margin:0 0 10px;height:40px;padding:0 12px;border-radius:10px;border:1px solid #E3DACB;background:#fff;color:#22201C;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer}.th:hover{border-color:#C9C1AE}.th b{width:34px;height:20px;border-radius:10px;background:#C9C1AE;position:relative;flex:none}.th b i{position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .25s}.th[aria-pressed="true"] b{background:#23362C}.th[aria-pressed="true"] b i{left:17px;background:#E3BC5E}' +
    '.no{padding:16px 10px;color:#6A6358}.ft{padding:12px 18px;border-top:1px solid #E3DACB;font-size:12.5px;color:#6A6358}.ft a{color:#8A6416;font-weight:600}' +
    '@media (max-width:760px){.tab{top:auto;bottom:120px;transform:none;padding:12px 6px}}' +
    '@media (prefers-reduced-motion:reduce){.p,.sh{transition:none}}';
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var cur = idx >= 0 ? all[idx] : null;
  root.innerHTML = '<style>' + css + '</style>' +
    '<button class="tab" type="button" aria-haspopup="dialog" aria-label="All pages"><i aria-hidden="true"></i><span>All pages</span></button>' +
    '<div class="sh"></div>' +
    '<div class="p" role="dialog" aria-modal="true" aria-label="All pages" hidden>' +
    '<div class="hd"><div class="row"><b>All pages</b><button class="x" type="button" aria-label="Close">×</button></div>' +
    '<small>' + (cur ? 'You are on: ' + esc(cur.g) + ' · ' + esc(cur.l) : 'Pick any page') + '</small>' +
    '<input type="search" placeholder="Find a page" aria-label="Find a page">' +
    '<div class="st"><a class="pv" href="' + (prev ? prev.f + '.html' : '#') + '" aria-disabled="' + !prev + '">‹ ' + (prev ? esc(prev.l) : 'Previous') + '</a><a class="nx" href="' + (next ? next.f + '.html' : '#') + '" aria-disabled="' + !next + '">' + (next ? esc(next.l) : 'Next') + ' ›</a></div></div>' +
    '<div class="ls"></div>' +
    '<div class="ft"><button class="th" type="button" data-theme-toggle></button><a href="index.html">Start page</a> · Admin sign in accepts anything.</div></div>';
  var th = root.querySelector('.th');
  function paintTheme() { var d = document.documentElement.getAttribute('data-theme') === 'dark'; th.setAttribute('aria-pressed', d ? 'true' : 'false'); th.innerHTML = '<span>Dark mode</span><b aria-hidden="true"><i></i></b>'; }
  paintTheme(); window.__dnPaint = paintTheme;
  var tab = root.querySelector('.tab'), sh = root.querySelector('.sh'), p = root.querySelector('.p'), q = root.querySelector('input'), ls = root.querySelector('.ls');
  function draw() {
    var t = q.value.toLowerCase().trim(), h = '';
    G.forEach(function (g) {
      var items = g[1].filter(function (x) { return !t || (x[1] + ' ' + g[0]).toLowerCase().indexOf(t) >= 0; });
      if (!items.length) return;
      h += '<div class="g">' + esc(g[0]) + '</div>';
      items.forEach(function (x) { h += '<a href="' + x[0] + '.html"' + (x[0] === here ? ' aria-current="page"' : '') + '>' + esc(x[1]) + (x[0] === here ? '<small>You are here</small>' : '') + '</a>'; });
    });
    ls.innerHTML = h || '<p class="no">No page matches. Try "booking" or "stock".</p>';
  }
  function open() { draw(); p.hidden = false; requestAnimationFrame(function () { p.classList.add('on'); sh.classList.add('on'); }); setTimeout(function () { q.focus(); }, 60); }
  function close() { p.classList.remove('on'); sh.classList.remove('on'); setTimeout(function () { p.hidden = true; }, 320); tab.focus(); }
  tab.addEventListener('click', open);
  sh.addEventListener('click', close);
  root.querySelector('.x').addEventListener('click', close);
  q.addEventListener('input', draw);
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = ls.querySelector('a'); if (a) a.click(); } });
  p.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  function mount() { document.body.appendChild(host); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  }
  init();
  init.__dcKeep = true;
  window.addEventListener('dc:navigate', init);
  var repaint = function () { if (window.__dnPaint) window.__dnPaint(); };
  repaint.__dcKeep = true;
  window.addEventListener('ascend:theme', repaint);
})();
