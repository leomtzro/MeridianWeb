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
this.state = { value: 15000, inquiries: 120, rate: 25 };
}
renderVals() {
const accent = this.props.accent ?? '#9B2226';
const { value, inquiries, rate } = this.state;
const fmt = (n) => Math.round(n).toLocaleString('es-MX');
return {
  slideStart: (e) => this.slideStart(e),
  accent, value, inquiries, rate,
  valueText: fmt(value), lostPesos: fmt(inquiries * (1 - rate / 100) * value * rate / 100), gain: fmt(inquiries * 0.1 * value * 12), lost: fmt(inquiries * (1 - rate / 100)),
  setValue: (e) => this.setState({ value: Number(e.target.value) }),
  setInquiries: (e) => this.setState({ inquiries: Number(e.target.value) }),
  setRate: (e) => this.setState({ rate: Number(e.target.value) }),
};
}
}

window.addEventListener("DOMContentLoaded", function () { dcMount(Component, {"accent": "#9B2226"}); });
