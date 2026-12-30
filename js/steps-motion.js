/* =========================================================
   O'Best Food : stepper « Commander »
   Inspiré des composants installés dans .agents/skills :
   - Progress Tracker (AffectUI) : barre animée, coches qui se dessinent,
     lecture automatique qui s'arrête à la première interaction.
   - Animated Beam (Magic UI) : un faisceau voyage le long du tracé.
   - Number Ticker : le compteur « Étape Archiv » se met à jour à chaque pas.
   Source : le défilement épinglé (scrollcraft) reste le moteur principal ;
   la lecture automatique et les clics guident seulement la mise en valeur.
   Tout est désactivé avec prefers-reduced-motion.
   ========================================================= */

(function () {
  'use strict';

  var section = document.getElementById('commander');
  if (!section) return;

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var gsap = window.gsap;

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  var steps = $$('.step', section);
  var heads = $$('[data-step-target]', section);
  var nodes = $$('.steps-node', section);
  var photos = $$('.step-photo', section);
  var progress = $('.steps-progress', section);
  var fill = $('.steps-progress__fill', section);
  var counter = $('[data-steps-current]', section);
  var toggle = $('[data-steps-toggle]', section);
  var fillPath = document.getElementById('steps-fill-path');
  var pulse = document.getElementById('steps-pulse');
  var halo = document.getElementById('steps-pulse-halo');
  var titleLines = $$('.steps-line__inner', section);
  var photosWrap = $('.steps-photos', section);

  if (!steps.length) return;

  var reduce = reduceQuery.matches;
  var active = 0;
  var inView = false;
  var hovered = false;
  var focused = false;
  var userPaused = false;
  var lastChange = 0;
  var resumeAt = 0;
  var lastScrollStep = -1;
  var rafTicking = false;
  var pulseState = { t: 0 };
  var pulseTween = null;
  var pathLength = 0;

  function clampProgress(value) {
    return Math.min(1, Math.max(0, value));
  }

  function placePulse(t) {
    if (!fillPath || !pulse || !halo || !pathLength) return;
    var point = fillPath.getPointAtLength(pathLength * clampProgress(t));
    pulse.setAttribute('cx', point.x.toFixed(1));
    pulse.setAttribute('cy', point.y.toFixed(1));
    halo.setAttribute('cx', point.x.toFixed(1));
    halo.setAttribute('cy', point.y.toFixed(1));
    fillPath.style.strokeDashoffset = String(1 - clampProgress(t));
  }

  function setActive(index, source) {
    var next = Math.min(2, Math.max(0, index));
    var changed = next !== active;
    active = next;
    lastChange = Date.now();

    steps.forEach(function (step, i) {
      var isActive = i === active;
      var isDone = i < active;
      step.classList.toggle('is-active', isActive);
      step.classList.toggle('is-done', isDone);
      var head = $('[data-step-target]', step);
      if (head) head.setAttribute('aria-expanded', String(isActive));
    });

    nodes.forEach(function (node, i) {
      var isActive = i === active;
      var isDone = i < active;
      node.classList.toggle('is-active', isActive);
      node.classList.toggle('is-done', isDone);
      node.querySelector('span').textContent = String(i + 1);
      if (isActive) {
        node.setAttribute('aria-current', 'step');
      } else {
        node.removeAttribute('aria-current');
      }
    });

    photos.forEach(function (photo, i) {
      photo.classList.toggle('is-active', i === active);
    });

    if (progress) {
      progress.setAttribute('aria-valuenow', String(active + 1));
      progress.setAttribute('aria-valuetext', 'Étape ' + (active + 1) + ' sur 3');
      if (fill) {
        fill.style.transform = 'scaleX(' + ((active + 1) / 3).toFixed(3) + ')';
        if (changed && !reduce) {
          progress.classList.remove('is-sweep');
          void progress.offsetWidth;
          progress.classList.add('is-sweep');
        }
      }
    }
    if (counter) counter.textContent = String(active + 1);

    if (reduce && fillPath) {
      pulseState.t = active / 2;
      placePulse(pulseState.t);
    }

    if (!reduce && gsap && fillPath) {
      if (pulseTween) pulseTween.kill();
      pulseTween = gsap.to(pulseState, {
        t: active / 2,
        duration: changed ? 0.85 : 0.01,
        ease: 'power2.inOut',
        onUpdate: function () {
          placePulse(pulseState.t);
        }
      });
    }
  }

  function pauseAutoplay(duration) {
    resumeAt = Date.now() + duration;
  }

  /* ---------- Lecture automatique (arrêtée par toute interaction) ---------- */
  var autoplayTimer = 0;

  function autoplayTick() {
    if (reduce || userPaused || !inView || hovered || focused) return;
    if (Date.now() < resumeAt) return;
    if (Date.now() - lastChange < 2200) return;
    setActive((active + 1) % 3, 'auto');
  }

  function startAutoplay() {
    if (reduce || autoplayTimer) return;
    autoplayTimer = window.setInterval(autoplayTick, 250);
  }

  function stopAutoplay() {
    if (autoplayTimer) window.clearInterval(autoplayTimer);
    autoplayTimer = 0;
  }

  /* ---------- Clics : lignes d'étapes et nœuds du tracé ---------- */
  heads.forEach(function (control) {
    control.addEventListener('click', function () {
      var index = Number(control.getAttribute('data-step-target')) || 0;
      setActive(index, 'user');
      pauseAutoplay(9000);
      focused = false;
    });
  });

  if (toggle) {
    toggle.addEventListener('click', function () {
      userPaused = !userPaused;
      toggle.setAttribute('aria-pressed', String(userPaused));
      toggle.setAttribute('aria-label', userPaused
        ? 'Reprendre la démonstration'
        : 'Mettre la démonstration en pause');
      if (!userPaused) {
        lastChange = Date.now();
        resumeAt = 0;
        /* Reprise explicite prioritaire sur les pauses survol/focus : le curseur
           est sur le bouton et le clic y laisse le focus, sans quoi la démo
           resterait bloquée indéfiniment. */
        hovered = false;
        focused = false;
      } else if (pulseTween) {
        /* Pause immédiate : le faisceau se pose sur le nœud courant. */
        pulseTween.progress(1);
      }
    });
  }

  /* Pause au survol limitée aux contrôles : la section épinglée couvre tout
     l'écran, écouter la section entière mettrait la démo en pause en permanence. */
  [$('.steps-stage__copy', section), $('.steps-visual', section)].forEach(function (zone) {
    if (!zone) return;
    zone.addEventListener('pointerenter', function () { hovered = true; });
    zone.addEventListener('pointerleave', function () { hovered = false; });
  });
  section.addEventListener('focusin', function () { focused = true; });
  section.addEventListener('focusout', function (event) {
    if (!section.contains(event.relatedTarget)) focused = false;
  });

  /* ---------- Pilotage par le défilement épinglé ---------- */
  function readScrollProgress() {
    var raw = section.style.getPropertyValue('--sc-p');
    var value = parseFloat(raw);
    return Number.isFinite(value) ? clampProgress(value) : 0;
  }

  function onScroll() {
    if (rafTicking) return;
    rafTicking = true;
    window.requestAnimationFrame(function () {
      rafTicking = false;
      var p = readScrollProgress();
      var scrollStep = p <= 0.34 ? 0 : (p <= 0.67 ? 1 : 2);
      if (scrollStep !== lastScrollStep) {
        lastScrollStep = scrollStep;
        /* En pause manuelle, le défilement ne change plus l’étape affichée. */
        if (userPaused) return;
        if (scrollStep !== active) {
          setActive(scrollStep, 'scroll');
          pauseAutoplay(6000);
        }
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Visibilité de la section ---------- */
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        inView = entry.isIntersecting;
        if (inView && !reduce) {
          lastChange = Date.now();
          startAutoplay();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(section);
  } else {
    inView = true;
    startAutoplay();
  }

  /* ---------- Révélation du titre à l'entrée ---------- */
  function setupTitleReveal() {
    if (reduce || !gsap || !titleLines.length || !window.ScrollTrigger) return;
    gsap.set(titleLines, { yPercent: 115 });
    gsap.to(titleLines, {
      yPercent: 0,
      duration: 0.95,
      stagger: 0.1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 72%',
        once: true
      }
    });
  }

  /* ---------- Parallaxe douce au pointeur sur les photos ---------- */
  function setupPointerParallax() {
    if (reduce || !finePointer || !gsap || !photosWrap) return;
    var visual = $('.steps-visual', section);
    if (!visual) return;

    var moveX = gsap.quickTo(photosWrap, 'x', { duration: 0.6, ease: 'power3.out' });
    var moveY = gsap.quickTo(photosWrap, 'y', { duration: 0.6, ease: 'power3.out' });

    section.addEventListener('pointermove', function (event) {
      var rect = visual.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      var ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      moveX(gsap.utils.clamp(-1, 1, nx) * 10);
      moveY(gsap.utils.clamp(-1, 1, ny) * 8);
    });

    section.addEventListener('pointerleave', function () {
      moveX(0);
      moveY(0);
    });
  }

  /* ---------- Halo respirant autour du faisceau ---------- */
  function setupHalo() {
    if (reduce || !gsap || !halo) return;
    gsap.to(halo, {
      attr: { r: 17 },
      duration: 1.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
  }

  function init() {
    if (fillPath && typeof fillPath.getTotalLength === 'function') {
      try {
        pathLength = fillPath.getTotalLength();
      } catch (error) {
        pathLength = 0;
      }
    }

    if (!reduce) {
      section.classList.add('is-motion');
    }

    setActive(0, 'init');
    placePulse(0);
    setupTitleReveal();
    setupPointerParallax();
    setupHalo();
    startAutoplay();

    if (reduceQuery.addEventListener) {
      reduceQuery.addEventListener('change', function (event) {
        reduce = event.matches;
        if (reduce) {
          stopAutoplay();
          section.classList.remove('is-motion');
          if (pulseTween) pulseTween.kill();
          gsap.killTweensOf(halo);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
