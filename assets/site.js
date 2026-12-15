/* Compositions website behaviour */
{
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hd = document.querySelector('.hd');
  const top = document.querySelector('.totop');
  const bar = document.querySelector('.progress');

  /* Header: solid after the hero, hides on scroll down, returns on scroll up */
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (hd) {
      hd.classList.toggle('solid', y > 40);
      hd.classList.toggle('up', y > 400 && y > lastY && !document.body.classList.contains('menu-open'));
    }
    if (top) top.classList.toggle('on', y > 900);
    if (bar) {
      const h = document.body.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* Mobile menu */
  const burger = document.querySelector('.burger');
  if (burger) {
    const set = (open) => {
      document.body.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
    document.querySelectorAll('.hd nav a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* Reveal on scroll */
  const els = document.querySelectorAll('.rise, .lines, .sharpen');
  const startReveal = () => {
  if ('IntersectionObserver' in window && !reduce) {
    const revealer = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revealer.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => revealer.observe(el));
  } else {
    els.forEach((el) => el.classList.add('in'));
  }
  };
  let introRunning = false;
  try { introRunning = !!document.getElementById('intro') && sessionStorage.getItem('cmp-intro') !== '1' && !reduce; } catch (e) { introRunning = false; }
  if (!introRunning) startReveal();

  /* Parallax for hero and photo bands */
  const px = Array.from(document.querySelectorAll('[data-px]'));
  const morph = document.querySelector('.morph');
  let ticking = false;
  const frame = () => {
    const vh = window.innerHeight;
    px.forEach((el) => {
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) return;
      const k = Number(el.dataset.px) || 0.15;
      el.style.transform = 'translate3d(0,' + (-(box.top + box.height / 2 - vh / 2) * k).toFixed(1) + 'px,0)';
    });
    if (morph) {
      const r = morph.getBoundingClientRect();
      const span = r.height - vh;
      const p = Math.min(1, Math.max(0, (-r.top - span * 0.15) / (span * 0.6)));
      morph.style.setProperty('--p', p.toFixed(3));
    }
    ticking = false;
  };
  if (!reduce && (px.length || morph)) {
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener('resize', frame);
    frame();
  } else if (morph) {
    morph.style.setProperty('--p', '1');
  }

  /* "Which sounds like your week?" */
  const chips = document.querySelectorAll('.chip');
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
    document.querySelectorAll('.answer .a').forEach((a) => a.classList.toggle('on', a.id === c.dataset.for));
    const hint = document.querySelector('.answer .hint');
    if (hint) hint.hidden = true;
    if (window.innerWidth < 860) document.getElementById(c.dataset.for).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  }));

  /* Accordions: animate on open, open from a hash */
  document.querySelectorAll('.acc details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) d.classList.add('anim'); }));
  const openHash = () => {
    const id = location.hash.slice(1);
    if (!id) return;
    const t = document.getElementById(id);
    if (t && t.tagName === 'DETAILS') t.open = true;
  };
  openHash();
  window.addEventListener('hashchange', openHash);

  /* Sideways story slider */
  document.querySelectorAll('.slider').forEach((s) => {
    const track = s.querySelector('.track');
    const prev = s.querySelector('[data-dir="-1"]');
    const next = s.querySelector('[data-dir="1"]');
    const step = (dir) => {
      const card = track.querySelector('.card');
      const w = card ? card.getBoundingClientRect().width + 14 : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
    };
    const state = () => {
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    if (prev) prev.addEventListener('click', () => step(-1));
    if (next) next.addEventListener('click', () => step(1));
    track.addEventListener('scroll', state, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    state();
  });

  /* Opening logo reveal: once per visit */
  const intro = document.getElementById('intro');
  if (intro) {
    let seen = false;
    try { seen = sessionStorage.getItem('cmp-intro') === '1'; } catch (e) {}
    if (seen || reduce) {
      intro.remove();
    } else {
      try { sessionStorage.setItem('cmp-intro', '1'); } catch (e) {}
      doc.style.overflow = 'hidden';
      const tiles = Array.from(intro.querySelectorAll('.t'));
      const from = [[-60, -40], [40, -70], [-20, 60], [90, 20], [-80, 50], [60, 70]];
      tiles.forEach((t, i) => {
        const f = from[i % from.length];
        t.style.transform = 'translate(' + f[0] + 'px,' + f[1] + 'px) scale(.4)';
      });
      const order = tiles.filter((t) => !t.classList.contains('acc')).concat(tiles.filter((t) => t.classList.contains('acc')));
      order.forEach((t, i) => setTimeout(() => { t.style.opacity = '1'; t.style.transform = 'none'; }, 150 + i * 140));
      const t1 = 150 + order.length * 140 + 350;
      let fin = false;
      const done = () => {
        if (fin) return; fin = true;
        intro.classList.add('go');
        setTimeout(startReveal, 250);
        doc.style.overflow = '';
        setTimeout(() => intro.remove(), 1000);
      };
      const a = setTimeout(() => intro.classList.add('wm'), t1);
      const b = setTimeout(done, t1 + 1250);
      const skip = () => { clearTimeout(a); clearTimeout(b); done(); };
      intro.addEventListener('click', skip);
      document.addEventListener('keydown', function k() { skip(); document.removeEventListener('keydown', k); });
    }
  }

  /* Contact form: preset choice from links, submit to Netlify Forms */
  const form = document.querySelector('form.form');
  if (form) {
    const params = new URLSearchParams(location.search);
    const want = params.get('start') || (location.hash === '#portfolio' ? 'portfolio' : '');
    if (want) {
      const v = want.replace(/[^a-z-]/g, '');
      const sel = form.querySelector('select[name="interest"]');
      if (sel && sel.querySelector('option[value="' + v + '"]')) sel.value = v;
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = form.querySelector('.err');
      err.style.display = 'none';
      const body = new URLSearchParams(new FormData(form)).toString();
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); form.classList.add('sent'); form.querySelector('.ok').focus(); })
        .catch(() => { err.style.display = 'block'; });
    });
  }
}

document.querySelectorAll('.yr').forEach(function(e){e.textContent=new Date().getFullYear()});
