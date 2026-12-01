/* dc-lite: tiny template runtime for the Meridian site.
   Renders <template id="dc-tpl"> with {{holes}}, <sc-for>, <sc-if> and on* handlers,
   driven by a Component class (state, setState, renderVals, componentDidMount). */
(function () {
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var SINGLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var BOOL = { checked: 1, disabled: 1, selected: 1, required: 1, readonly: 1 };

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, function (_, p) {
      var v = lookup(p, scope);
      return v == null ? '' : String(v);
    });
  }
  function truthy(v) { return !!v && v !== 'false'; }

  function renderNodes(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, out);
    return out;
  }
  function renderNode(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var m = SINGLE.exec(node.getAttribute('list') || '');
      var list = m ? lookup(m[1], scope) : null;
      var as = node.getAttribute('as') || 'item';
      if (list && list.length) {
        for (var j = 0; j < list.length; j++) {
          var s2 = Object.create(scope); s2[as] = list[j];
          renderNodes(node.childNodes, s2, out);
        }
      }
      return;
    }
    if (tag === 'sc-if') {
      var m2 = SINGLE.exec(node.getAttribute('value') || '');
      if (m2 && truthy(lookup(m2[1], scope))) renderNodes(node.childNodes, scope, out);
      return;
    }
    var el = node.cloneNode(false);
    var attrs = Array.prototype.slice.call(node.attributes);
    for (var k = 0; k < attrs.length; k++) {
      var a = attrs[k], name = a.name, val = a.value;
      if (name.indexOf('hint-') === 0) { el.removeAttribute(name); continue; }
      if (name.indexOf('on') === 0) {
        el.removeAttribute(name);
        var hm = SINGLE.exec(val);
        if (hm) {
          var fn = lookup(hm[1], scope);
          if (typeof fn === 'function') { (el.__h || (el.__h = {}))[name.slice(2).toLowerCase()] = fn; }
        }
        continue;
      }
      if (val.indexOf('{{') === -1) continue;
      var sm = SINGLE.exec(val);
      if (BOOL[name] && sm) {
        if (truthy(lookup(sm[1], scope))) el.setAttribute(name, ''); else el.removeAttribute(name);
        continue;
      }
      el.setAttribute(name, interp(val, scope));
    }
    var kids = renderNodes(node.childNodes, scope, []);
    for (var c = 0; c < kids.length; c++) el.appendChild(kids[c]);
    out.push(el);
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state) : patch;
    this.state = Object.assign({}, this.state, next);
    if (this.__mount) this.__mount.schedule();
  };
  window.DCLogic = DCLogic;

  window.dcMount = function (Component, props) {
    var tpl = document.getElementById('dc-tpl');
    var root = document.getElementById('dc-root');
    var inst = new Component(props);
    var pending = false, mounted = false;
    function render() {
      pending = false;
      var vals = inst.renderVals();
      var frag = document.createElement('div');
      frag.id = 'dc-root';
      var nodes = renderNodes(tpl.content.childNodes, vals, []);
      for (var i = 0; i < nodes.length; i++) frag.appendChild(nodes[i]);
      if (!mounted) {
        root.parentNode.replaceChild(frag, root); root = frag;
      } else {
        morphdom(root, frag, {
          onBeforeElUpdated: function (from, to) {
            if (from.classList && from.classList.contains('slide') && from.classList.contains('drag')) return false;
            from.__h = to.__h;
            if (from.tagName === 'DETAILS') { if (from.open) to.setAttribute('open', ''); else to.removeAttribute('open'); }
            if (from === document.activeElement && (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA') && from.type !== 'checkbox' && from.type !== 'range') {
              to.value = from.value;
            }
            return true;
          }
        });
      }
    }
    inst.__mount = { schedule: function () { if (!pending) { pending = true; Promise.resolve().then(render); } } };
    render();
    mounted = true;
    ['click', 'input', 'change', 'pointerdown'].forEach(function (type) {
      document.addEventListener(type, function (ev) {
        var el = ev.target;
        while (el && el !== document) {
          if (el.__h && el.__h[type]) {
            var target = el;
            var proxy = new Proxy(ev, {
              get: function (t, p) {
                if (p === 'currentTarget') return target;
                var v = t[p];
                return typeof v === 'function' ? v.bind(t) : v;
              }
            });
            el.__h[type](proxy);
            return;
          }
          el = el.parentNode;
        }
      });
    });
    if (typeof inst.componentDidMount === 'function') inst.componentDidMount();
    return inst;
  };
})();
