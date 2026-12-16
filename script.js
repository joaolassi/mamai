/* Ateliê Mamai — animações e interações */

// Troque pelo número real (DDI + DDD + número, só dígitos)
const WHATSAPP = '5500000000000';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- abertura ---------- */
document.body.classList.add('is-loading');
const start = performance.now();
window.addEventListener('load', () => {
  const wait = reduce ? 0 : Math.max(0, 1300 - (performance.now() - start));
  setTimeout(() => {
    document.body.classList.add('loaded');
    document.body.classList.remove('is-loading');
  }, wait);
});

/* ---------- aparecer ao rolar ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
$$('[data-reveal], .signature').forEach((el) => io.observe(el));

/* ---------- texto que acende palavra por palavra ---------- */
const words = $('.words');
const highlight = ['novelo', 'paciência,', 'cuidado', 'quem', 'faz.'];
words.innerHTML = words.textContent.trim().split(/\s+/)
  .map((w) => `<span class="w${highlight.includes(w) ? ' hl' : ''}">${w}</span>`).join(' ');
const wordEls = $$('.w', words);

/* ---------- fio do processo ---------- */
const procSection = $('#processo');
const live = $('.process__thread .live');
const needle = $('.process__thread .needle');
const steps = $$('.step');
const len = live.getTotalLength();
live.style.strokeDasharray = len;
live.style.strokeDashoffset = len;

/* ---------- nav, progresso, parallax ---------- */
const nav = $('.nav');
const bar = $('.progress span');
const spool = $('[data-rotate]');
const speedEls = $$('[data-speed]');
let lastY = scrollY;

