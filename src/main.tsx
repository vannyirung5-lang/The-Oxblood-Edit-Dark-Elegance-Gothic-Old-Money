import React from 'react';
import ReactDOM from 'react-dom/client';
import Router from './Router';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router />
  </React.StrictMode>
);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateCount(el: HTMLElement) {
  const target = parseInt(el.dataset.count || el.textContent || '0', 10);
  if (!target || reduce) { el.textContent = String(target); return; }
  const start = performance.now();
  const dur = 1100;
  function tick(now: number) {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function setup() {
  if (reduce) return;

  // Mark elements for scroll reveal
  const targets: HTMLElement[] = [];
  document
    .querySelectorAll<HTMLElement>('section h1, section h2, section h3, section p, .card, article, .quiz-option, .btn, .editorial-img, .premium-rule, form, label')
    .forEach((el) => {
      if (el.closest('header')) return;
      el.classList.add('pre-reveal');
      targets.push(el);
    });

  // Stagger siblings inside the same parent
  const groups = new Map<Element, number>();
  targets.forEach((el) => {
    const parent = el.parentElement!;
    const i = groups.get(parent) || 0;
    el.style.setProperty('--d', `${Math.min(i * 70, 420)}ms`);
    groups.set(parent, i + 1);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const el = e.target as HTMLElement;
          el.classList.add('in-view');
          el.querySelectorAll<HTMLElement>('[data-count]').forEach(animateCount);
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
  );

  targets.forEach((el) => io.observe(el));

  // Count-up for stat numbers (no data-count: tag the big gold numbers)
  document.querySelectorAll<HTMLElement>('[data-stat] .font-display, #home .font-display').forEach((el) => {
    const t = el.textContent?.trim() || '';
    if (/^\d+$/.test(t) && t.length <= 3) {
      el.dataset.count = t;
      el.textContent = '0';
    }
  });

  // Hero parallax + candle drift on scroll
  const hero = document.getElementById('home');
  const img = hero?.querySelector<HTMLElement>('.editorial-img');
  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (img && y < 900) img.style.transform = `scale(1.06) translateY(${y * 0.06}px)`;
        document.querySelectorAll<HTMLElement>('.candle').forEach((c, i) => {
          if (y < 1400) c.style.transform = `translateY(${y * (i ? 0.08 : -0.05)}px)`;
        });
        ticking = false;
      });
    },
    { passive: true }
  );
}

// Run after React paints
requestAnimationFrame(() => requestAnimationFrame(setup));
