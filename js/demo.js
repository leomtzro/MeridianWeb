window.MERIDIAN_API = "https://meridian-leads.ktghdjh4wk.workers.dev/api/lead";
class Component extends DCLogic {
slideStart(e) {
  const s = e.currentTarget.closest('.slide'); if (!s) return;
  const k = e.currentTarget, max = s.clientWidth - k.offsetWidth - 8, x0 = e.clientX;
  let p = 0; s.classList.add('drag'); e.preventDefault();
  const mv = (ev) => { const d = Math.max(0, Math.min(max, ev.clientX - x0)); p = d / max; s.style.setProperty('--x', d + 'px'); s.style.setProperty('--p', p); };
  const up = () => {
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
    s.classList.remove('drag');
    if (p > 0.9) { s.style.setProperty('--x', max + 'px'); s.style.setProperty('--p', 1); setTimeout(() => { const a = s.querySelector('a,button'); if (a) a.click(); }, 220); }
    else { s.style.setProperty('--x', '0px'); s.style.setProperty('--p', 0); }
  };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}
constructor(props) {
super(props);
this.startedAt = Date.now();
this.state = { sending: false, sendErr: '', step: 0, ans: {}, clinicText: '', clinicPick: null, igAnswer: '', igOther: '', consent: false, tried: false };
this.confetti = Array.from({ length: 18 }, (_, i) => {
  const ang = (i / 18) * Math.PI * 2, dist = 120 + (i % 3) * 70;
  const cols = ['#9B2226', '#EFC9C6', '#1D1D1F', '#C2474B'];
  return '--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist * 0.7 - 40) + 'px;--r:' + (i * 47 % 360) + 'deg;background:' + cols[i % 4] + ';animation-delay:' + (i % 5) * 0.04 + 's';
});
// Demo list only. On the live site the clinic list and the matching stay on the server.
this.clinics = [];
this.sections = [
  { title: 'Tu clínica', hint: 'Para saber a quién le preparamos la demo.', qs: [
    { id: 'clinic', type: 'clinic', q: '¿Cómo se llama tu clínica?' },
    { id: 'name', type: 'text', q: 'Tu nombre', ph: 'Nombre y apellido' },
    { id: 'role', type: 'choice', q: 'Tu cargo', opts: ['Médico', 'Socio', 'Administrador', 'Recepción', 'Marketing'] },
    { id: 'spec', type: 'choice', q: 'Especialidad principal', opts: ['Dental', 'Cirugía plástica', 'Bariátrica', 'Dermatología', 'Medicina estética', 'Ortopedia', 'Otra'] },
    { id: 'web', type: 'text', inputType: 'url', optional: true, q: '¿Tienen sitio web?', hint: 'Pega el enlace. Si no tienen, déjalo vacío: también lo revisamos en tu demo.', ph: 'www.tuclinica.com' },
    { id: 'phone', type: 'text', inputType: 'tel', q: '¿A qué WhatsApp te enviamos tu demo?', ph: '+52 664 000 0000' },
    { id: 'email', type: 'text', inputType: 'email', q: 'Correo', optional: true, ph: 'nombre@clinica.com' },
    { id: 'consent', type: 'consent' },
  ] },
  { title: 'Tus pacientes y tu agenda', hint: 'Respuestas aproximadas bastan. Lo que no sepas, sáltalo.', qs: [
    { id: 'treat', type: 'text', q: '¿Qué tratamiento quieres llenar primero?', ph: 'Ej: carillas, manga gástrica, valoración' },
    { id: 'ticket', type: 'choice', optional: true, q: 'Ticket promedio de ese tratamiento', hint: 'Confidencial. Sirve para calcular lo que vale cada paciente.', opts: ['Menos de $5,000 MXN', '$5,000 a $15,000', '$15,000 a $40,000', '$40,000 a $80,000', 'Más de $80,000', 'Prefiero no decir'] },
    { id: 'origin', type: 'choice', q: '¿De dónde vienen tus pacientes?', opts: ['Solo local', 'Otras ciudades de México', 'Estados Unidos', 'Varios'] },
    { id: 'arrive', type: 'multi', q: '¿Cómo llegan hoy?', hint: 'Elige todos los que apliquen.', opts: ['Referidos', 'Google', 'Instagram o Facebook', 'TikTok', 'Doctoralia', 'Otros médicos'] },
    { id: 'consults', type: 'choice', optional: true, q: 'Consultas nuevas al mes, hoy', opts: ['Menos de 10', '10 a 30', '30 a 60', 'Más de 60', 'No lo sé'] },
    { id: 'capacity', type: 'choice', q: '¿Cuántas consultas nuevas más al mes podrían atender bien?', hint: 'Así no generamos más demanda de la que pueden atender.', opts: ['Hasta 5', '5 a 15', '15 a 30', 'Más de 30'] },
    { id: 'agenda', type: 'choice', q: '¿Dónde apuntan hoy las citas?', opts: ['Doctoralia', 'App de agenda', 'Google Calendar', 'Libreta', 'Solo WhatsApp'] },
  ] },
  { title: 'Trabajar juntos', hint: 'Lo que necesitamos saber para empezar bien.', qs: [
    { id: 'who', type: 'choice', q: '¿Quién contesta hoy los mensajes de pacientes?', opts: ['El médico', 'Recepción', 'Marketing', 'Nadie fijo'] },
    { id: 'hours', type: 'choice', q: '¿En qué horario contestan?', opts: ['Horario de consulta', 'También noches', 'También fines de semana'] },
    { id: 'video', type: 'choice', q: '¿El médico aparecería en video?', hint: 'Ver y escuchar al médico genera más confianza que solo imágenes.', opts: ['Sí', 'Quizás, con guía', 'Prefiere no'] },
    { id: 'photos', type: 'choice', q: '¿Tienen fotos y videos reales de la clínica y el equipo?', opts: ['Sí, muchos', 'Algunos', 'Casi nada'] },
    { id: 'agency', type: 'choice', q: '¿Trabajan hoy con agencia o equipo de marketing?', hint: 'No reemplazamos a nadie: sumamos.', opts: ['No', 'Agencia', 'Equipo interno', 'Ambos'] },
    { id: 'decides', type: 'choice', q: '¿Quién decide el gasto en marketing?', opts: ['Yo', 'Mi socio', 'Otra persona'] },
    { id: 'expect', type: 'multi', q: '¿Qué esperas ver en el primer mes?', opts: ['Más mensajes de pacientes', 'Respuestas más rápidas', 'Más citas agendadas', 'Mejor Instagram'] },
    { id: 'commit', type: 'choice', q: 'Para que funcione, necesitamos de su lado: contestar el mismo día a los pacientes que les pasamos, aprobar contenido en 48 horas y compartirnos fotos reales. ¿Pueden comprometerse?', opts: ['Sí', 'Sí, con ayuda', 'No por ahora'] },
  ] },
];
}
pillStyle(on, accent) {
  return 'min-height:44px;padding:0 18px;border-radius:980px;font-size:15px;color:' + (on ? '#ffffff' : '#1D1D1F') + ';border:1px solid ' + (on ? '#ffffff' : 'rgba(0,0,0,0.14)') + ';background:' + (on ? accent : 'rgba(0,0,0,0.03)');
}
submit() {
  const s = this.state;
  const payload = {
    clinic: s.clinicText, instagram: s.igOther || '', answers: s.ans, consent: s.consent === true,
    consent_version: 'aviso-v1-2026-11-09', page: location.pathname, elapsed_ms: Date.now() - this.startedAt, hp: ''
  };
  this.setState({ sending: true, sendErr: '' });
  fetch(window.MERIDIAN_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(() => { this.setState({ sending: false, step: 4, tried: false }); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} })
    .catch(() => { this.setState({ sending: false, sendErr: 'No pudimos enviar tu solicitud. Revisa tu conexión e intenta de nuevo, o escríbenos por Instagram a @_meridianmarketing.' }); });
}
setAns(id, v) { this.setState({ ans: Object.assign({}, this.state.ans, { [id]: v }) }); }
missing() {
  const { step, ans, clinicText, clinicPick, igAnswer, consent } = this.state;
  const m = [];
  if (step === 1) {
    if (!clinicText.trim()) m.push('el nombre de tu clínica');
    if (clinicPick && !igAnswer) m.push('si el Instagram es tuyo');
    if (!(ans.name || '').trim()) m.push('tu nombre');
    if (!ans.spec) m.push('tu especialidad');
    if ((ans.phone || '').replace(/\D/g, '').length < 10) m.push('un WhatsApp de 10 dígitos');
    if (!consent) m.push('aceptar el aviso de privacidad');
  }
  if (step === 3 && !ans.commit) m.push('la última pregunta');
  return m;
}
renderVals() {
const accent = this.props.accent ?? '#9B2226';
const days = this.props.days ?? '1 día hábil';
const capacity = this.props.capacity ?? '10';
const { step, ans, clinicText, clinicPick, igAnswer, igOther, consent, tried, sending, sendErr } = this.state;
const sec = step >= 1 && step <= 3 ? this.sections[step - 1] : null;
const segs = [0, 1, 2].map((i) => ({ style: 'flex:1;height:4px;border-radius:2px;background:' + (step === 4 || i < step ? accent : 'rgba(0,0,0,0.11)') }));
const qs = sec ? sec.qs.map((d) => {
  const val = ans[d.id];
  const isPills = d.type === 'choice' || d.type === 'multi';
  const opts = isPills ? d.opts.map((o) => {
    const on = d.type === 'multi' ? (val || []).includes(o) : val === o;
    return {
      label: o, on: on ? 'true' : 'false', style: this.pillStyle(on, accent),
      pick: () => {
        if (d.type === 'multi') {
          const cur = val || [];
          this.setAns(d.id, cur.includes(o) ? cur.filter((x) => x !== o) : cur.concat(o));
        } else { this.setAns(d.id, o); }
      },
    };
  }) : [];
  return {
    id: d.id, q: d.q || '', hint: d.hint || '', hasHint: !!d.hint, opt: d.optional ? '  (opcional)' : '',
    showLabel: d.type !== 'consent', isText: d.type === 'text', isPills, isClinic: d.type === 'clinic', isConsent: d.type === 'consent',
    inputType: d.inputType || 'text', ph: d.ph || '', val: typeof val === 'string' ? val : '', opts,
    onInput: (e) => this.setAns(d.id, e.target.value),
  };
}) : [];
const t = clinicText.trim().toLowerCase();
const sugg = !clinicPick && t.length >= 2 ? this.clinics.filter((c) => c.name.toLowerCase().includes(t)).map((c) => ({
  name: c.name, city: c.city, pick: () => this.setState({ clinicPick: c, clinicText: c.name, igAnswer: '' }),
})) : [];
const missing = this.missing();
const last = step === 3;
const summary = [clinicText, (clinicPick && igAnswer === 'yes') ? clinicPick.handle : igOther, ans.spec, ans.treat && 'Llenar: ' + ans.treat, ans.capacity && '+' + ans.capacity + ' consultas/mes'].filter(Boolean);
return {
  accent, days, capacity, segs, qs, sugg,
  showProgress: step >= 1 && step <= 4,
  stepLabel: step === 4 ? 'Solicitud enviada' : 'Sección ' + step + ' de 3',
  isWelcome: step === 0, isSection: !!sec, isDone: step === 4, isLast: last,
  secTitle: sec ? sec.title : '', secHint: sec ? sec.hint : '',
  clinicText, igOther, consent,
  showSugg: sugg.length > 0,
  showIgCard: !!clinicPick,
  showNoMatch: !clinicPick && t.length >= 3 && sugg.length === 0,
  igHandle: clinicPick ? clinicPick.handle : '', igName: clinicPick ? clinicPick.name : '',
  igInit: clinicPick ? clinicPick.name.charAt(0) : '',
  igYesOn: igAnswer === 'yes' ? 'true' : 'false', igNoOn: igAnswer === 'no' ? 'true' : 'false',
  igYesStyle: this.pillStyle(igAnswer === 'yes', accent), igNoStyle: this.pillStyle(igAnswer === 'no', accent),
  showIgInput: igAnswer === 'no',
  showError: (tried && missing.length > 0) || !!sendErr,
  errorText: sendErr && !missing.length ? sendErr : 'Falta: ' + missing.join(', ') + '.',
  nextLabel: sending ? 'Enviando…' : last ? 'Enviar y agendar llamada' : 'Continuar',
  nextOpacity: missing.length ? 0.6 : 1,
  firstName: (ans.name || '').trim().split(' ')[0] || 'gracias',
  summary,
  confetti: this.confetti,
  start: () => this.setState({ step: 1, tried: false }),
  slideStart: (e) => this.slideStart(e),
  back: () => this.setState({ step: Math.max(0, step - 1), tried: false }),
  next: () => { if (sending) return; if (missing.length) { this.setState({ tried: true }); } else if (last) { this.submit(); } else { this.setState({ step: step + 1, tried: false }); try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {} } },
  setClinicText: (e) => this.setState({ clinicText: e.target.value, clinicPick: null, igAnswer: '' }),
  igYes: () => this.setState({ igAnswer: 'yes' }),
  igNo: () => this.setState({ igAnswer: 'no' }),
  setIgOther: (e) => this.setState({ igOther: e.target.value }),
  toggleConsent: () => this.setState({ consent: !consent }),
};
}
}

window.addEventListener("DOMContentLoaded", function () { dcMount(Component, {"accent": "#9B2226", "days": "1 día hábil", "capacity": "10"}); });
