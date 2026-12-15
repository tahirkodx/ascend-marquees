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
      return h(preact.Fragment, null, window.__dcRender(vals));
    }
  };

  function boot() {
    var tpl = document.getElementById('tpl');
    // Move <helmet> content (fonts, styles) into <head>.
    var helmet = tpl.content.querySelector('helmet');
    if (helmet) {
      while (helmet.firstChild) document.head.appendChild(helmet.firstChild);
      helmet.parentNode.removeChild(helmet);
    }
    window.__dcRender = compileChildren(tpl);
    var script = document.querySelector('script[data-dc-script]');
    var defaults = {};
    try {
      var dp = JSON.parse(script.getAttribute('data-props') || '{}');
      Object.keys(dp).forEach(function (k) { if (dp[k] && 'default' in dp[k]) defaults[k] = dp[k].default; });
    } catch (e) {}
    var Component = new Function('DCLogic', script.textContent + '\n;return Component;')(window.DCLogic);
    var root = document.getElementById('app');
    preact.render(h(Component, defaults), root);
    if (location.hash) {
      setTimeout(function () {
        var el = document.getElementById(location.hash.slice(1));
        if (el) el.scrollIntoView();
      }, 60);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
