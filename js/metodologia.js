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
renderVals() {
return { accent: this.props.accent ?? '#9B2226', slideStart: (e) => this.slideStart(e) };
}
}

window.addEventListener("DOMContentLoaded", function () { dcMount(Component, {"accent": "#9B2226"}); });
