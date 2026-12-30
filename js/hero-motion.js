/* =========================================================
   Maison Meree des Crêpes : mise en scène du héros
   GSAP + ScrollTrigger + Lenis (versions locales dans js/vendor).
   - Entrée orchestrée : lignes de titre masquées, texte en flou doux,
     photo révélée par volet, disque terracotta, étiquette.
   - Interaction pointeur : léger tilt 3D de la scène, boutons magnétiques.
   - Compteurs réels des repères (34 plats, 5 catégories, dès 1 000 FCFA).
   - Défilement fluide Lenis sur pointeur fin uniquement.
   Tout est désactivé avec prefers-reduced-motion.
   ========================================================= */

(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  if (!gsap) return;

  if (ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function formatFr(value) {
    return new Intl.NumberFormat('fr-FR').format(value).replace(/[\u202f\u00a0]/g, ' ');
  }

  /* ---------- Défilement fluide Lenis (bureau, mouvement autorisé) ---------- */
  function setupLenis() {
    if (reduce || !finePointer || !window.Lenis) return null;

    var lenis = new window.Lenis({
      lerp: 0.11,
      smoothWheel: true,
      syncTouch: false,
      anchors: false,
      respectReducedMotion: true,
      prevent: function (node) {
        return !!(node && node.closest && node.closest('[data-lenis-prevent]'));
      }
    });

    if (ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      var raf = function (time) {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }

    /* Ancres : on respecte le décalage d'en-tête déjà défini en CSS. */
    document.addEventListener('click', function (event) {
      var link = event.target && event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href === '#') return;
      if (link.target === '_blank') return;

      var target = href === '#top' ? document.body : document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      if (href === '#top') {
        lenis.scrollTo(0, { duration: 1.1 });
        return;
      }
      /* Lenis tient déjà compte du scroll-margin-top de la cible. */
      lenis.scrollTo(target, { duration: 1.15 });
    });

    window.addEventListener('pagehide', function () {
      lenis.destroy();
    }, { once: true });

    return lenis;
  }

  /* ---------- Compteurs des repères (chiffres réels de la carte) ---------- */
  function setupCounters() {
    var nodes = $$('[data-count-to]');
    if (!nodes.length || reduce) return;

    function run() {
      nodes.forEach(function (node, index) {
        var target = Number(node.getAttribute('data-count-to')) || 0;
        var proxy = { value: 0 };
        node.textContent = '0';
        gsap.to(proxy, {
          value: target,
          duration: 1.35,
          delay: index * 0.08,
          ease: 'power2.out',
          onUpdate: function () {
            node.textContent = formatFr(Math.round(proxy.value));
          },
          onComplete: function () {
            node.textContent = formatFr(target);
          }
        });
      });
    }

    if (ScrollTrigger) {
      ScrollTrigger.create({
        trigger: '.facts',
        start: 'top 92%',
        once: true,
        onEnter: run
      });
    } else {
      run();
    }
  }

  /* ---------- Entrée du héros ---------- */
  function setupHeroIntro() {
    var hero = $('.hero');
    if (!hero || reduce) return;

    var lines = $$('.hero-line__inner', hero);
    var word = $('.hero__word', hero);
    var glow = $('.hero__glow', hero);
    var lead = $('.hero__lead', hero);
    var actions = $$('.hero__actions .btn', hero);
    var proof = $$('.hero__proof li', hero);
    var photo = $('.hero__photo--crepe', hero);
    var photoImg = $('.hero__photo--crepe img', hero);
    var ring = $('.hero__ring', hero);
    var label = $('.hero__label', hero);
    var labelItems = label ? $$('.hero__label > *', label) : [];

    /* États initiaux posés sous l'écran de chargement : aucun flash. */
    if (lines.length) gsap.set(lines, { yPercent: 112 });
    if (word) gsap.set(word, { opacity: 0, scale: 1.06 });
    if (glow) gsap.set(glow, { opacity: 0, scale: 0.86 });
    if (ring) gsap.set(ring, { opacity: 0, scale: 0.55 });
    if (photo) gsap.set(photo, { opacity: 0, clipPath: 'inset(100% 0% 0% 0% round 20px)' });
    if (photoImg) gsap.set(photoImg, { scale: 1.16 });
    if (lead) gsap.set(lead, { opacity: 0, y: 18, filter: 'blur(6px)' });
    if (actions.length) gsap.set(actions, { opacity: 0, y: 16 });
    if (proof.length) gsap.set(proof, { opacity: 0, y: 10 });
    if (label) gsap.set(label, { opacity: 0 });
    if (labelItems.length) gsap.set(labelItems, { opacity: 0, y: 14 });

    var ambientStarted = false;

    function startAmbient() {
      if (ambientStarted || reduce) return;
      ambientStarted = true;

      if (photoImg) {
        gsap.to(photoImg, {
          y: -5,
          duration: 4.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }
      if (glow) {
        gsap.to(glow, {
          x: 22,
          y: -12,
          duration: 9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }
    }

    var tl = gsap.timeline({
      paused: true,
      defaults: { ease: 'power3.out' },
      onComplete: startAmbient
    });

    if (word) tl.to(word, { opacity: 1, scale: 1, duration: 1.4 }, 0);
    if (glow) tl.to(glow, { opacity: 1, scale: 1, duration: 1.6 }, 0);
    if (ring) tl.to(ring, { opacity: 1, scale: 1, duration: 1.05, ease: 'back.out(1.35)' }, 0.12);
    if (photo) {
      tl.to(photo, {
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0% round 20px)',
        duration: 1.15,
        ease: 'power4.out'
      }, 0.2);
    }
    if (photoImg) tl.to(photoImg, { scale: 1, duration: 1.5, ease: 'power3.out' }, 0.2);
    if (lines.length) {
      tl.to(lines, { yPercent: 0, duration: 1.05, stagger: 0.11, ease: 'power4.out' }, 0.34);
    }
    if (lead) {
      tl.to(lead, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.85 }, 0.6);
    }
    if (actions.length) {
      tl.to(actions, { opacity: 1, y: 0, duration: 0.75, stagger: 0.09 }, 0.72);
    }
    if (proof.length) {
      tl.to(proof, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06 }, 0.84);
    }
    if (label) tl.to(label, { opacity: 1, duration: 0.45 }, 0.8);
    if (labelItems.length) {
      tl.to(labelItems, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07 }, 0.8);
    }

    var started = false;
    function start() {
      if (started) return;
      started = true;
      tl.play(0);
    }

    if (document.documentElement.classList.contains('is-loading')) {
      document.addEventListener('site:ready', start, { once: true });
      /* Filet de sécurité si l'écran de chargement ne signale jamais sa fin. */
      window.setTimeout(start, 1900);
    } else {
      window.requestAnimationFrame(start);
    }
  }

  /* ---------- Tilt 3D de la scène + boutons magnétiques ---------- */
  function setupPointerMotion() {
    if (reduce || !finePointer) return;

    var scene = $('.hero__scene');
    if (scene) {
      gsap.set(scene, { transformPerspective: 950 });
      var rotX = gsap.quickTo(scene, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      var rotY = gsap.quickTo(scene, 'rotationY', { duration: 0.55, ease: 'power3.out' });

      scene.addEventListener('pointermove', function (event) {
        var rect = scene.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        var ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        rotY(gsap.utils.clamp(-1, 1, nx) * 5);
        rotX(gsap.utils.clamp(-1, 1, ny) * -4);
      });

      scene.addEventListener('pointerleave', function () {
        rotX(0);
        rotY(0);
      });
    }

    $$('.hero__actions .btn').forEach(function (button) {
      var moveX = gsap.quickTo(button, 'x', { duration: 0.45, ease: 'power3.out' });
      var moveY = gsap.quickTo(button, 'y', { duration: 0.45, ease: 'power3.out' });

      button.addEventListener('pointermove', function (event) {
        var rect = button.getBoundingClientRect();
        var dx = event.clientX - (rect.left + rect.width / 2);
        var dy = event.clientY - (rect.top + rect.height / 2);
        moveX(gsap.utils.clamp(-7, 7, dx * 0.12));
        moveY(gsap.utils.clamp(-5, 5, dy * 0.16));
      });

      button.addEventListener('pointerleave', function () {
        moveX(0);
        moveY(0);
        gsap.to(button, { scale: 1, duration: 0.25, ease: 'power3.out' });
      });

      button.addEventListener('pointerdown', function () {
        gsap.to(button, { scale: 0.97, duration: 0.14, ease: 'power3.out' });
      });

      button.addEventListener('pointerup', function () {
        gsap.to(button, { scale: 1, duration: 0.22, ease: 'power3.out' });
      });
    });
  }

  /* Si l'utilisateur active « réduire les animations » en cours de route,
     on fige le décor dans son état final lisible. */
  function setupReducedMotionChange() {
    if (!reduceQuery.addEventListener) return;
    reduceQuery.addEventListener('change', function (event) {
      if (!event.matches) return;
      reduce = true;
      gsap.globalTimeline.getChildren(true, true, true).forEach(function (tween) {
        tween.progress(1).pause();
      });
    });
  }

  function init() {
    if (reduce) return;
    setupLenis();
    setupCounters();
    setupHeroIntro();
    setupPointerMotion();
    setupReducedMotionChange();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
