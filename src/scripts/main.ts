import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

/* -------------------------------------------------------------
   Smooth scroll (Lenis) + sync con GSAP
------------------------------------------------------------- */
let lenis: Lenis | null = null;

function initSmoothScroll() {
  if (reduceMotion) return;
  lenis = new Lenis({ lerp: 0.1, duration: 1.5, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Anchor links → Lenis
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        lenis?.scrollTo(target as HTMLElement, { offset: 0 });
      }
    });
  });
}

/* -------------------------------------------------------------
   Cursor personalizado (lerp con quickTo)
------------------------------------------------------------- */
function initCursor() {
  if (reduceMotion || isTouch) return;
  const dot = document.querySelector<HTMLElement>('.cursor-dot');
  const ring = document.querySelector<HTMLElement>('.cursor-ring');
  if (!dot || !ring) return;

  const xDot = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power3' });
  const yDot = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power3' });
  const xRing = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const yRing = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    xDot(e.clientX); yDot(e.clientY);
    xRing(e.clientX); yRing(e.clientY);
  });

  document.querySelectorAll('[data-hover]').forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });
}

/* -------------------------------------------------------------
   Botones / links magnéticos
------------------------------------------------------------- */
function initMagnetic() {
  if (reduceMotion || isTouch) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = 0.35;
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * strength;
      const y = (e.clientY - (r.top + r.height / 2)) * strength;
      gsap.to(el, { x, y, duration: 0.6, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/* -------------------------------------------------------------
   Preloader
------------------------------------------------------------- */
function runPreloader(onDone: () => void) {
  const pre = document.querySelector<HTMLElement>('.preloader');
  const counterEl = document.querySelector<HTMLElement>('.preloader__counter');
  const bar = document.querySelector<HTMLElement>('.preloader__bar');
  if (!pre || !counterEl) { onDone(); return; }

  if (reduceMotion) {
    gsap.set(pre, { display: 'none' });
    onDone();
    return;
  }

  document.body.style.overflow = 'hidden';
  const count = { v: 0 };
  const tl = gsap.timeline({
    onComplete: () => {
      document.body.style.overflow = '';
      onDone();
    },
  });

  tl.to(count, {
    v: 100,
    duration: 2.2,
    ease: 'power2.inOut',
    onUpdate: () => {
      counterEl.innerHTML = `${Math.round(count.v)}<span>%</span>`;
    },
  })
    .to('.preloader__counter', { y: -40, opacity: 0, duration: 0.5, ease: 'power3.in' }, '+=0.15')
    .set(bar, { transformOrigin: 'bottom', scaleY: 0 })
    .to(bar, { scaleY: 1, duration: 0.7, ease: 'power4.inOut' }, '-=0.1')
    .set(pre, { display: 'none' })
    .set(bar, { transformOrigin: 'top' })
    .to(bar, { scaleY: 0, duration: 0.7, ease: 'power4.inOut' });
}

/* -------------------------------------------------------------
   Reveals de entrada
------------------------------------------------------------- */
function initReveals() {
  if (reduceMotion) return;

  // Hero / contact: líneas grandes que suben
  gsap.utils.toArray<HTMLElement>('[data-line]').forEach((line) => {
    gsap.set(line, { yPercent: 110 });
  });

  // data-fade
  gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
    gsap.set(el, { y: 30, opacity: 0 });
  });
}

// Hero entrance timeline (después del preloader)
function playHero() {
  if (reduceMotion) return;
  const hero = document.querySelector('#home');
  if (!hero) return;
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

  const headline = hero.querySelector<HTMLElement>('[data-hero-headline]');
  if (headline) {
    const split = new SplitText(headline, { type: 'lines', linesClass: 'split-line' });
    gsap.set(split.lines, { yPercent: 110 });
    tl.to(split.lines, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.1);
  }
  tl.to('#home [data-fade]', { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 0.2);
}

// Scroll-triggered fades para el resto
function initScrollReveals() {
  if (reduceMotion) return;

  gsap.utils.toArray<HTMLElement>('[data-fade]').forEach((el) => {
    if (el.closest('#home')) return; // ya animado
    gsap.to(el, {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // Contact big line
  gsap.utils.toArray<HTMLElement>('#contact [data-line]').forEach((line) => {
    gsap.to(line, {
      yPercent: 0,
      duration: 1.1,
      ease: 'power4.out',
      scrollTrigger: { trigger: line.closest('.contact__mail'), start: 'top 85%' },
    });
  });

  // SplitText reveals
  gsap.utils.toArray<HTMLElement>('[data-splitreveal]').forEach((el) => {
    const split = new SplitText(el, { type: 'lines,words', linesClass: 'split-line' });
    gsap.set(el, { perspective: 600 });
    gsap.from(split.words, {
      yPercent: 100,
      opacity: 0,
      rotateX: -40,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.03,
      scrollTrigger: { trigger: el, start: 'top 82%' },
    });
  });
}

/* -------------------------------------------------------------
   Parallax
------------------------------------------------------------- */
function initParallax() {
  if (reduceMotion) return;
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || '0');
    gsap.to(el, {
      yPercent: amount,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/* -------------------------------------------------------------
   Contadores (about stats)
------------------------------------------------------------- */
function initCounters() {
  if (reduceMotion) return;
  document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
    const raw = el.dataset.counter || el.textContent || '';
    const num = parseInt(raw.replace(/\D/g, ''), 10);
    const suffix = raw.replace(/[0-9]/g, '');
    if (isNaN(num)) return;
    const obj = { v: 0 };
    gsap.to(obj, {
      v: num,
      duration: 1.8,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => { el.textContent = `${Math.round(obj.v)}${suffix}`; },
    });
  });
}

/* -------------------------------------------------------------
   Marquee infinito
------------------------------------------------------------- */
let marqueeTween: gsap.core.Tween | null = null;

function initMarquee() {
  if (reduceMotion) return;
  const track = document.querySelector<HTMLElement>('[data-marquee-track]');
  if (!track) return;

  marqueeTween?.kill();
  gsap.set(track, { x: 0 });

  const half = track.scrollWidth / 2;
  marqueeTween = gsap.to(track, {
    x: -half,
    duration: 18,
    ease: 'none',
    repeat: -1,
  });
}

/* -------------------------------------------------------------
   Scroll horizontal (Work) — pin + scrub
------------------------------------------------------------- */
function initHorizontalWork() {
  if (reduceMotion) return;
  const pin = document.querySelector<HTMLElement>('[data-work-pin]');
  const track = document.querySelector<HTMLElement>('[data-work-track]');
  if (!pin || !track) return;
  if (window.innerWidth < 720) return; // en móvil se lee con scroll normal

  const getDistance = () => track.scrollWidth - window.innerWidth + 40;

  gsap.to(track, {
    x: () => -getDistance(),
    ease: 'none',
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: () => '+=' + getDistance(),
      pin: true,
      scrub: 0.8,
      invalidateOnRefresh: true,
      anticipatePin: 1,
    },
  });
}

/* -------------------------------------------------------------
   Nav: ocultar al bajar, mostrar al subir
------------------------------------------------------------- */
function initNav() {
  const nav = document.querySelector<HTMLElement>('[data-nav]');
  if (!nav || reduceMotion) return;
  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      if (y > lastY && y > 200) gsap.to(nav, { yPercent: -140, duration: 0.5, ease: 'power3.out' });
      else gsap.to(nav, { yPercent: 0, duration: 0.5, ease: 'power3.out' });
      lastY = y;
    },
  });
}

/* -------------------------------------------------------------
   Boot
------------------------------------------------------------- */
function boot() {
  initSmoothScroll();
  initCursor();
  initMagnetic();
  initReveals();

  runPreloader(() => {
    playHero();
    initScrollReveals();
    initParallax();
    initCounters();
    initMarquee();
    initHorizontalWork();
    initNav();
    ScrollTrigger.refresh();
  });

  // Refresca al cargar fuentes (evita saltos de layout en el pin y en el marquee)
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      initMarquee();
    });
  }
  window.addEventListener('load', () => ScrollTrigger.refresh());

  let resizeTimer: ReturnType<typeof setTimeout>;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initMarquee, 200);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
