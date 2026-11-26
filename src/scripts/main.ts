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
   Hero entrance — the page's single orchestrated motion moment.
   Everything below the fold is static; motion elsewhere only
   answers the visitor (hover, magnetic CTA, modal).
------------------------------------------------------------- */
function playHero() {
  if (reduceMotion) return;
  const hero = document.querySelector('#home');
  if (!hero) return;
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.set('[data-hero]', { visibility: 'visible', animation: 'none' });

  const headline = hero.querySelector<HTMLElement>('[data-hero-headline]');
  if (headline) {
    const split = new SplitText(headline, { type: 'lines', linesClass: 'split-line' });
    tl.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.1 }, 0.05);
  }
  tl.from('#home [data-fade]', { y: 24, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.35);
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
  initNav();

  // Wait for web fonts so SplitText measures the final line breaks
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  fontsReady.then(() => {
    playHero();
    ScrollTrigger.refresh();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
