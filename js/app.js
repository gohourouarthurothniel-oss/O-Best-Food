/* =========================================================
   O'Best Food : interactions du site
   Aucune dépendance externe. Le panier reste local et la
   commande se termine dans WhatsApp.
   ========================================================= */

(function () {
  'use strict';

  if (typeof SITE_CONFIG === 'undefined' || typeof PRODUCTS === 'undefined') {
    console.error('Configuration ou carte introuvable. Vérifiez js/config.js et js/products.js.');
    return;
  }

  const CONFIG = SITE_CONFIG;
  const PRODUCTS_LIST = PRODUCTS;
  const CATEGORIES = typeof MENU_CATEGORIES !== 'undefined' ? MENU_CATEGORIES : [];
  const CATEGORY_BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));
  const PRODUCT_BY_ID = new Map(PRODUCTS_LIST.map((product) => [product.id, product]));
  const MAX_QUANTITY = Number(CONFIG.maxQuantity) || 99;
  const DELIVERY_FEE = Number(CONFIG.deliveryFee) || 0;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
  }

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/œ/g, 'oe')
      .replace(/[’']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function formatNumber(value) {
    return new Intl.NumberFormat('fr-FR').format(value).replace(/[\u202f\u00a0]/g, ' ');
  }

  function formatPrice(value) {
    return `${formatNumber(value)} FCFA`;
  }

  function getPrice(product) {
    const price = Number(product && product.price);
    return Number.isFinite(price) && price > 0 ? price : null;
  }

  function categoryLabel(categoryId) {
    const category = CATEGORY_BY_ID.get(categoryId);
    return category ? category.label : 'La carte';
  }

  function whatsappUrl(message) {
    return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function openExternal(url) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function productPriceHTML(product) {
    const price = getPrice(product);
    if (price === null) {
      return '<p class="price price--ask">Prix sur WhatsApp</p>';
    }
    return `<p class="price"><strong>${formatNumber(price)}</strong><span>FCFA</span></p>`;
  }

  function priceLabel(product) {
    const price = getPrice(product);
    return price === null ? 'Prix à confirmer' : formatPrice(price);
  }

  let cart = [];
  let menuCards = [];
  let activeCategory = 'all';
  let toastTimer = 0;
  let scLayoutFrame = 0;

  /* Le moteur de défilement mesure les sections une fois monté. Dès que la
     carte change de hauteur (filtre, recherche), on lui redonne les mesures. */
  function refreshScrollLayout() {
    if (scLayoutFrame) return;
    scLayoutFrame = window.requestAnimationFrame(() => {
      scLayoutFrame = 0;
      const sc = window.ScrollCraft && window.ScrollCraft.instances && window.ScrollCraft.instances[0];
      if (sc) sc.layout();
    });
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- Panier local ---------- */
  function loadCart() {
    try {
      const raw = window.localStorage.getItem(CONFIG.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const merged = new Map();
      parsed.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const id = String(item.id || '');
        const quantity = Math.floor(Number(item.qty));
        if (!PRODUCT_BY_ID.has(id) || !Number.isFinite(quantity) || quantity < 1) return;
        const nextQuantity = Math.min(MAX_QUANTITY, (merged.get(id) || 0) + quantity);
        merged.set(id, nextQuantity);
      });
      return Array.from(merged, ([id, qty]) => ({ id, qty }));
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart));
    } catch (error) {
      /* Le panier continue de fonctionner en mémoire. */
    }
  }

  function cartQuantity() {
    return cart.reduce((total, line) => total + line.qty, 0);
  }

  function cartTotal() {
    return cart.reduce((total, line) => {
      const product = PRODUCT_BY_ID.get(line.id);
      const price = getPrice(product);
      return total + (price === null ? 0 : price * line.qty);
    }, 0);
  }

  function cartHasUnknownPrice() {
    return cart.some((line) => getPrice(PRODUCT_BY_ID.get(line.id)) === null);
  }

  function deliveryFee() {
    return cart.length ? DELIVERY_FEE : 0;
  }

  /* ---------- Notifications ---------- */
  function showToast(message) {
    const toast = $('#toast');
    const toastMessage = $('#toast-message');
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  /* ---------- Micro-animations ---------- */
  function bumpCartCounts() {
    $$('[data-cart-count]').forEach((element) => {
      element.classList.remove('is-bumped');
      void element.offsetWidth;
      element.classList.add('is-bumped');
      window.setTimeout(() => element.classList.remove('is-bumped'), 420);
    });
  }

  function flyToCart(sourceButton) {
    if (!sourceButton || prefersReducedMotion()) return;
    const card = sourceButton.closest('.product-card, .featured-card, .rail-card');
    const image = card ? $('img', card) : null;
    const target = $('#cart-float:not([hidden]) .cart-float__icon') || $('.cart-trigger__icon');
    if (!image || !target || typeof image.animate !== 'function') return;

    const from = image.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!from.width || !to.width) return;

    const size = Math.min(from.width, from.height, 92);
    const clone = document.createElement('img');
    clone.src = image.currentSrc || image.src;
    clone.alt = '';
    clone.className = 'fly-thumb';
    clone.style.width = `${size}px`;
    clone.style.height = `${size}px`;
    clone.style.left = `${from.left + from.width / 2 - size / 2}px`;
    clone.style.top = `${from.top + from.height / 2 - size / 2}px`;
    document.body.appendChild(clone);

    const deltaX = to.left + to.width / 2 - (from.left + from.width / 2);
    const deltaY = to.top + to.height / 2 - (from.top + from.height / 2);

    const animation = clone.animate([
      { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1, offset: 0 },
      {
        transform: `translate3d(${deltaX * 0.55}px, ${deltaY * 0.55 - 78}px, 0) scale(0.56)`,
        opacity: 0.95,
        offset: 0.55
      },
      {
        transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(0.08)`,
        opacity: 0,
        offset: 1
      }
    ], {
      duration: 720,
      easing: 'cubic-bezier(0.25, 0.75, 0.35, 1)'
    });

    const cleanUp = () => clone.remove();
    if (animation.finished) {
      animation.finished.then(cleanUp).catch(cleanUp);
    } else {
      window.setTimeout(cleanUp, 760);
    }

    target.classList.add('is-bumped');
    window.setTimeout(() => target.classList.remove('is-bumped'), 460);
  }

  function setupScrollProgress() {
    const bar = $('#scroll-progress');
    if (!bar) return;
    let ticking = false;

    const update = () => {
      const element = document.documentElement;
      const max = element.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      ticking = false;
    };

    update();
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function setupHeroTilt() {
    const visual = $('.hero__visual');
    const collage = $('.hero-collage');
    if (!visual || !collage || prefersReducedMotion()) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const apply = () => {
      frame = 0;
      collage.style.setProperty('--tilt-x', `${(-pointerY * 2.1).toFixed(2)}deg`);
      collage.style.setProperty('--tilt-y', `${(pointerX * 2.6).toFixed(2)}deg`);
    };

    visual.addEventListener('pointermove', (event) => {
      const rect = visual.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = (event.clientX - rect.left) / rect.width - 0.5;
      pointerY = (event.clientY - rect.top) / rect.height - 0.5;
      if (frame) return;
      frame = window.requestAnimationFrame(apply);
    });

    visual.addEventListener('pointerleave', () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      collage.style.setProperty('--tilt-x', '0deg');
      collage.style.setProperty('--tilt-y', '0deg');
    });
  }

  function setupScrollspy() {
    const links = $$('.nav-link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const sections = new Map();
    links.forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      const section = document.getElementById(href.slice(1));
      if (section) sections.set(section, link);
    });
    if (!sections.size) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.remove('is-active'));
        const link = sections.get(entry.target);
        if (link) link.classList.add('is-active');
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });

    sections.forEach((link, section) => observer.observe(section));
  }

  /* ---------- Rendu des cartes ---------- */
  function renderFeatured() {
    const grid = $('#featured-grid');
    if (!grid) return;

    const featured = (CONFIG.featuredProducts || [])
      .map((id) => PRODUCT_BY_ID.get(id))
      .filter(Boolean);

    grid.innerHTML = featured
      .map((product, index) => {
        const price = getPrice(product);
        const tag = categoryLabel(product.category);
        const detail = [product.portion, product.description].filter(Boolean).join(', ');
        const detailHTML = detail
          ? `<p class="rail-card__desc">${escapeHTML(detail)}</p>`
          : '';
        const action = price === null
          ? `<a class="add-btn" href="${whatsappUrl(
              `Bonjour O'Best Food, je souhaite connaître le prix de : ${product.name}. Merci !`
            )}" target="_blank" rel="noopener noreferrer">Demander le prix</a>`
          : `<button class="add-btn" type="button" data-add-to-cart="${escapeHTML(product.id)}" aria-label="Ajouter ${escapeHTML(
              product.name
            )} au panier">
              <svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg>
              Ajouter
            </button>`;

        return `
          <article class="rail-card featured-card" style="--i:${index}">
            <div class="rail-card__media" data-sc-tilt="5">
              <img src="${escapeHTML(product.image)}" width="720" height="540" alt="Photo d’illustration : ${escapeHTML(
                product.name
              )}" loading="lazy" decoding="async">
            </div>
            <div class="rail-card__label">
              <p class="rail-card__kicker">${escapeHTML(tag)}</p>
              <h3>${escapeHTML(product.name)}</h3>
              ${detailHTML}
              <div class="rail-card__foot">
                ${productPriceHTML(product)}
                ${action}
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function renderMenu() {
    const grid = $('#product-grid');
    if (!grid) return;

    grid.innerHTML = PRODUCTS_LIST.map((product) => {
      const price = getPrice(product);
      const portion = product.portion
        ? `<p class="product-card__portion">${escapeHTML(product.portion)}</p>`
        : '';
      const description = product.description
        ? `<p class="product-card__desc">${escapeHTML(product.description)}</p>`
        : '';
      const action = price === null
        ? `<a class="add-btn add-btn--ask" href="${whatsappUrl(
            `Bonjour O'Best Food, je souhaite connaître le prix de : ${product.name}. Merci !`
          )}" target="_blank" rel="noopener noreferrer">Prix ?</a>`
        : `<button class="add-btn add-btn--icon" type="button" data-add-to-cart="${escapeHTML(
            product.id
          )}" aria-label="Ajouter ${escapeHTML(product.name)} au panier">
            <svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg>
          </button>`;

      return `
        <article class="product-card" data-product-id="${escapeHTML(product.id)}">
          <div class="product-card__media">
            <img src="${escapeHTML(product.image)}" width="720" height="540" alt="Photo d’illustration : ${escapeHTML(
              product.name
            )}" loading="lazy" decoding="async">
          </div>
          <div class="product-card__body">
            <p class="product-card__category">${escapeHTML(categoryLabel(product.category))}</p>
            <h3 class="product-card__name">${escapeHTML(product.name)}</h3>
            ${portion}
            ${description}
            <div class="product-card__foot">
              ${productPriceHTML(product)}
              ${action}
            </div>
          </div>
        </article>`;
    }).join('');

    menuCards = $$('.product-card', grid);
  }

  function renderFilters() {
    const filters = $('#menu-filters');
    if (!filters) return;

    const options = [
      { id: 'all', label: 'Tout', count: PRODUCTS_LIST.length },
      ...CATEGORIES.map((category) => ({
        id: category.id,
        label: category.label,
        count: PRODUCTS_LIST.filter((product) => product.category === category.id).length
      }))
    ];

    filters.innerHTML = options
      .map((option) => `
        <button class="menu-filter" type="button" data-filter="${escapeHTML(option.id)}" aria-pressed="${
        option.id === activeCategory ? 'true' : 'false'
      }" aria-controls="product-grid" aria-label="${escapeHTML(option.label)}, ${option.count} plats">
          <span>${escapeHTML(option.label)}</span>
          <span class="menu-filter__count" aria-hidden="true">${option.count}</span>
        </button>`)
      .join('');
  }

  function syncFilterButtons() {
    $$('#menu-filters [data-filter]').forEach((button) => {
      button.setAttribute('aria-pressed', button.dataset.filter === activeCategory ? 'true' : 'false');
    });
  }

  function applyFilters(animate) {
    const search = $('#menu-search');
    const emptyState = $('#menu-empty');
    const countLabel = $('#menu-count');
    const status = $('#menu-status');
    const clearButton = $('#menu-search-clear');
    const query = normalize(search ? search.value : '');
    let visibleCount = 0;

    menuCards.forEach((card) => {
      const product = PRODUCT_BY_ID.get(card.dataset.productId);
      if (!product) {
        card.hidden = true;
        return;
      }
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const haystack = normalize(
        `${product.name} ${product.description || ''} ${product.portion || ''} ${categoryLabel(product.category)}`
      );
      const matchesSearch = !query || haystack.includes(query);
      const visible = matchesCategory && matchesSearch;
      card.hidden = !visible;

      if (visible) {
        visibleCount += 1;
        if (animate) {
          card.classList.remove('is-entering');
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      }
    });

    if (emptyState) emptyState.hidden = visibleCount !== 0;
    if (clearButton) clearButton.hidden = !(search && search.value);

    if (countLabel) {
      countLabel.textContent = visibleCount === PRODUCTS_LIST.length
        ? `${PRODUCTS_LIST.length} plats à la carte`
        : `${visibleCount} plat${visibleCount > 1 ? 's' : ''} affiché${visibleCount > 1 ? 's' : ''} sur ${PRODUCTS_LIST.length}`;
    }

    if (status) {
      status.textContent = visibleCount === 0
        ? 'Aucun plat ne correspond à votre recherche.'
        : `${visibleCount} plat${visibleCount > 1 ? 's' : ''} affiché${visibleCount > 1 ? 's' : ''}.`;
    }

    refreshScrollLayout();
  }

  function pulseAddButtons(productId) {
    $$('[data-add-to-cart]').forEach((button) => {
      if (button.dataset.addToCart !== productId) return;
      button.classList.add('is-added');
      const use = $('use', button);
      if (use) use.setAttribute('href', '#icon-check');
      const existingTimer = Number(button.dataset.resetTimer || 0);
      if (existingTimer) window.clearTimeout(existingTimer);
      const timer = window.setTimeout(() => {
        button.classList.remove('is-added');
        const icon = $('use', button);
        if (icon) icon.setAttribute('href', '#icon-plus');
        delete button.dataset.resetTimer;
      }, 1300);
      button.dataset.resetTimer = String(timer);
    });
  }

  /* ---------- Rendu du panier ---------- */
  function renderCart(options) {
    const settings = options || {};
    const empty = $('#cart-empty');
    const filled = $('#cart-filled');
    const footer = $('#cart-footer');
    const items = $('#cart-items');
    const floatButton = $('#cart-float');
    const total = cartTotal();
    const quantity = cartQuantity();
    const unknownPrice = cartHasUnknownPrice();

    $$('[data-cart-count]').forEach((element) => {
      element.textContent = String(quantity);
      element.hidden = quantity === 0;
    });

    const delivery = deliveryFee();
    const grandTotal = total + delivery;
    const grandLabel = unknownPrice
      ? `${formatPrice(grandTotal)} + prix à confirmer`
      : formatPrice(grandTotal);

    $$('[data-cart-subtotal]').forEach((element) => {
      element.textContent = unknownPrice && total === 0 ? 'Prix à confirmer' : formatPrice(total);
    });

    $$('[data-cart-total]').forEach((element) => {
      element.textContent = grandLabel;
    });

    $$('[data-cart-float-total]').forEach((element) => {
      element.textContent = grandLabel;
    });

    if (floatButton) floatButton.hidden = quantity === 0;

    if (empty) empty.hidden = cart.length > 0;
    if (filled) filled.hidden = cart.length === 0;
    if (footer) footer.hidden = cart.length === 0;
    if (!items) return;

    if (!cart.length) {
      items.innerHTML = '';
      return;
    }

    items.innerHTML = cart.map((line) => {
      const product = PRODUCT_BY_ID.get(line.id);
      const price = getPrice(product);
      const lineTotal = price === null ? 'Prix à confirmer' : formatPrice(price * line.qty);
      const meta = [product.portion, price === null ? 'Prix à confirmer' : priceLabel(product)]
        .filter(Boolean)
        .join(', ');

      return `
        <li class="cart-item" data-cart-line="${escapeHTML(line.id)}">
          <img class="cart-item__thumb" src="${escapeHTML(product.image)}" width="68" height="68" alt="" decoding="async">
          <div class="cart-item__main">
            <div class="cart-item__head">
              <div>
                <h3 class="cart-item__name">${escapeHTML(product.name)}</h3>
                <p class="cart-item__meta">${escapeHTML(meta)}</p>
              </div>
              <button class="cart-item__remove" type="button" data-cart-remove aria-label="Retirer ${escapeHTML(
                product.name
              )} du panier">
                <svg class="icon" aria-hidden="true"><use href="#icon-trash"></use></svg>
              </button>
            </div>
            <div class="cart-item__foot">
              <div class="qty" role="group" aria-label="Quantité de ${escapeHTML(product.name)}">
                <button class="qty__btn" type="button" data-cart-dec aria-label="Diminuer la quantité de ${escapeHTML(
                  product.name
                )}">
                  <svg class="icon" aria-hidden="true"><use href="#icon-minus"></use></svg>
                </button>
                <input class="qty__input" type="number" inputmode="numeric" min="1" max="${MAX_QUANTITY}" step="1" value="${
                  line.qty
                }" data-cart-qty aria-label="Quantité de ${escapeHTML(product.name)}">
                <button class="qty__btn" type="button" data-cart-inc aria-label="Augmenter la quantité de ${escapeHTML(
                  product.name
                )}">
                  <svg class="icon" aria-hidden="true"><use href="#icon-plus"></use></svg>
                </button>
              </div>
              <p class="cart-item__line-total">${lineTotal}</p>
            </div>
          </div>
        </li>`;
    }).join('');

    if (typeof settings.focusAfter === 'function' && settings.dialog && settings.dialog.open) {
      window.requestAnimationFrame(settings.focusAfter);
    }
  }

  function addToCart(productId, sourceButton) {
    const product = PRODUCT_BY_ID.get(productId);
    if (!product) return;

    if (getPrice(product) === null) {
      openExternal(
        whatsappUrl(`Bonjour O'Best Food, je souhaite connaître le prix de : ${product.name}. Merci !`)
      );
      return;
    }

    const existing = cart.find((line) => line.id === productId);
    if (existing) {
      if (existing.qty >= MAX_QUANTITY) {
        showToast(`Quantité maximale atteinte (${MAX_QUANTITY}).`);
        return;
      }
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    renderCart();
    bumpCartCounts();
    flyToCart(sourceButton);
    pulseAddButtons(productId);
    showToast(`${product.name} ajouté au panier.`);
  }

  function changeQuantity(productId, delta, control) {
    const line = cart.find((item) => item.id === productId);
    if (!line) return;

    const nextQuantity = Math.min(MAX_QUANTITY, Math.max(0, line.qty + delta));
    if (nextQuantity === 0) {
      removeLine(productId);
      return;
    }
    if (nextQuantity === line.qty) {
      showToast(`Quantité maximale atteinte (${MAX_QUANTITY}).`);
      return;
    }

    line.qty = nextQuantity;
    saveCart();
    const dialog = $('#cart-drawer');
    renderCart({
      dialog,
      focusAfter: () => {
        const target = dialog && dialog.querySelector(
          `[data-cart-line="${productId}"] [data-cart-${control}]`
        );
        if (target) target.focus({ preventScroll: true });
      }
    });
  }

  function removeLine(productId) {
    const index = cart.findIndex((line) => line.id === productId);
    if (index === -1) return;
    const product = PRODUCT_BY_ID.get(productId);
    const nextLine = cart[index + 1] || cart[index - 1] || null;
    cart.splice(index, 1);
    saveCart();
    const dialog = $('#cart-drawer');
    renderCart({
      dialog,
      focusAfter: () => {
        const nextRemove = nextLine
          ? dialog.querySelector(`[data-cart-line="${nextLine.id}"] [data-cart-remove]`)
          : null;
        const fallback = dialog.querySelector('[data-close-cart]');
        const target = nextRemove || fallback;
        if (target) target.focus({ preventScroll: true });
      }
    });
    if (product) showToast(`${product.name} retiré du panier.`);
  }

  /* ---------- Ouverture / fermeture du panier ---------- */
  let lastCartTrigger = null;

  function syncScrollLock() {
    const cartDialog = $('#cart-drawer');
    const lightbox = $('#lightbox');
    const isOpen = Boolean(
      (cartDialog && (cartDialog.open || cartDialog.hasAttribute('open'))) ||
      (lightbox && (lightbox.open || lightbox.hasAttribute('open')))
    );
    document.body.classList.toggle('no-scroll', isOpen);
  }

  function openCart() {
    const dialog = $('#cart-drawer');
    if (!dialog) return;
    if (dialog.open || dialog.classList.contains('is-closing')) return;

    lastCartTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    renderCart();
    if (typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    syncScrollLock();

    window.requestAnimationFrame(() => {
      const closeButton = dialog.querySelector('[data-close-cart]');
      if (closeButton) closeButton.focus({ preventScroll: true });
    });
  }

  function closeCart() {
    const dialog = $('#cart-drawer');
    if (!dialog || !dialog.open || dialog.classList.contains('is-closing')) return;

    dialog.classList.add('is-closing');
    window.setTimeout(() => {
      dialog.classList.remove('is-closing');
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
        syncScrollLock();
      }
    }, 210);
  }

  /* ---------- Validation et message WhatsApp ---------- */
  const FORM_RULES = {
    name: {
      message: 'Indiquez votre nom ou prénom (2 caractères minimum).',
      validate: (value) => value.trim().length >= 2
    },
    phone: {
      message: 'Indiquez un numéro valide (8 à 15 chiffres).',
      validate: (value) => {
        const compact = value.replace(/[\s.\-()]/g, '');
        return /^\+?\d{8,15}$/.test(compact);
      }
    },
    area: {
      message: 'Indiquez votre quartier ou un repère de livraison (3 caractères minimum).',
      validate: (value) => value.trim().length >= 3
    }
  };

  function fieldError(name, message) {
    const form = $('#order-form');
    if (!form) return;
    const input = form.querySelector(`[name="${name}"]`);
    const wrapper = form.querySelector(`[data-field="${name}"]`);
    const error = form.querySelector(`#order-${name}-error`);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (wrapper) wrapper.classList.toggle('field--error', Boolean(message));
    if (error) error.textContent = message || '';
  }

  function validateField(name) {
    const form = $('#order-form');
    const rule = FORM_RULES[name];
    if (!form || !rule) return true;
    const input = form.querySelector(`[name="${name}"]`);
    if (!input) return true;
    const valid = rule.validate(input.value);
    fieldError(name, valid ? '' : rule.message);
    return valid;
  }

  function buildOrderMessage() {
    const form = $('#order-form');
    const values = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      area: form.elements.area.value.trim(),
      note: form.elements.note.value.trim()
    };

    const lines = [
      "Bonjour O'Best Food 👋",
      '',
      'Je souhaite passer commande :',
      ''
    ];

    cart.forEach((line) => {
      const product = PRODUCT_BY_ID.get(line.id);
      const price = getPrice(product);
      const portion = product.portion ? ` (${product.portion})` : '';
      const subtotal = price === null ? 'prix à confirmer' : formatPrice(price * line.qty);
      lines.push(`• ${line.qty} × ${product.name}${portion} : ${subtotal}`);
    });

    lines.push('');
    lines.push(`Sous-total articles : ${formatPrice(cartTotal())}${cartHasUnknownPrice() ? ' + prix à confirmer' : ''}`);
    lines.push(`Livraison : ${formatPrice(deliveryFee())}`);
    lines.push(`Total : ${formatPrice(cartTotal() + deliveryFee())}${cartHasUnknownPrice() ? ' + prix à confirmer' : ''}`);
    lines.push('');
    lines.push(`Nom : ${values.name}`);
    lines.push(`Téléphone : ${values.phone}`);
    lines.push(`Quartier / repère : ${values.area}`);
    if (values.note) lines.push(`Note : ${values.note}`);
    lines.push('');
    lines.push('Merci de confirmer la disponibilité et le délai.');

    return lines.join('\n');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const form = $('#order-form');
    const status = $('#form-status');
    if (!form) return;

    if (!cart.length) {
      showToast('Votre panier est vide.');
      return;
    }

    // Une quantité saisie mais pas encore validée par « change » doit
    // tout de même être prise en compte si l’on clique directement sur Envoyer.
    let quantityChanged = false;
    $$('[data-cart-qty]', form).forEach((input) => {
      const lineElement = input.closest('[data-cart-line]');
      if (!lineElement) return;
      const line = cart.find((item) => item.id === lineElement.dataset.cartLine);
      if (!line) return;
      let quantity = Math.floor(Number(input.value));
      if (!Number.isFinite(quantity) || quantity < 1) quantity = 1;
      quantity = Math.min(MAX_QUANTITY, quantity);
      if (line.qty !== quantity) {
        line.qty = quantity;
        quantityChanged = true;
      }
    });
    if (quantityChanged) {
      saveCart();
      renderCart();
    }

    let firstInvalid = null;
    ['name', 'phone', 'area'].forEach((name) => {
      const valid = validateField(name);
      if (!valid && !firstInvalid) {
        firstInvalid = form.querySelector(`[name="${name}"]`);
      }
    });

    if (firstInvalid) {
      if (status) status.textContent = 'Vérifiez les champs signalés avant d’envoyer.';
      firstInvalid.focus();
      return;
    }

    const message = buildOrderMessage();
    if (status) status.textContent = 'WhatsApp s’ouvre avec votre commande…';
    openExternal(whatsappUrl(message));
    showToast('WhatsApp s’ouvre avec votre commande.');
  }

  /* ---------- Navigation mobile ---------- */
  function setupMobileNav() {
    const toggle = $('.nav-toggle');
    const nav = $('#mobile-nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.hidden = !open;
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation');
    };

    toggle.addEventListener('click', () => setOpen(nav.hidden));

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !nav.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    const desktop = window.matchMedia('(min-width: 900px)');
    const handleViewportChange = (event) => {
      if (event.matches) setOpen(false);
    };
    if (typeof desktop.addEventListener === 'function') {
      desktop.addEventListener('change', handleViewportChange);
    } else if (typeof desktop.addListener === 'function') {
      desktop.addListener(handleViewportChange);
    }
  }

  /* ---------- En-tête au défilement ---------- */
  function setupHeader() {
    const header = $('#site-header');
    if (!header) return;
    let ticking = false;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 6);
      ticking = false;
    };

    update();
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
  }

  /* ---------- Apparition au défilement ---------- */
  function setupReveal() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elements = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

    elements.forEach((element, index) => {
      element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 55}ms`);
      observer.observe(element);
    });
  }

  /* ---------- Galerie photo ---------- */
  function setupLightbox() {
    const lightbox = $('#lightbox');
    const triggers = $$('[data-lightbox]');
    if (!lightbox || !triggers.length) return;

    const image = $('#lightbox-image');
    const caption = $('#lightbox-caption');
    const counter = $('#lightbox-counter');
    const closeButton = $('[data-lightbox-close]', lightbox);
    let currentIndex = 0;
    let lastTrigger = null;

    const update = () => {
      const trigger = triggers[currentIndex];
      if (!trigger || !image) return;
      const text = trigger.getAttribute('data-caption') || "La carte O'Best Food";
      image.src = trigger.getAttribute('data-full') || image.src;
      image.alt = `Photo d’illustration : ${text}`;
      if (caption) caption.textContent = text;
      if (counter) counter.textContent = `${currentIndex + 1} / ${triggers.length}`;
    };

    const open = (index) => {
      currentIndex = index;
      lastTrigger = triggers[index];
      update();
      if (typeof lightbox.showModal === 'function' && !lightbox.open) {
        lightbox.showModal();
      } else {
        lightbox.setAttribute('open', '');
      }
      syncScrollLock();
      if (closeButton) closeButton.focus({ preventScroll: true });
    };

    const close = () => {
      if (typeof lightbox.close === 'function') lightbox.close();
      else {
        lightbox.removeAttribute('open');
        syncScrollLock();
      }
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => open(index));
    });

    if (closeButton) closeButton.addEventListener('click', close);

    const previous = $('[data-lightbox-prev]', lightbox);
    const next = $('[data-lightbox-next]', lightbox);

    if (previous) {
      previous.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + triggers.length) % triggers.length;
        update();
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % triggers.length;
        update();
      });
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) close();
    });

    lightbox.addEventListener('close', () => {
      syncScrollLock();
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
      lastTrigger = null;
    });

    document.addEventListener('keydown', (event) => {
      if (!lightbox.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        currentIndex = (currentIndex - 1 + triggers.length) % triggers.length;
        update();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        currentIndex = (currentIndex + 1) % triggers.length;
        update();
      }
    });
  }

  /* ---------- Initialisation ---------- */
  function init() {
    cart = loadCart();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    const genericHref = whatsappUrl(CONFIG.directMessage);
    $$('[data-wa-generic]').forEach((link) => {
      link.href = genericHref;
    });

    $$('[data-product-total]').forEach((element) => {
      element.textContent = String(PRODUCTS_LIST.length);
    });

    renderFeatured();
    renderFilters();
    renderMenu();
    renderCart();
    applyFilters(false);

    const filters = $('#menu-filters');
    if (filters) {
      filters.addEventListener('click', (event) => {
        const button = event.target.closest('[data-filter]');
        if (!button) return;
        activeCategory = button.dataset.filter;
        syncFilterButtons();
        applyFilters(true);
      });
    }

    const search = $('#menu-search');
    const searchClear = $('#menu-search-clear');
    if (search) {
      search.addEventListener('input', () => applyFilters(false));
      search.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && search.value) {
          search.value = '';
          applyFilters(false);
        }
      });
    }
    if (searchClear && search) {
      searchClear.addEventListener('click', () => {
        search.value = '';
        applyFilters(false);
        search.focus();
      });
    }

    const reset = $('#menu-reset');
    if (reset) {
      reset.addEventListener('click', () => {
        activeCategory = 'all';
        if (search) search.value = '';
        syncFilterButtons();
        applyFilters(true);
        if (search) search.focus();
      });
    }

    document.addEventListener('click', (event) => {
      const opener = event.target.closest('[data-open-cart]');
      if (opener) {
        event.preventDefault();
        openCart();
        return;
      }

      const closer = event.target.closest('[data-close-cart]');
      if (closer) {
        closeCart();
        return;
      }

      const addButton = event.target.closest('[data-add-to-cart]');
      if (addButton) {
        event.preventDefault();
        addToCart(addButton.dataset.addToCart, addButton);
      }
    });

    const cartDialog = $('#cart-drawer');
    if (cartDialog) {
      cartDialog.addEventListener('click', (event) => {
        if (event.target === cartDialog) {
          closeCart();
          return;
        }

        const lineElement = event.target.closest('[data-cart-line]');
        if (!lineElement) return;
        const productId = lineElement.dataset.cartLine;

        if (event.target.closest('[data-cart-inc]')) {
          changeQuantity(productId, 1, 'inc');
        } else if (event.target.closest('[data-cart-dec]')) {
          changeQuantity(productId, -1, 'dec');
        } else if (event.target.closest('[data-cart-remove]')) {
          removeLine(productId);
        }
      });

      cartDialog.addEventListener('change', (event) => {
        if (!event.target.matches('[data-cart-qty]')) return;
        const lineElement = event.target.closest('[data-cart-line]');
        if (!lineElement) return;
        const productId = lineElement.dataset.cartLine;
        const line = cart.find((item) => item.id === productId);
        if (!line) return;

        let quantity = Math.floor(Number(event.target.value));
        if (!Number.isFinite(quantity) || quantity < 1) quantity = 1;
        quantity = Math.min(MAX_QUANTITY, quantity);
        line.qty = quantity;
        saveCart();
        renderCart({
          dialog: cartDialog,
          focusAfter: () => {
            const input = cartDialog.querySelector(`[data-cart-line="${productId}"] [data-cart-qty]`);
            if (input) {
              input.focus({ preventScroll: true });
              if (typeof input.select === 'function') input.select();
            }
          }
        });
      });

      cartDialog.addEventListener('close', () => {
        cartDialog.classList.remove('is-closing');
        syncScrollLock();
        if (lastCartTrigger && document.contains(lastCartTrigger)) {
          lastCartTrigger.focus({ preventScroll: true });
        }
        lastCartTrigger = null;
      });
    }

    const form = $('#order-form');
    if (form) {
      form.addEventListener('submit', handleSubmit);
      form.addEventListener('input', (event) => {
        const field = event.target.closest('[data-field]');
        if (!field) return;
        const name = event.target.name;
        if (FORM_RULES[name] && field.classList.contains('field--error')) {
          validateField(name);
        }
        const status = $('#form-status');
        if (status) status.textContent = '';
      });
    }

    setupMobileNav();
    setupHeader();
    setupLightbox();
    setupScrollspy();

    /* Le moteur de défilement se monte après le rendu de la carte pour mesurer
       des sections complètes. Un seul rAF pilote tous les actes. */
    if (window.ScrollCraft && !window.ScrollCraft.instances.length) {
      window.ScrollCraft.mount(document.body);
    }
    refreshScrollLayout();
    window.addEventListener('load', refreshScrollLayout, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