function onScroll() {
  const y = scrollY;
  const vh = innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  nav.classList.toggle('is-scrolled', y > 30);
  if (!nav.classList.contains('is-open')) {
    nav.classList.toggle('is-hidden', y > lastY && y > 400);
  }
  lastY = y;

  // palavras
  const wr = words.getBoundingClientRect();
  const wp = clamp((vh * 0.85 - wr.top) / (wr.height + vh * 0.35));
  const lit = Math.round(wp * wordEls.length);
  wordEls.forEach((w, i) => w.classList.toggle('lit', i < lit));

  // carretel gira com a rolagem
  if (spool) spool.style.setProperty('--rot', `${-8 + y * 0.06}deg`);

  // fio do processo + agulha
  const pr = procSection.getBoundingClientRect();
  const p = clamp((vh * 0.7 - pr.top) / (pr.height * 0.75));
  live.style.strokeDashoffset = len * (1 - p);
  const at = len * p;
  const pt = live.getPointAtLength(at);
  const ahead = live.getPointAtLength(Math.min(len, at + 1));
  const ang = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180 / Math.PI;
  needle.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang})`);
  needle.style.opacity = p > 0.01 && p < 0.99 ? 1 : 0;
  steps.forEach((s, i) => s.classList.toggle('is-active', p >= (i + 0.35) / steps.length));

  // parallax leve
  speedEls.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    el.style.transform = `translateY(${(r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed)}px) rotate(${y * 0.05}deg)`;
  });
}
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { onScroll(); ticking = false; });
}, { passive: true });
addEventListener('resize', onScroll);
onScroll();

/* ---------- menu mobile ---------- */
const burger = $('.nav__burger');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
});
$$('.nav__links a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
}));

/* ---------- parallax do hero com o mouse ---------- */
const hero = $('.hero');
const layers = $$('.layer[data-depth]');
if (finePointer && !reduce) {
  hero.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach((l) => {
      const d = parseFloat(l.dataset.depth);
      l.style.setProperty('--px', `${-nx * d}px`);
      l.style.setProperty('--py', `${-ny * d}px`);
    });
  });
  hero.addEventListener('mouseleave', () => layers.forEach((l) => {
    l.style.setProperty('--px', '0px');
    l.style.setProperty('--py', '0px');
  }));
}

/* ---------- cartões com inclinação 3D ---------- */
if (finePointer && !reduce) {
  $$('.tilt').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.transition = 'transform .15s ease-out, box-shadow .5s';
      el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 12}deg)`;
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1), box-shadow .5s';
      el.style.transform = '';
    });
  });

  /* botões magnéticos */
  $$('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

/* ---------- filtro de peças (com animação FLIP) ---------- */
const grid = $('.grid');
const cards = $$('.card', grid);
const tabs = $$('.filters button');
const pill = $('.filters__pill');

function movePill() {
  const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  pill.style.left = `${active.offsetLeft}px`;
  pill.style.top = `${active.offsetTop}px`;
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.height = `${active.offsetHeight}px`;
}

function applyFilter(cat) {
  tabs.forEach((t) => t.setAttribute('aria-selected', t.dataset.filter === cat));
  movePill();
  const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
  cards.forEach((c) => c.classList.toggle('is-hidden', cat !== 'all' && c.dataset.cat !== cat));
  if (reduce) return;
  cards.forEach((c, i) => {
    if (c.classList.contains('is-hidden')) return;
    c.classList.add('in');
    const f = first.get(c);
    const l = c.getBoundingClientRect();
    if (f.width === 0) {
      c.animate([
        { opacity: 0, transform: 'translateY(30px) scale(.9)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 650, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    } else {
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      if (dx || dy) {
        c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
          { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    }
  });
}
tabs.forEach((t) => t.addEventListener('click', () => applyFilter(t.dataset.filter)));
addEventListener('resize', movePill);
document.fonts?.ready.then(movePill);
movePill();

// cartões de categoria levam para a vitrine já filtrada
$$('.cat[data-filter]').forEach((c) => c.addEventListener('click', () => {
  $('#pecas').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  setTimeout(() => applyFilter(c.dataset.filter), reduce ? 0 : 450);
}));

/* ---------- favoritos com explosão de pontinhos ---------- */
const burstColors = ['#6b4aa0', '#c9a24c', '#2f6f5e', '#b9a6d9'];
$$('.fav').forEach((b) => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  if (!on || reduce) return;
  for (let i = 0; i < 10; i++) {
    const dot = document.createElement('i');
    const a = (i / 10) * Math.PI * 2;
    const dist = 26 + Math.random() * 12;
    dot.style.setProperty('--tx', `${Math.cos(a) * dist}px`);
    dot.style.setProperty('--ty', `${Math.sin(a) * dist}px`);
    dot.style.setProperty('--c', burstColors[i % burstColors.length]);
    b.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove());
  }
}));

/* ---------- WhatsApp ---------- */
const toast = $('.toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
}
const whatsUrl = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
$$('.card__buy').forEach((b) => b.addEventListener('click', () => {
  showToast(`Abrindo o WhatsApp para “${b.dataset.product}” 🧶`);
  setTimeout(() => window.open(whatsUrl(`Olá! Tenho interesse na peça: ${b.dataset.product}`), '_blank', 'noopener'), 500);
}));
$$('[data-whats]').forEach((a) => {
  a.href = whatsUrl('Olá! Queria conversar sobre uma encomenda sob medida.');
  a.target = '_blank';
  a.rel = 'noopener';
});

/* ---------- contadores ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target;
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const fmt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduce) { el.textContent = fmt(target); return; }
    const dur = 2000;
    const t0 = performance.now();
    (function tick(now) {
      const k = clamp((now - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(target * eased);
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- depoimentos ---------- */
const slides = $$('.slide');
const dotsWrap = $('.slider__dots');
const DUR = 6000;
let current = 0;
let timer;
const dots = slides.map((_, i) => {
  const d = document.createElement('button');
  d.setAttribute('aria-label', `Depoimento ${i + 1}`);
  d.style.setProperty('--dur', `${DUR}ms`);
  d.addEventListener('click', () => go(i));
  dotsWrap.appendChild(d);
  return d;
});
function go(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, k) => s.classList.toggle('is-active', k === current));
  dots.forEach((d, k) => {
    d.classList.remove('is-active');
    if (k === current) { void d.offsetWidth; d.classList.add('is-active'); }
  });
  clearTimeout(timer);
  if (!reduce) timer = setTimeout(() => go(current + 1), DUR);
}
$$('.slider__btn').forEach((b) => b.addEventListener('click', () => go(current + Number(b.dataset.dir))));
go(0);

/* ---------- fio de lã pendurado no cursor ---------- */
(function threadCursor() {
  if (!finePointer || reduce) return;
  const canvas = $('#thread');
  const ctx = canvas.getContext('2d');
  const N = 22;
  const SEG = 7;
  let w, h, dpr;
  let mouse = null;
  let idle = 0;
  const pts = [];

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);
  addEventListener('mousemove', (e) => {
    if (!mouse) {
      for (let i = 0; i < N; i++) pts.push({ x: e.clientX, y: e.clientY + i * SEG, ox: e.clientX, oy: e.clientY + i * SEG });
    }
    mouse = { x: e.clientX, y: e.clientY };
    idle = 0;
  });
  document.addEventListener('mouseleave', () => { mouse = null; pts.length = 0; });

  function frame() {
    ctx.clearRect(0, 0, w, h);
    if (mouse && pts.length) {
      idle++;
      pts[0].x = mouse.x + 2; pts[0].y = mouse.y + 18;
      for (let i = 1; i < N; i++) {
        const p = pts[i];
        const vx = (p.x - p.ox) * 0.94;
        const vy = (p.y - p.oy) * 0.94;
        p.ox = p.x; p.oy = p.y;
        p.x += vx; p.y += vy + 0.45;
      }
      for (let k = 0; k < 4; k++) {
        for (let i = 1; i < N; i++) {
          const a = pts[i - 1], b = pts[i];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - SEG) / d;
          if (i === 1) { b.x -= dx * diff; b.y -= dy * diff; }
          else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
        }
        pts[0].x = mouse.x + 2; pts[0].y = mouse.y + 18;
      }
      const alpha = clamp(1 - (idle - 240) / 120, 0.35, 1);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < N - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
      ctx.strokeStyle = `rgba(107, 74, 160, ${0.85 * alpha})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();
      // pontinha do fio, um pouco desfiada
      const end = pts[N - 1];
      ctx.fillStyle = `rgba(107, 74, 160, ${0.85 * alpha})`;
      ctx.beginPath();
      ctx.arc(end.x, end.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---------- gatinho correndo pela tela atrás do novelo ---------- */
(function runningKitten() {
  if (reduce) return;
  const runner = $('.runner');
  const kitten = $('.run-cat');
  const SPEED = 0.3; // px por ms
  let toRight = true;
  let running = false;

  function hop() {
    kitten.classList.remove('hop');
    void kitten.offsetWidth;
    kitten.classList.add('hop');
  }
  kitten.addEventListener('animationend', (e) => { if (e.animationName === 'hop') kitten.classList.remove('hop'); });
  kitten.addEventListener('click', () => { hop(); showToast('Miau! 🐾'); });

  function schedule(ms = 8000 + Math.random() * 7000) { setTimeout(run, ms); }

  function run() {
    if (document.hidden || running) { schedule(3000); return; }
    running = true;
    const w = runner.offsetWidth;
    const vw = document.documentElement.clientWidth;
    const from = toRight ? -w - 20 : vw + 20;
    const to = toRight ? vw + 20 : -w - 20;
    const flip = toRight ? '' : ' scaleX(-1)';
    const duration = (vw + w + 40) / SPEED;
    runner.style.visibility = 'visible';
    const anim = runner.animate(
      [{ transform: `translateX(${from}px)${flip}` }, { transform: `translateX(${to}px)${flip}` }],
      { duration, easing: 'linear', fill: 'forwards' }
    );
    setTimeout(hop, duration * (0.3 + Math.random() * 0.4));
    anim.onfinish = () => {
      runner.style.visibility = 'hidden';
      running = false;
      toRight = !toRight;
      schedule();
    };
  }

  // primeira corrida logo depois da abertura
  addEventListener('load', () => schedule(3200));
})();
