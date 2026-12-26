// Hová menjen az űrlap? Üresen a látogató levelezője nyílik meg.
// Web3Forms-kulccsal (web3forms.com) közvetlenül e-mailben érkezik.
const URLAP_KULCS = '';
const EMAIL = 'info@vofelyetek.hu';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
if (location.protocol === 'file:') $$('a[href]').forEach((a) => { const h = a.getAttribute('href'); if (h === './') a.href = 'index.html'; else if (/^[a-z-]+(#.*)?$/.test(h)) a.href = h.replace(/^([a-z-]+)/, '$1.html'); });

// menü
const gomb = $('.burger'), menu = $('#fomenu');
const nyit = (be) => { [gomb, menu].forEach((e) => { e.dataset.open = be; }); gomb.setAttribute('aria-expanded', be); gomb.setAttribute('aria-label', be ? 'Menü bezárása' : 'Menü megnyitása'); };
gomb.addEventListener('click', () => nyit(gomb.dataset.open !== 'true'));
$('.hd').addEventListener('keydown', (e) => { if (e.key === 'Escape' && gomb.dataset.open === 'true') { nyit(false); gomb.focus(); } });

// főoldal: nyitóvideó, képsor, véleménysáv
class Fooldal {
  constructor() {
    this.vid = (e) => { this.el = e; };
    this.vidm = (e) => { this.elm = e; };
    this.strip = (e) => { this.st = e; };
    this.fut = (e) => { this.fu = e; };
  }
  componentDidMount() {
    const d = this.el, m = this.elm; if (!d || !m) return;
    d.muted = true; m.muted = true;
    this.sm = window.matchMedia('(max-width: 700px)');
    this.mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.sync = () => {
      const v = this.sm.matches ? m : d, o = this.sm.matches ? d : m;
      o.pause();
      if (this.mq.matches) v.pause(); else { const p = v.play(); if (p) p.catch(() => {}); }
    };
    this.sm.addEventListener('change', this.sync);
    this.mq.addEventListener('change', this.sync);
    this.sync();
    this.startReviews();
  }
  startReviews() {
    const box = this.fu; if (!box) return;
    const row = box.firstElementChild, card = () => row.children[1].offsetLeft - row.children[0].offsetLeft;
    const half = () => row.children[row.children.length / 2].offsetLeft - row.children[0].offsetLeft;
    const m = this.rv = { x: 0, v: 0, drift: 0, goal: null, down: false, hover: false, hold: 0, seen: true, last: 0 };
    const put = () => { const h = half(); if (!h) return; const w = ((m.x % h) + h) % h; if (m.goal !== null) m.goal += w - m.x; m.x = w; row.style.transform = 'translate3d(' + -w + 'px,0,0)'; };
    const tick = (t) => {
      m.raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - (m.last || t)) / 1000); m.last = t;
      if (!m.seen || !dt) return;
      const free = !m.down && !m.hover && m.goal === null && t > m.hold && !this.mq.matches && !box.matches(':focus-visible');
      m.drift += ((free ? 34 : 0) - m.drift) * Math.min(1, dt * 3);
      if (m.goal !== null) {
        m.x += (m.goal - m.x) * (this.mq.matches ? 1 : 1 - Math.exp(-dt * 8));
        if (Math.abs(m.goal - m.x) < 0.4) { m.x = m.goal; m.goal = null; }
      } else if (!m.down) { m.x += (m.v + m.drift) * dt; m.v *= Math.exp(-dt * 4); if (Math.abs(m.v) < 4) m.v = 0; }
      put();
    };
    this.stepReviews = (d) => {
      const c = card(); m.v = 0; m.drift = 0; m.hold = performance.now() + 3500;
      const off = box.clientWidth > 700 ? 92 : 24, from = ((m.goal === null ? m.x : m.goal) + off) / c;
      m.goal = (d > 0 ? Math.floor(from + 0.05) + 1 : Math.ceil(from - 0.05) - 1) * c - off;
    };
    const on = (e, f, o) => { box.addEventListener(e, f, o); };
    on('pointerenter', (e) => { if (e.pointerType === 'mouse') m.hover = true; });
    on('pointerleave', () => { m.hover = false; });
    on('pointerdown', (e) => { if (e.button) return; m.down = true; m.goal = null; m.v = 0; m.px = e.clientX; m.pt = e.timeStamp; box.setPointerCapture(e.pointerId); box.dataset.drag = '1'; });
    on('pointermove', (e) => {
      if (!m.down) return;
      const d = m.px - e.clientX, s = Math.max(1, e.timeStamp - m.pt) / 1000;
      m.x += d; m.v = m.v * 0.6 + (d / s) * 0.4; m.px = e.clientX; m.pt = e.timeStamp; put();
    });
    const up = (e) => { if (!m.down) return; m.down = false; if (e.timeStamp - m.pt > 90 || this.mq.matches) m.v = 0; m.v = Math.max(-2600, Math.min(2600, m.v)); m.hold = performance.now() + 1800; delete box.dataset.drag; };
    on('pointerup', up); on('pointercancel', up);
    on('wheel', (e) => {
      const d = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (!d || (!e.shiftKey && Math.abs(e.deltaX) <= Math.abs(e.deltaY))) return;
      e.preventDefault(); m.goal = null; m.v = 0; m.x += d; m.hold = performance.now() + 1800; put();
    }, { passive: false });
    on('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.stepReviews(e.key === 'ArrowRight' ? 1 : -1); } });
    this.io = new IntersectionObserver((r) => { m.seen = r[r.length - 1].isIntersecting; }); this.io.observe(box);
    m.raf = requestAnimationFrame(tick);
  }
  componentWillUnmount() { if (this.rv) cancelAnimationFrame(this.rv.raf); if (this.io) this.io.disconnect(); if (this.mq) { this.mq.removeEventListener('change', this.sync); this.sm.removeEventListener('change', this.sync); } }
  more() {
    const s = this.st; if (!s) return;
    const end = s.scrollLeft + s.clientWidth >= s.scrollWidth - 10;
    s.scrollTo({ left: end ? 0 : s.scrollLeft + s.clientWidth * 0.7, behavior: this.mq && this.mq.matches ? 'auto' : 'smooth' });
  }
}
if ($('[data-ref="fut"]')) {
  const f = new Fooldal();
  ['vid', 'vidm', 'strip', 'fut'].forEach((r) => f[r]($('[data-ref="' + r + '"]')));
  const tesz = { more: () => f.more(), prev: () => f.stepReviews(-1), next: () => f.stepReviews(1) };
  $$('[data-tesz]').forEach((b) => { if (tesz[b.dataset.tesz]) b.addEventListener('click', tesz[b.dataset.tesz]); });
  f.componentDidMount();
}

// űrlap
$$('[data-urlap]').forEach((form) => {
  const uz = form.querySelector('[data-uzenet]');
  const szol = (t, c) => { uz.textContent = t; uz.className = 'uz ' + c; };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mezok = [...form.elements].filter((x) => x.name);
    mezok.forEach((x) => x.removeAttribute('aria-invalid'));
    const rossz = mezok.filter((x) => !x.checkValidity());
    if (rossz.length) { rossz.forEach((x) => x.setAttribute('aria-invalid', 'true')); rossz[0].focus(); szol('Kérem, töltse ki helyesen a megjelölt mezőket.', 'hiba'); return; }
    const adat = {};
    mezok.forEach((x) => { if (x.value) adat[form.querySelector('label[for="' + x.id + '"]').textContent.replace(' *', '')] = x.value; });
    const targy = 'Időpontkérés a weboldalról: ' + form.elements.datum.value;
    if (!URLAP_KULCS) {
      const t = Object.entries(adat).map(([k, v]) => k + ': ' + v).join('\n');
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(targy) + '&body=' + encodeURIComponent(t);
      szol('Megnyitottam a levelezőjét a kitöltött üzenettel. Ha nem nyílt meg, hívjon: +36 30 989 6468', 'jo'); return;
    }
    const b = form.querySelector('[type=submit]'); b.disabled = true; szol('Küldés…', '');
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: URLAP_KULCS, subject: targy, replyto: form.elements.mail.value, ...adat }) });
      if (!r.ok) throw 0;
      form.reset(); szol('Köszönöm, megkaptam! E-mailben válaszolok, hogy ott tudok-e lenni.', 'jo');
    } catch { szol('Most nem sikerült elküldeni. Kérem, hívjon: +36 30 989 6468', 'hiba'); }
    b.disabled = false;
  });
});
