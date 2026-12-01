/* Meridian · mejoras progresivas. Todo el contenido funciona sin JS. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.remove('no-js'); root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Calendario de GoHighLevel ----
     Pegue aquí la URL del calendario (Calendarios > Compartir > enlace del widget). */
  var GHL_CALENDAR_URL = '[GHL_CALENDAR_URL]';
  d.querySelectorAll('[data-ghl]').forEach(function (box) {
    if (!/^https:\/\//.test(GHL_CALENDAR_URL)) return;
    var f = d.createElement('iframe');
    f.src = GHL_CALENDAR_URL; f.title = 'Agende su diagnóstico de 15 minutos'; f.loading = 'lazy';
    f.setAttribute('scrolling', 'yes');
    box.innerHTML = ''; box.appendChild(f); box.classList.add('has-frame');
  });

  /* ---- Revelado al hacer scroll ---- */
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('rv-ready');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---- Cerrar menú móvil al elegir ---- */
  d.querySelectorAll('.menu a').forEach(function (a) {
    a.addEventListener('click', function () { var m = a.closest('details'); if (m) m.open = false; });
  });

  /* ---- Calculadora ----
     Pacientes perdidos = mensajes × (1 − tasa de agenda)
     Pesos perdidos      = pacientes perdidos × valor por paciente nuevo
     Escenario +10%      = mensajes × 0.10 × valor × 12 meses */
  var fmt = function (n) { return Math.round(n).toLocaleString('es-MX'); };
  d.querySelectorAll('[data-calc]').forEach(function (form) {
    var get = function (n) { return form.querySelector('[name="' + n + '"]'); };
    var out = function (n) { return form.querySelectorAll('[data-out="' + n + '"]'); };
    var pairs = ['value', 'inq', 'rate'];
    function fill(r) { var p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--fill', p + '%'); }
    function calc() {
      var v = +get('value').value || 0, q = +get('inq').value || 0, r = Math.min(100, Math.max(0, +get('rate').value || 0));
      var lost = q * (1 - r / 100);
      var set = function (n, t) { out(n).forEach(function (o) { o.textContent = t; }); };
      set('value', '$' + fmt(v)); set('inq', fmt(q)); set('rate', fmt(r) + '%');
      set('lost', fmt(lost)); set('lostPesos', '$' + fmt(lost * v)); set('lostYear', '$' + fmt(lost * v * 12));
      set('gain', '$' + fmt(q * 0.1 * v * 12));
      form.querySelectorAll('input[type=range]').forEach(fill);
    }
    pairs.forEach(function (n) {
      form.querySelectorAll('[data-sync="' + n + '"]').forEach(function (el) {
        el.addEventListener('input', function () {
          form.querySelectorAll('[data-sync="' + n + '"]').forEach(function (o) { if (o !== el) o.value = el.value; });
          calc();
        });
      });
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
    calc();
  });

  /* ---- Embudo: fugas y reparaciones guiadas por scroll ---- */
  var fn = d.querySelector('[data-funnel]');
  if (fn) {
    var svg = fn.querySelector('svg'), steps = fn.querySelectorAll('.f-step');
    var layers = svg.querySelectorAll('.fl-g'), segs = svg.querySelectorAll('.fl-stream');
    var status = fn.querySelector('[data-fstatus]');
    var W = 84, CX = 350, KEEP = 0.62;
    function render(k) {
      // k: 0 = flujo inicial; 1..6 = fugas aparecen; 7..12 = fugas se sellan
      var leaks = 0, w = W;
      layers.forEach(function (g, i) {
        var leaking = k >= i + 1 && k < i + 7, sealed = k >= i + 7;
        g.classList.toggle('is-leak', leaking); g.classList.toggle('is-sealed', sealed);
        if (leaking) { leaks++; w = w * KEEP; }
        var s = segs[i + 1]; s.setAttribute('width', w.toFixed(1)); s.setAttribute('x', (CX - w / 2).toFixed(1));
      });
      if (status) {
        var pct = Math.round(w / W * 100);
        status.innerHTML = k === 0 ? '<span>Pacientes que llegan arriba</span>' :
          '<span>' + (leaks ? '<b>' + leaks + '</b> fuga' + (leaks > 1 ? 's abiertas' : ' abierta') : '<b>Todas las fugas selladas</b>') + '</span>' +
          '<span>Llega a su agenda: <b>' + (pct >= 99 ? 'el flujo completo' : (pct < 15 ? 'un hilo' : 'una parte')) + '</b></span>';
      }
    }
    if ('IntersectionObserver' in window) {
      fn.classList.add('f-live');
      render(0);
      var fio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          steps.forEach(function (s) { s.classList.remove('on'); });
          e.target.classList.add('on');
          render(+e.target.getAttribute('data-k'));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { fio.observe(s); });
    } else render(12);
  }


  /* ---- Hero: mensajes que se contestan al instante y llenan la agenda ---- */
  var hx = d.querySelector('.hx');
  if (hx && !reduce && 'IntersectionObserver' in window) {
    var stage = hx.querySelector('.hx-stage'), layer = hx.querySelector('.hx-msgs');
    var cellsAll = [].slice.call(hx.querySelectorAll('.hc-c'));
    var Q = ['Hola, ¿tienen cita esta semana?', '¿Cuánto cuesta la valoración?', '¿Atienden el sábado?', 'Me duele una muela, ¿me pueden ver hoy?',
             '¿Aceptan pacientes nuevos?', '¿Dónde están ubicados?', '¿Cuánto tarda la primera consulta?', 'Quiero agendar una revisión.'];
    var L = ['Valoración', 'Primera cita', 'Consulta', 'Revisión'];
    var T = ['7:52 pm', '8:04 pm', '8:31 pm', '9:15 pm', '10:41 pm', '6:48 am', '11:02 pm', '7:10 am'];
    var qi = 0, running = false, timer = null;
    hx.classList.add('hx-anim');
    layer.innerHTML = '';
    // empezar con la agenda casi vacía
    cellsAll.forEach(function (c, i) { if (i % 5) { c.classList.remove('on'); } });
    function spawn() {
      var empty = cellsAll.filter(function (c) { return !c.classList.contains('on'); });
      if (empty.length < 8) { // vaciar la agenda poco a poco para que el ciclo continúe
        cellsAll.filter(function (c) { return c.classList.contains('on'); }).slice(0, 14).forEach(function (c, i) {
          setTimeout(function () { c.classList.add('out'); setTimeout(function () { c.classList.remove('on', 'out', 'new'); }, 820); }, i * 60);
        });
        return;
      }
      if (stage.getBoundingClientRect().width < 900 && layer.children.length) return;
      var cell = empty[Math.floor(Math.random() * empty.length)];
      var b = d.createElement('div'); b.className = 'hx-b enter';
      b.innerHTML = '<span class="hx-m">Paciente · ' + T[qi % T.length] + '</span><p>' + Q[qi % Q.length] + '</p><span class="hx-r">Contestado al instante</span>';
      qi++;
      var sr = stage.getBoundingClientRect(), narrow = sr.width < 900;
      var x = narrow ? 16 + Math.random() * Math.max(10, sr.width - 250) : sr.width * (0.5 + Math.random() * 0.32);
      var y = sr.height * (narrow ? 0.08 + Math.random() * 0.5 : 0.1 + Math.random() * 0.55);
      b.style.left = x + 'px'; b.style.top = y + 'px';
      layer.appendChild(b);
      requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.remove('enter'); }); });
      setTimeout(function () { b.classList.add('answered'); }, 900);
      setTimeout(function () {
        var cr = cell.getBoundingClientRect(), br = b.getBoundingClientRect();
        var dx = cr.left + cr.width / 2 - (br.left + br.width / 2), dy = cr.top + cr.height / 2 - (br.top + br.height / 2);
        b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.18)'; b.style.opacity = '0';
        setTimeout(function () {
          cell.querySelector('b').textContent = L[Math.floor(Math.random() * L.length)];
          cell.classList.add('on', 'new');
          setTimeout(function () { cell.classList.remove('new'); }, 1400);
          b.remove();
        }, 700);
      }, 2600);
    }
    function start() { if (running) return; running = true; spawn(); timer = setInterval(spawn, 1300); }
    function stop() { running = false; clearInterval(timer); }
    new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.15 }).observe(hx);
    d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
  }

  /* ---- Demo de chat (etapa 4) ---- */
  var chat = d.querySelector('[data-chat]');
  if (chat && !reduce && 'IntersectionObserver' in window) {
    var body = chat.querySelector('.body'), items = [].slice.call(body.children).filter(function (c) { return !c.classList.contains('typing'); });
    var typing = body.querySelector('.typing'), timers = [];
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    function play() {
      clear(); root.classList.add('js-anim');
      items.forEach(function (it) { it.classList.add('hide'); });
      var t = 400;
      items.forEach(function (it) {
        var from = it.classList.contains('c');
        if (from) { timers.push(setTimeout(function () { body.insertBefore(typing, it); typing.style.display = 'flex'; }, t)); t += 900; }
        timers.push(setTimeout(function () { typing.style.display = 'none'; it.classList.remove('hide'); }, t));
        t += +(it.getAttribute('data-wait') || 1100);
      });
      timers.push(setTimeout(play, t + 4000));
    }
    var started = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !started) { started = true; play(); } });
    }, { threshold: 0.35 }).observe(chat);
  }
})();
