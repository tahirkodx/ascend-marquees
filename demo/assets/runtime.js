/*
 * Ascend Marquees design demo runtime.
 * Renders a page template (<template id="tpl">) with Preact.
 * Template syntax: {{ path }} holes, <sc-if value>, <sc-for list as>, onClick="{{ fn }}".
 */
(function () {
  var h = preact.h;

  function lookup(scope, expr) {
    var e = expr.trim();
    if (e === 'true') return true;
    if (e === 'false') return false;
    if (e === 'null') return null;
    if (e === 'undefined' || e === '') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(e)) return Number(e);
    if (/^(['"]).*\1$/.test(e)) return e.slice(1, -1);
    var parts = e.split('.');
    var v = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  var HOLE = /\{\{([^}]*)\}\}/g;
  var WHOLE = /^\s*\{\{([^}]*)\}\}\s*$/;

  // Compile a text value into a function of scope.
  function compileText(str, raw) {
    if (str.indexOf('{{') < 0) return function () { return str; };
    var m = raw && str.match(WHOLE);
    if (m) { var p = m[1]; return function (s) { return lookup(s, p); }; }
    var pieces = [], last = 0, r;
    HOLE.lastIndex = 0;
    while ((r = HOLE.exec(str))) {
      if (r.index > last) pieces.push(str.slice(last, r.index));
      pieces.push({ p: r[1] });
      last = r.index + r[0].length;
    }
    if (last < str.length) pieces.push(str.slice(last));
    return function (s) {
      var out = '';
      for (var i = 0; i < pieces.length; i++) {
        var x = pieces[i];
        if (typeof x === 'string') out += x;
        else { var v = lookup(s, x.p); if (v != null && v !== false) out += v; }
      }
      return out;
    };
  }

  var EVENT_MAP = {
    onclick: 'onClick', onchange: 'onChange', oninput: 'onInput', onfocus: 'onFocus', onblur: 'onBlur',
    onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', onmousemove: 'onMouseMove',
    onmousedown: 'onMouseDown', onmouseup: 'onMouseUp', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp',
    onsubmit: 'onSubmit', onscroll: 'onScroll', onpointerdown: 'onPointerDown', onpointermove: 'onPointerMove',
    onpointerup: 'onPointerUp', ontouchstart: 'onTouchStart'
  };

  var BOOL = { disabled: 1, checked: 1, selected: 1, open: 1, hidden: 1, required: 1, readonly: 1, multiple: 1, autofocus: 1, novalidate: 1, playsinline: 1, muted: 1, autoplay: 1, loop: 1 };

  function isTextInput(tag, attrs) {
    if (tag === 'textarea') return true;
    if (tag !== 'input') return false;
    var t = (attrs.type || 'text').toLowerCase();
    return t !== 'checkbox' && t !== 'radio' && t !== 'file';
  }

  function compileNode(node) {
    if (node.nodeType === 3) {
      var tf = compileText(node.nodeValue, false);
      return function (s) { return tf(s); };
    }
    if (node.nodeType !== 1) return null;
    var tag = node.localName;
    if (tag === 'helmet') return null;
    // Repeats and branches are shipped as <template data-sc-for> / <template data-sc-if>
    // so the HTML parser keeps them inside tables and selects.
    if (tag === 'template' && node.hasAttribute('data-sc-for')) tag = 'sc-for';
    else if (tag === 'template' && node.hasAttribute('data-sc-if')) tag = 'sc-if';
    var kids = compileChildren(node);

    if (tag === 'sc-if') {
      var cond = compileText(node.getAttribute('value') || '', true);
      return function (s) { return cond(s) ? kids(s) : null; };
    }
    if (tag === 'sc-for') {
      var list = compileText(node.getAttribute('list') || '', true);
      var as = node.getAttribute('as') || 'item';
      return function (s) {
        var arr = list(s);
        if (!arr || !arr.length) return null;
        var out = [];
        for (var i = 0; i < arr.length; i++) {
          var sc = Object.create(s);
          sc[as] = arr[i];
          sc.$index = i;
          out.push(h(preact.Fragment, { key: i }, kids(sc)));
        }
        return out;
      };
    }

    var rawAttrs = {};
    for (var i = 0; i < node.attributes.length; i++) rawAttrs[node.attributes[i].name] = node.attributes[i].value;
    var props = [];
    Object.keys(rawAttrs).forEach(function (name) {
      if (name.indexOf('hint-') === 0) return;
      var val = rawAttrs[name];
      var lname = name.toLowerCase();
      var key = name;
      if (EVENT_MAP[lname]) {
        key = EVENT_MAP[lname];
        if (key === 'onChange' && isTextInput(tag, rawAttrs)) key = 'onInput';
      } else if (lname === 'classname') key = 'class';
      else if (lname === 'htmlfor') key = 'for';
      if (val === '' && BOOL[lname]) { props.push({ k: lname, f: function () { return true; } }); return; }
      props.push({ k: key, f: compileText(val, true) });
    });
    return function (s) {
      var p = {};
      for (var j = 0; j < props.length; j++) {
        var v = props[j].f(s);
        if (v === undefined) continue;
        p[props[j].k] = v;
      }
      return h(tag, p, kids(s));
    };
  }

  function compileChildren(node) {
    var src = node.localName === 'template' ? node.content : node;
    var fns = [];
    for (var c = src.firstChild; c; c = c.nextSibling) {
      var f = compileNode(c);
      if (f) fns.push(f);
    }
    return function (s) {
      var out = [];
      for (var i = 0; i < fns.length; i++) out.push(fns[i](s));
      return out;
    };
  }

  window.DCLogic = class DCLogic extends preact.Component {
    renderVals() { return {}; }
    render() {
      var vals = this.renderVals() || {};
      var fn = this.__dcTpl || window.__dcRender;
      return h(preact.Fragment, null, fn(vals));
    }
  };

  // Timers started by a page are stopped when another page replaces it.
  var timers = [];
  var nativeSetInterval = window.setInterval.bind(window);
  window.setInterval = function () { var id = nativeSetInterval.apply(null, arguments); timers.push(id); return id; };

  // Listeners a page adds to window or document are removed when another page replaces it.
  var listeners = [];
  [window, document].forEach(function (target) {
    var add = target.addEventListener.bind(target);
    target.__dcAdd = add;
    target.addEventListener = function (type, fn, opts) {
      if (fn && !fn.__dcKeep) listeners.push([target, type, fn, opts]);
      return add(type, fn, opts);
    };
  });
  function dropPageListeners() {
    listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2], l[3]); } catch (e) {} });
    listeners = [];
    window.__b2m = false; window.__b2k = false;
  }

  function headNodes(tpl) {
    var helmet = tpl.content.querySelector('helmet');
    var out = [];
    if (!helmet) return out;
    for (var n = helmet.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      if (n.localName === 'link' && document.head.querySelector('link[href="' + n.getAttribute('href') + '"]')) continue;
      var c = document.importNode(n, true);
      if (c.localName !== 'link') c.setAttribute('data-dc-head', '');
      out.push(c);
    }
    helmet.parentNode.removeChild(helmet);
    return out;
  }

  // Render one page (template + logic script) into #app.
  function mount(tplSrc, script, isFirst) {
    var tpl = document.createElement('template');
    tpl.content.appendChild(document.importNode(tplSrc.content, true));
    var heads = headNodes(tpl);
    var old = isFirst ? [] : Array.prototype.slice.call(document.head.querySelectorAll('[data-dc-head]'));
    heads.forEach(function (n) { document.head.appendChild(n); });
    var render = compileChildren(tpl);
    window.__dcRender = render;
    var defaults = {};
    try {
      var dp = JSON.parse(script.getAttribute('data-props') || '{}');
      Object.keys(dp).forEach(function (k) { if (dp[k] && 'default' in dp[k]) defaults[k] = dp[k].default; });
    } catch (e) {}
    var Component = new Function('DCLogic', script.textContent + '\n;return Component;')(window.DCLogic);
    Component.prototype.__dcTpl = render;
    var root = document.getElementById('app');
    var side = document.querySelector('.sb-body'), sideTop = side ? side.scrollTop : 0;
    if (!isFirst) { timers.forEach(function (id) { clearInterval(id); }); timers = []; dropPageListeners(); }
    preact.render(h(Component, defaults), root);
    old.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    var side2 = document.querySelector('.sb-body');
    if (side2 && sideTop) side2.scrollTop = sideTop;
  }

  // Admin pages switch in place, so the sidebar never reloads.
  var cache = {};
  function isAdmin(path) { return /(^|\/)(B2|V5)-[A-Za-z]+\.html$/.test(path); }
  function load(url) {
    var key = url.split('#')[0].split('?')[0];
    if (!cache[key]) {
      cache[key] = fetch(key).then(function (r) { if (!r.ok) throw new Error('page'); return r.text(); }).then(function (txt) {
        var d = new DOMParser().parseFromString(txt, 'text/html');
        var tpl = d.getElementById('tpl'), script = d.querySelector('script[data-dc-script]');
        if (!tpl || !script) throw new Error('page');
        return { title: d.title, tpl: tpl, script: script };
      });
      cache[key].catch(function () { delete cache[key]; });
    }
    return cache[key];
  }
  var busy = 0, current = location.pathname;
  function go(href, opts) {
    opts = opts || {};
    var url = new URL(href, location.href);
    if (url.origin !== location.origin || !isAdmin(url.pathname) || !isAdmin(location.pathname)) { location.href = url.href; return; }
    if (url.pathname === current && !opts.pop) { document.documentElement.classList.remove('b2-leaving'); return; }
    var ticket = ++busy;
    load(url.pathname).then(function (pg) {
      if (ticket !== busy) return;
      try { sessionStorage.setItem('b2nav', String(Date.now())); } catch (e) {}
      if (!opts.pop) history.pushState({ dc: 1 }, '', url.pathname + url.search + url.hash);
      document.documentElement.classList.remove('b2-leaving');
      document.title = pg.title;
      current = url.pathname;
      mount(pg.tpl, pg.script, false);
      window.scrollTo(0, 0);
      if (url.hash) setTimeout(function () { var el = document.getElementById(url.hash.slice(1)); if (el) el.scrollIntoView(); }, 80);
      window.dispatchEvent(new CustomEvent('dc:navigate', { detail: { path: url.pathname } }));
    }).catch(function () { location.href = url.href; });
  }
  window.__dcGo = go;
  window.__dcPrefetch = function (href) { try { var u = new URL(href, location.href); if (isAdmin(u.pathname) && u.origin === location.origin) load(u.pathname); } catch (e) {} };

  function boot() {
    var tpl = document.getElementById('tpl');
    var script = document.querySelector('script[data-dc-script]');
    mount(tpl, script, true);
    if (location.hash) {
      setTimeout(function () {
        var el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView();
      }, 60);
    }
    if (isAdmin(location.pathname)) {
      cache[location.pathname] = Promise.resolve({ title: document.title, tpl: tpl, script: script });
      history.replaceState({ dc: 1 }, '');
      var catchLink = function (ev) {
        var path = ev.composedPath ? ev.composedPath() : [ev.target], link = null;
        for (var i = 0; i < path.length; i++) { if (path[i] && path[i].tagName === 'A' && path[i].hasAttribute('href')) { link = path[i]; break; } }
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (!/^(B2|V5)-[A-Za-z]+\.html([?#].*)?$/.test(href)) return;
        if (/^B2-/.test(href) && /B2-[A-Za-z]+\.html$/.test(location.pathname)) return;
        var onLink = function (e) {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
          e.preventDefault();
          var u = new URL(link.href);
          if (u.pathname === current) { if (u.hash) { var el = document.getElementById(u.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); } return; }
          go(link.href);
        };
        link.addEventListener('click', onLink, { once: true });
      };
      catchLink.__dcKeep = true;
      document.__dcAdd('click', catchLink, true);
      window.__dcAdd('popstate', function () { if (location.pathname === current) return; if (isAdmin(location.pathname)) go(location.href, { pop: true }); else location.reload(); });
      function warm(e) {
        var path = e.composedPath ? e.composedPath() : [e.target];
        for (var i = 0; i < path.length; i++) { var a = path[i]; if (a && a.tagName === 'A' && a.getAttribute('href')) { window.__dcPrefetch(a.getAttribute('href')); return; } }
      }
      document.__dcAdd('pointerover', warm, { passive: true });
      document.__dcAdd('focusin', warm);
      document.__dcAdd('touchstart', warm, { passive: true });
      if (/B2-Login\.html$/.test(location.pathname)) setTimeout(function () { window.__dcPrefetch('B2-Dashboard.html'); }, 400);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
