class Component extends DCLogic {
slideStart(e) {
  const s = e.currentTarget.closest('.slide'); if (!s) return;
  const k = e.currentTarget, max = s.clientWidth - k.offsetWidth - 8, x0 = e.clientX;
  let p = 0; s.classList.add('drag'); e.preventDefault();
  const mv = (ev) => { const d = Math.max(0, Math.min(max, ev.clientX - x0)); p = d / max; s.style.setProperty('--x', d + 'px'); s.style.setProperty('--p', p); };
  const up = () => {
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    s.classList.remove('drag');
    if (p > 0.9) { s.style.setProperty('--x', max + 'px'); s.style.setProperty('--p', 1); setTimeout(() => { const a = s.querySelector('a'); if (a) a.click(); }, 220); }
    else { s.style.setProperty('--x', '0px'); s.style.setProperty('--p', 0); }
  };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
constructor(props) {
super(props);
this.state = { value: 15000, inquiries: 120, rate: 25, slide: 0, stage: 0, money: 0 };
this.timers = [];
this.iv = null;
this.themes = {
  wa: { channel: 'WhatsApp', appBg: '#0b141a', hdBg: '#202c33', hdLine: '#2a3942', hdFg: '#e9edef', hdSub: '#a1afb6', avBg: '#51636d', ring: '',
    bodyBg: 'radial-gradient(rgba(0,0,0,0.02) 1px, transparent 1px) 0 0/18px 18px, #0b141a',
    inBg: '#2a3942', inLine: 'transparent', inFg: '#a1afb6', inText: 'Escribe un mensaje',
    pBg: '#202c33', pFg: '#e9edef', pRad: '0 8px 8px 8px', pPad: '7px 10px 6px', cBg: '#005c4b', cFg: '#e9edef', cRad: '8px 0 8px 8px', cPad: '7px 10px 6px', fs: '14.5px' },
  ig: { channel: 'Instagram', appBg: '#000000', hdBg: '#000000', hdLine: '#262626', hdFg: '#f5f5f5', hdSub: '#a8a8a8', avBg: '#363636',
    ring: 'padding:2px;border-radius:50%;background:linear-gradient(135deg,#f9a825,#c13584,#6a5cff)',
    bodyBg: '#000000', inBg: '#000000', inLine: '#363636', inFg: '#a8a8a8', inText: 'Mensaje...',
    pBg: '#262626', pFg: '#ffffff', pRad: '18px', pPad: '10px 14px', cBg: 'linear-gradient(135deg,#6a5cff,#c13584)', cFg: '#ffffff', cRad: '18px', cPad: '10px 14px', fs: '15px' },
  fb: { channel: 'Facebook', appBg: '#18191a', hdBg: '#242526', hdLine: '#3e4042', hdFg: '#e4e6eb', hdSub: '#b0b3b8', avBg: '#0a6bd6', ring: '',
    bodyBg: '#18191a', inBg: '#3a3b3c', inLine: 'transparent', inFg: '#b0b3b8', inText: 'Aa',
    pBg: '#3a3b3c', pFg: '#e4e6eb', pRad: '18px', pPad: '10px 14px', cBg: '#0084ff', cFg: '#ffffff', cRad: '18px', cPad: '10px 14px', fs: '15px' },
};
this.slides = [
  { app: 'wa', type: 'simple', t0: [10, 41], contact: { name: 'Ana M.', init: 'AM', status: 'en línea' },
    msgs: [
      { f: 'p', t: 'Hola, ¿cuánto cuesta una carilla dental?' },
      { f: 'c', t: '¡Hola! Con gusto te ayudo. El costo depende de tu caso y la valoración inicial te lo aclara. ¿Te queda mejor martes o jueves?' },
      { f: 'p', t: 'Me da miedo que duela' },
      { f: 'c', t: 'Es muy normal. El doctor te explica todo antes de empezar, sin compromiso. ¿Agendo el jueves a las 10:30?' },
      { f: 'p', t: 'Sí, jueves' } ],
    bk: { day: 'JUEVES', time: '10:30', title: 'Valoración de carillas dentales', who: 'Ana M. · Tu clínica', note: 'Recordatorio por WhatsApp: miércoles 18:00' },
    vs: { banner: 'JUEVES · 10:30', init: 'AM', title: 'Ana M. llegó a su cita', sub: 'Llegada 10:24 · Valoración de carillas dentales', foot: 'El mensaje de ayer ya es un paciente en tu sillón.' },
    money: { amount: 15000, cur: 'MXN', caption: 'Un mensaje, contestado a tiempo.' } },
  { app: 'ig', type: 'agenda', t0: [19, 12], contact: { name: 'maria.fdz', init: 'MF', status: 'Activa ahora' },
    msgs: [
      { f: 'p', t: 'Hola, ¿cuánto cuesta la manga gástrica?' },
      { f: 'c', t: '¡Hola, María! Gracias por escribirnos. La manga gástrica es de $4,900 USD e incluye cirugía y hospital. Antes hacemos una valoración por videollamada. ¿Te queda el martes?' },
      { f: 'p', t: '¿Y cuánto tengo que pagar para apartar la fecha?' },
      { f: 'c', t: 'Solo un depósito de $300 USD, que se descuenta del total. ¿Agendo tu videollamada el martes a las 4:00 pm?' },
      { f: 'p', t: 'Sí, martes 4 pm' } ],
    money: { amount: 4900, cur: 'USD', caption: 'Una publicación, un mensaje, un paciente.' } },
  { app: 'fb', type: 'simple', t0: [8, 5], contact: { name: 'Roberto G.', init: 'RG', status: 'Activo ahora' },
    msgs: [
      { f: 'p', t: 'Hola, vi su anuncio de dolor de rodilla. ¿Cuánto cuesta la consulta?' },
      { f: 'c', t: '¡Hola, Roberto! La valoración con el especialista es de $700 MXN y se abona si necesitas tratamiento. ¿Te queda el miércoles a las 9:00 am?' },
      { f: 'p', t: '¿Atienden también lesiones deportivas?' },
      { f: 'c', t: 'Sí. El especialista revisa tu caso y te explica las opciones, sin compromiso. ¿Agendo el miércoles a las 9:00?' },
      { f: 'p', t: 'Sí, miércoles 9' } ],
    bk: { day: 'MIÉRCOLES', time: '9:00', title: 'Valoración de rodilla · Ortopedia', who: 'Roberto G. · Tu clínica', note: 'Recordatorio por Messenger: martes 18:00' },
    vs: { banner: 'MIÉRCOLES · 9:00', init: 'RG', title: 'Roberto G. llegó a su valoración', sub: 'Llegada 8:50 · Valoración de rodilla', foot: 'Un anuncio, una conversación y un paciente en tu consultorio.' },
    money: { amount: 38000, cur: 'MXN', caption: 'Un anuncio, contestado a tiempo.' } },
];
this.slides.forEach((s) => {
  s.events = [];
  s.msgs.forEach((m) => {
    if (m.f === 'c') s.events.push({ k: 't' });
    s.events.push({ k: m.f, text: m.t });
  });
});
}
componentDidMount() {
this.play(0);
}
componentWillUnmount() {
this.timers.forEach(clearTimeout);
clearInterval(this.iv);
}
countUp(target) {
clearInterval(this.iv);
const start = Date.now();
this.iv = setInterval(() => {
  const p = Math.min(1, (Date.now() - start) / 1500);
  this.setState({ money: Math.round(target * (1 - Math.pow(1 - p, 3))) });
  if (p >= 1) clearInterval(this.iv);
}, 30);
}
play(i) {
this.timers.forEach(clearTimeout);
this.timers = [];
clearInterval(this.iv);
const s = this.slides[i];
const E = s.events.length;
const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) { this.setState({ slide: i, stage: E + 3, money: s.money.amount }); return; }
this.setState({ slide: i, stage: 0, money: 0 });
let t = 0;
const at = (ms, fn) => { t += ms; this.timers.push(setTimeout(fn, t)); };
s.events.forEach((ev, idx) => {
  at(idx === 0 ? 500 : ev.k === 't' ? 1000 : ev.k === 'p' ? 1300 : 1500, () => this.setState({ stage: idx + 1 }));
});
at(900, () => this.setState({ stage: E + 1 }));
at(3000, () => this.setState({ stage: E + 2 }));
at(3000, () => { this.setState({ stage: E + 3 }); this.countUp(s.money.amount); });
at(5500, () => this.play((i + 1) % this.slides.length));
}
renderVals() {
const accent = this.props.accent ?? '#9B2226';
const { value, inquiries, rate, slide, stage, money } = this.state;
const fmt = (n) => Math.round(n).toLocaleString('es-MX');
const s = this.slides[slide];
const th = this.themes[s.app];
const E = s.events.length;
const B = E + 1, V = E + 2, M = E + 3;
const active = stage <= E ? 0 : stage === B ? 1 : stage === V ? 2 : 3;
const labels = ['Contacto', 'Cita', 'Visita', 'Ingreso'];
const rail = labels.map((label, i) => {
  const on = i <= active;
  const col = i === 3 ? '#1D1D1F' : accent;
  return {
    label,
    bar: 'height:4px;border-radius:2px;transition:background .4s ease;background:' + (on ? col : 'rgba(0,0,0,0.11)'),
    text: 'font-size:12px;font-weight:600;letter-spacing:0.04em;color:' + (i === active ? '#1D1D1F' : '#b4b4bb'),
  };
});
const items = [];
const shown = Math.min(stage, E);
let n = 0;
const clock = (k) => { const m = s.t0[1] + k; return (s.t0[0] + Math.floor(m / 60)) + ':' + String(m % 60).padStart(2, '0'); };
for (let i = 0; i < shown; i++) {
  const ev = s.events[i];
  if (ev.k === 't') {
    if (!(i === shown - 1 && stage <= E)) continue;
    items.push({ isP: false, isC: false, isT: true, text: '', time: '', waMeta: false,
      style: 'align-self:flex-end;background:' + th.cBg + ';padding:14px 16px;border-radius:' + th.cRad + ';display:flex;gap:5px' });
    continue;
  }
  const isC = ev.k === 'c';
  items.push({
    isP: !isC, isC, isT: false, text: ev.text, time: clock(n++), waMeta: s.app === 'wa',
    style: 'align-self:' + (isC ? 'flex-end' : 'flex-start') + ';max-width:84%;background:' + (isC ? th.cBg : th.pBg) + ';color:' + (isC ? th.cFg : th.pFg) + ';padding:' + (isC ? th.cPad : th.pPad) + ';border-radius:' + (isC ? th.cRad : th.pRad) + ';font-size:' + th.fs + ';line-height:1.35',
  });
}
const simple = s.type === 'simple';
const bk = s.bk || {}, vs = s.vs || {};
const confirmed = stage === B;
return {
  slideStart: (e) => this.slideStart(e),
  accent, value, inquiries, rate, rail, items, channel: th.channel,
  appBg: th.appBg, hdBg: th.hdBg, hdLine: th.hdLine, hdFg: th.hdFg, hdSub: th.hdSub, avBg: th.avBg, ringStyle: th.ring, bodyBg: th.bodyBg, bodyMin: 300,
  inBg: th.inBg, inLine: th.inLine, inFg: th.inFg, inText: th.inText,
  contactName: s.contact.name, contactInit: s.contact.init, contactStatus: s.contact.status,
  ctxWA: s.app === 'wa' && stage >= 1, ctxIG: s.app === 'ig' && stage >= 1, ctxFB: s.app === 'fb' && stage >= 1,
  showBookingSimple: simple && stage === B,
  showVisitSimple: simple && stage === V,
  showAgenda: !simple && (stage === B || stage === V),
  agBg: confirmed ? '#FFFFFF' : '#F6E3E1', agFg: confirmed ? '#0D1117' : '#6A1218', agBadgeBg: confirmed ? '#0D1117' : '#9B2226',
  agStatus: confirmed ? 'Confirmada' : 'Atendida', agVisit: stage === V,
  bkDay: bk.day, bkTime: bk.time, bkTitle: bk.title, bkWho: bk.who, bkNote: bk.note,
  vsBanner: vs.banner, vsInit: vs.init, vsTitle: vs.title, vsSub: vs.sub, vsFoot: vs.foot,
  showMoney: stage >= M, moneyText: fmt(money), mCur: s.money.cur, mCaption: s.money.caption, mAmountText: fmt(s.money.amount),
  chatOpacity: stage >= V ? 0 : stage >= B ? 0.5 : 1,
  chatMax: stage >= V ? 0 : 900,
  chatMin: stage >= B ? 0 : 470,
  fValue: ((value - 1000) / 990).toFixed(2), fInq: ((inquiries - 10) / 5.9).toFixed(2), fRate: ((rate - 5) / 0.85).toFixed(2),
  valueText: fmt(value), lostPesos: fmt(inquiries * (1 - rate / 100) * value * rate / 100), gain: fmt(inquiries * 0.1 * value * 12), lost: fmt(inquiries * (1 - rate / 100)),
  setValue: (e) => this.setState({ value: Number(e.target.value) }),
  setInquiries: (e) => this.setState({ inquiries: Number(e.target.value) }),
  setRate: (e) => this.setState({ rate: Number(e.target.value) }),
};
}
}

window.addEventListener("DOMContentLoaded", function () { dcMount(Component, {"accent": "#9B2226"}); });
