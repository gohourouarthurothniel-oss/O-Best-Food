/* =========================================================
   Maison Meree des Crêpes — écran de chargement
   Le voile reste bref, rend le focus au site et n’empêche
   jamais l’accès si une ressource traîne.
   ========================================================= */

(function () {
  'use strict';

  const root = document.documentElement;
  const loader = document.getElementById('site-loader');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!loader) {
    root.classList.remove('is-loading');
    root.classList.add('is-ready');
    return;
  }

  root.classList.add('is-loading');

  const MIN_VISIBLE = reduceMotion ? 80 : 520;
  const MAX_VISIBLE = reduceMotion ? 320 : 1200;
  const EXIT_DURATION = reduceMotion ? 40 : 420;
  const startTime = window.performance && window.performance.now
    ? window.performance.now()
    : Date.now();

  const locked = [];

  function lockPage() {
    document.body.setAttribute('aria-busy', 'true');
    Array.from(document.body.children).forEach((element) => {
      if (element === loader) return;
      if (element.tagName === 'SCRIPT' || element.tagName === 'NOSCRIPT') return;
      if (!('inert' in element)) return;
      element.inert = true;
      locked.push(element);
    });
  }

  function unlockPage() {
    document.body.removeAttribute('aria-busy');
    locked.forEach((element) => {
      element.inert = false;
    });
    locked.length = 0;
  }

  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;

    root.classList.add('is-ready');
    root.classList.remove('is-loading');
    unlockPage();
    loader.classList.add('is-done');
    document.dispatchEvent(new CustomEvent('site:ready'));

    window.setTimeout(() => {
      loader.hidden = true;
      loader.setAttribute('aria-hidden', 'true');
    }, EXIT_DURATION);
  }

  function now() {
    return window.performance && window.performance.now
      ? window.performance.now()
      : Date.now();
  }

  function scheduleFinish() {
    const elapsed = now() - startTime;
    window.setTimeout(finish, Math.max(0, MIN_VISIBLE - elapsed));
  }

  lockPage();

  if (document.readyState === 'complete') {
    scheduleFinish();
  } else {
    window.addEventListener('load', scheduleFinish, { once: true });
  }

  /* Si une image ou une police bloque le chargement, on lève le voile
     au bout d’un délai court : le site reste utilisable. */
  window.setTimeout(finish, MAX_VISIBLE);
})();
