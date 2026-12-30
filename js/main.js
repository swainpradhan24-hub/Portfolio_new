(function () {
  'use strict';

  // Once you upload your photo into ./assets/profile.jpg, set PHOTO_SRC = './assets/profile.jpg'.
  // Until then, click the photo frame on the red card anytime to preview a local photo immediately.
  const PHOTO_SRC = '';
  const PHOTO_STORAGE_KEY = 'swain_portfolio_card_photo';

  const INITIAL_SNOW_CONFIG = {
    color: '#ffffff',
    variant: 'snowflake',
    density: 0.5,
    speed: 1,
    wind: 0.25,
    sway: 0.5,
    flakeSize: 1,
    pixelSize: 3,
    depth: 0.6,
    brightness: 1,
    glow: 0.8,
    twinkle: 0.35,
    accumulate: true,
    pilePeakX: 0.78,
    mouseInteraction: true,
    intro: true,
    fade: 0,
    opacity: 1,
    lightMode: false,
    paused: false
  };

  /* --------------------------------------------------------------------------
   * 1. Mount Background PixelSnow
   * ------------------------------------------------------------------------ */
  const snowMount = document.getElementById('pixel-snow-layer');
  const snow = window.createPixelSnow(snowMount, INITIAL_SNOW_CONFIG);
  if (!snow) return;
  window.portfolioSnow = snow;

  /* --------------------------------------------------------------------------
   * 2. Build & Mount Shiny Red ReflectiveCard for Swain Pradhan (CSE Student)
   * ------------------------------------------------------------------------ */
  const cardMount = document.getElementById('reflective-card-mount');
  const photoInput = document.getElementById('card-photo-input');

  const buildStudentCardContent = () => {
    const frag = document.createDocumentFragment();
    const icons = window.REFLECTIVE_CARD_ICONS || {};

    // Top header: Verified badge + Active status
    const header = document.createElement('div');
    header.className = 'reflective-card__header';
    header.innerHTML = `
      <span class="reflective-card__badge">
        ${icons.checkmarkBadge || ''}
        <span>Verified</span>
      </span>
      <span class="reflective-card__status">
        <span class="reflective-card__dot"></span>
        <span>CSE</span>
      </span>
    `;
    frag.appendChild(header);

    // Center portrait slot (supports both static PHOTO_SRC and live click-to-preview upload)
    const photoSlot = document.createElement('div');
    photoSlot.className = 'card-photo-slot';
    photoSlot.setAttribute('role', 'button');
    photoSlot.setAttribute('tabindex', '0');
    photoSlot.setAttribute('aria-label', 'Upload or preview portrait photo for Swain Pradhan');
    photoSlot.innerHTML = `
      <img class="card-photo-img" alt="Swain Pradhan portrait" />
      <div class="card-photo-empty">
        <div class="card-photo-avatar" aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8.5" r="3.5" />
            <path d="M5.5 19.2c1.4-3 3.7-4.5 6.5-4.5s5.1 1.5 6.5 4.5" />
          </svg>
        </div>
        <span class="card-photo-caption">Photo Slot</span>
        <span class="card-photo-hint">Click to preview · assets/profile.jpg</span>
      </div>
      <div class="card-photo-actions">
        <button type="button" class="card-photo-chip" data-action="change">Change</button>
        <button type="button" class="card-photo-chip" data-action="clear">Clear</button>
      </div>
    `;
    frag.appendChild(photoSlot);

    // Identity block
    const identity = document.createElement('div');
    identity.className = 'reflective-card__identity';
    identity.innerHTML = `
      <h3 class="reflective-card__name">Swain Pradhan</h3>
      <p class="reflective-card__role">CSE Student</p>
    `;
    frag.appendChild(identity);

    // Footer with Department & fingerprint emblem
    const footer = document.createElement('div');
    footer.className = 'reflective-card__footer';
    footer.innerHTML = `
      <div class="reflective-card__id">
        <span class="reflective-card__label">Program</span>
        <span class="reflective-card__value">B.TECH · CSE</span>
      </div>
      <span class="reflective-card__tile">${icons.fingerprint || ''}</span>
    `;
    frag.appendChild(footer);

    // Wire photo preview state
    const imgEl = photoSlot.querySelector('.card-photo-img');
    const setPhoto = src => {
      if (src) {
        imgEl.src = src;
        photoSlot.classList.add('has-photo');
      } else {
        imgEl.removeAttribute('src');
        photoSlot.classList.remove('has-photo');
      }
    };

    let savedPhoto = '';
    try {
      savedPhoto = localStorage.getItem(PHOTO_STORAGE_KEY) || '';
    } catch (_) {
      savedPhoto = '';
    }
    if (PHOTO_SRC) setPhoto(PHOTO_SRC);
    else if (savedPhoto) setPhoto(savedPhoto);

    const openPicker = () => {
      if (photoInput) photoInput.click();
    };

    photoSlot.addEventListener('click', event => {
      const actionBtn = event.target.closest('[data-action]');
      if (actionBtn) {
        event.stopPropagation();
        const action = actionBtn.dataset.action;
        if (action === 'clear') {
          setPhoto('');
          try {
            localStorage.removeItem(PHOTO_STORAGE_KEY);
          } catch (_) {}
          return;
        }
        if (action === 'change') {
          openPicker();
          return;
        }
      }
      openPicker();
    });

    photoSlot.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openPicker();
      }
    });

    if (photoInput) {
      photoInput.addEventListener('change', () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) return;
          setPhoto(dataUrl);
          if (dataUrl.length < 2_500_000) {
            try {
              localStorage.setItem(PHOTO_STORAGE_KEY, dataUrl);
            } catch (_) {}
          }
        };
        reader.readAsDataURL(file);
        photoInput.value = '';
      });
    }

    return frag;
  };

  if (cardMount && window.createReflectiveCard) {
    window.portfolioCard = window.createReflectiveCard(cardMount, {
      name: 'Swain Pradhan',
      role: 'CSE Student',
      badge: 'Verified',
      status: 'CSE',
      statusColor: '#4ade80',
      idLabel: 'Program',
      idValue: 'B.TECH · CSE',
      theme: 'light',
      tint: '#c8102e',
      metalness: 1,
      roughness: 0.24,
      blurStrength: 6,
      shine: 1.55,
      bevel: 4,
      glare: 0.72,
      enableTilt: true,
      tiltStrength: 12,
      intro: true,
      width: 316,
      height: 486,
      radius: 24,
      className: 'reflective-card--crimson',
      contentElement: buildStudentCardContent()
    });
  }

  /* --------------------------------------------------------------------------
   * 2b. Mount Grand Winter Tree & Wire Branch Buttons + Info Modal
   * ------------------------------------------------------------------------ */
  const treeMount = document.getElementById('winter-tree-mount');
  const winterTree = treeMount && window.createWinterTree ? window.createWinterTree(treeMount) : null;
  window.portfolioTree = winterTree;

  const infoModal = document.getElementById('info-modal');
  const infoDialog = document.getElementById('info-modal-dialog');
  const infoTitle = document.getElementById('info-modal-title');
  const infoSubtitle = document.getElementById('info-modal-subtitle');
  const infoBody = document.getElementById('info-modal-body');
  const infoCloseBtn = document.getElementById('info-modal-close');
  const branchBtns = Array.from(document.querySelectorAll('.branch-btn[data-section]'));
  const modalTabs = Array.from(document.querySelectorAll('.info-modal__tab[data-tab]'));

  let activeSectionKey = '';

  const renderSection = sectionKey => {
    const dataset = window.PORTFOLIO_DATA || {};
    const section = dataset[sectionKey];
    if (!section || !infoDialog || !infoBody) return;

    activeSectionKey = sectionKey;
    infoDialog.style.setProperty('--modal-accent', section.accent || '#7dd3fc');
    infoTitle.textContent = section.title;
    infoSubtitle.textContent = section.subtitle || '';

    branchBtns.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.section === sectionKey);
    });
    if (winterTree) winterTree.setHighlightedBranch(sectionKey);

    modalTabs.forEach(tab => {
      const isCurrent = tab.dataset.tab === sectionKey;
      tab.classList.toggle('is-active', isCurrent);
      tab.setAttribute('aria-selected', String(isCurrent));
    });

    infoBody.innerHTML = '';
    (section.items || []).forEach(item => {
      const card = document.createElement('article');
      card.className = 'info-card';

      const top = document.createElement('div');
      top.className = 'info-card__top';
      if (item.badge) {
        const badge = document.createElement('span');
        badge.className = 'info-card__badge';
        badge.textContent = item.badge;
        top.appendChild(badge);
      }
      if (item.meta) {
        const meta = document.createElement('span');
        meta.className = 'info-card__meta';
        meta.textContent = item.meta;
        top.appendChild(meta);
      }
      card.appendChild(top);

      if (item.heading) {
        const h3 = document.createElement('h3');
        h3.className = 'info-card__heading';
        h3.textContent = item.heading;
        card.appendChild(h3);
      }

      if (item.detail) {
        const p = document.createElement('p');
        p.className = 'info-card__detail';
        p.textContent = item.detail;
        card.appendChild(p);
      }

      if (Array.isArray(item.tags) && item.tags.length > 0) {
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'info-card__tags';
        item.tags.forEach(tagText => {
          const tag = document.createElement('span');
          tag.className = 'info-card__tag';
          tag.textContent = tagText;
          tagsWrap.appendChild(tag);
        });
        card.appendChild(tagsWrap);
      }

      if (item.linkUrl) {
        const link = document.createElement('a');
        link.className = 'info-card__link';
        link.href = item.linkUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${item.linkLabel || 'Open link'} ->`;
        card.appendChild(link);
      }

      infoBody.appendChild(card);
    });
  };

  const openInfoModal = sectionKey => {
    if (!infoModal) return;
    renderSection(sectionKey);
    infoModal.hidden = false;
    if (infoCloseBtn) infoCloseBtn.focus();
  };

  const closeInfoModal = () => {
    if (!infoModal || infoModal.hidden) return;
    infoModal.hidden = true;
    const prevBtn = branchBtns.find(btn => btn.dataset.section === activeSectionKey);
    branchBtns.forEach(btn => btn.classList.remove('is-active'));
    if (winterTree) winterTree.setHighlightedBranch('');
    activeSectionKey = '';
    if (prevBtn) prevBtn.focus();
  };

  branchBtns.forEach(btn => {
    const key = btn.dataset.section;
    btn.addEventListener('click', () => openInfoModal(key));
    btn.addEventListener('mouseenter', () => {
      if (winterTree) winterTree.setHighlightedBranch(key);
    });
    btn.addEventListener('mouseleave', () => {
      if (winterTree) winterTree.setHighlightedBranch(activeSectionKey);
    });
    btn.addEventListener('focus', () => {
      if (winterTree) winterTree.setHighlightedBranch(key);
    });
    btn.addEventListener('blur', () => {
      if (winterTree) winterTree.setHighlightedBranch(activeSectionKey);
    });
  });

  modalTabs.forEach(tab => {
    tab.addEventListener('click', () => renderSection(tab.dataset.tab));
  });

  if (infoCloseBtn) infoCloseBtn.addEventListener('click', closeInfoModal);
  if (infoModal) {
    infoModal.addEventListener('click', event => {
      if (event.target.hasAttribute('data-close-modal')) closeInfoModal();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && infoModal && !infoModal.hidden) closeInfoModal();
  });

  /* --------------------------------------------------------------------------
   * 3. Foreground Pixel-Dithered Snow Drift (wraps over tree roots & card base)
   * ------------------------------------------------------------------------ */
  const fgCanvas = document.getElementById('snow-foreground-canvas');
  const fgCtx = fgCanvas ? fgCanvas.getContext('2d') : null;
  const cardAnchor = document.querySelector('.stuck-card-anchor');
  const treeStage = document.querySelector('.winter-tree-stage');
  const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const getSceneMetrics = () => {
    const cssW = window.innerWidth || 1280;
    const cardRect = cardAnchor ? cardAnchor.getBoundingClientRect() : null;
    const treeRect = treeStage ? treeStage.getBoundingClientRect() : null;

    const card =
      cardRect && cardRect.width > 0
        ? {
            centerX: cardRect.left + cardRect.width * 0.5,
            halfWidth: cardRect.width * 0.52,
            normX: Math.min(0.95, Math.max(0.05, (cardRect.left + cardRect.width * 0.5) / cssW))
          }
        : { centerX: cssW * 0.78, halfWidth: 165, normX: 0.78 };

    // Trunk base sits at x = 304 / 760 (~40%) inside the winter tree stage
    const tree =
      treeRect && treeRect.width > 0
        ? {
            centerX: treeRect.left + treeRect.width * 0.4,
            halfWidth: treeRect.width * 0.24
          }
        : { centerX: cssW * 0.24, halfWidth: 165 };

    return { card, tree };
  };

  const parseHexRgb = hex => {
    const clean = String(hex || '#ffffff').replace('#', '');
    const full = clean.length === 3 ? clean.replace(/./g, c => c + c) : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  let fgRaf = 0;
  let fgTime = 0;

  const drawForegroundDrift = () => {
    if (!fgCanvas || !fgCtx) return;
    const cfg = snow.getOptions();
    document.body.classList.toggle('snow-no-pile', !cfg.accumulate);
    if (!cfg.accumulate) return;

    const cssW = window.innerWidth;
    const cssH = fgCanvas.clientHeight || 112;
    const px = Math.max(2, Math.round(cfg.pixelSize || 3));
    const cols = Math.ceil(cssW / px);
    const rows = Math.ceil(cssH / px);

    if (fgCanvas.width !== cols || fgCanvas.height !== rows) {
      fgCanvas.width = cols;
      fgCanvas.height = rows;
    }

    const img = fgCtx.createImageData(cols, rows);
    const data = img.data;
    const [baseR, baseG, baseB] = parseHexRgb(cfg.color);

    const { card, tree } = getSceneMetrics();
    const cardHalfCols = Math.max(12, card.halfWidth / px);
    const centerCol = card.centerX / px;
    const treeHalfCols = Math.max(12, tree.halfWidth / px);
    const treeCenterCol = tree.centerX / px;

    for (let x = 0; x < cols; x++) {
      // Rolling foreground snowbank cradling both the Christmas tree base (left)
      // and the tilted shiny crimson card (right)
      const u = x / Math.max(1, cols - 1);
      const dx = (x - centerCol) / Math.max(1, cardHalfCols);
      const tdx = (x - treeCenterCol) / Math.max(1, treeHalfCols);
      const baseWave =
        0.24 +
        0.075 * Math.sin(x * 0.055 + Math.sin(x * 0.017) * 1.9) +
        0.045 * Math.cos(x * 0.028 + 0.8);
      const treeMound = Math.exp(-Math.pow(tdx / 0.85, 2)) * 0.24;
      const leftShoulder = Math.exp(-Math.pow((dx + 1.08) / 0.52, 2)) * 0.26;
      const rightShoulder = Math.exp(-Math.pow((dx - 1.02) / 0.55, 2)) * 0.3;
      const centerLip = Math.exp(-Math.pow((dx - 0.12) / 0.85, 2)) * 0.14;
      const edgeLift = Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 0.1;

      const heightRows = Math.min(
        rows - 2,
        Math.max(4, Math.round(rows * (baseWave + treeMound + leftShoulder + rightShoulder + centerLip + edgeLift)))
      );
      const crestY = rows - heightRows;

      // Subtle crimson ambient bounce on the snow right around the card base
      const cardGlow = Math.exp(-Math.pow(dx / 1.1, 2)) * 0.14;

      for (let y = crestY; y < rows; y++) {
        const below = y - crestY;
        const crest = below <= 1 ? 1 : 0;
        const bayerIdx = (x & 3) + ((y & 3) << 2);
        const threshold = (BAYER_4X4[bayerIdx] + 0.5) / 16;
        const shade = Math.min(1, Math.max(0, (below - 1) / 10)) * 3;
        const step3 = Math.floor(shade) + (shade - Math.floor(shade) >= threshold ? 1 : 0);

        let body = Math.max(0.45, 0.96 - step3 * 0.12);
        // Subtle sparkle glints on the top snow rows
        const h = Math.sin(x * 12.9898 + y * 78.233 + Math.floor(fgTime * 1.4) * 37.719) * 43758.5453;
        const glint = below <= 3 && h - Math.floor(h) > 0.992 ? 0.24 : 0;
        const lum = Math.min(1, body + crest * 0.1 + glint);

        const idx = (y * cols + x) * 4;
        if (cfg.lightMode) {
          data[idx] = Math.min(255, Math.round(baseR * lum));
          data[idx + 1] = Math.min(255, Math.round(baseG * lum));
          data[idx + 2] = Math.min(255, Math.round(baseB * lum));
          data[idx + 3] = 242;
        } else {
          // Slight cool winter-blue shadow tint + soft red bounce right near the red card
          const shadowCool = step3 * 0.035;
          const r = Math.min(1, (baseR / 255) * lum + cardGlow * (1 - below / Math.max(1, heightRows)) * 0.45);
          const g = Math.min(1, (baseG / 255) * (lum - shadowCool * 0.4));
          const b = Math.min(1, (baseB / 255) * Math.min(1, lum + shadowCool * 0.6));
          data[idx] = Math.round(r * 255);
          data[idx + 1] = Math.round(g * 255);
          data[idx + 2] = Math.round(b * 255);
          data[idx + 3] = 255;
        }
      }
    }

    fgCtx.putImageData(img, 0, 0);
  };

  const tickForeground = now => {
    fgRaf = 0;
    const cfg = snow.getOptions();
    if (!cfg.paused && cfg.accumulate && !document.hidden) {
      fgTime = now * 0.001;
      drawForegroundDrift();
    }
    fgRaf = window.setTimeout(() => requestAnimationFrame(tickForeground), 380);
  };

  const syncCardSnowAlignment = () => {
    const { card } = getSceneMetrics();
    snow.update({ pilePeakX: card.normX });
    drawForegroundDrift();
  };

  window.addEventListener('resize', syncCardSnowAlignment, { passive: true });
  syncCardSnowAlignment();
  if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tickForeground(performance.now());
  }

  /* --------------------------------------------------------------------------
   * 4. Collapsible Snow Tuner Controls
   * ------------------------------------------------------------------------ */
  const panel = document.getElementById('snow-panel');
  const togglePanelBtn = document.getElementById('toggle-panel-btn');
  const resetBtn = document.getElementById('reset-snow-btn');
  const copyBtn = document.getElementById('copy-config-btn');

  const colorInput = document.getElementById('snow-color');
  const colorValue = document.getElementById('snow-color-val');
  const variantButtons = Array.from(document.querySelectorAll('[data-variant]'));

  const rangeBindings = [
    { id: 'snow-density', key: 'density', digits: 2 },
    { id: 'snow-speed', key: 'speed', digits: 2 },
    { id: 'snow-wind', key: 'wind', digits: 2 },
    { id: 'snow-flake-size', key: 'flakeSize', digits: 2 },
    { id: 'snow-pixel-size', key: 'pixelSize', digits: 0 },
    { id: 'snow-glow', key: 'glow', digits: 2 }
  ];

  const toggleBindings = [
    { id: 'snow-mouse', key: 'mouseInteraction' },
    { id: 'snow-accumulate', key: 'accumulate' },
    { id: 'snow-light', key: 'lightMode' },
    { id: 'snow-paused', key: 'paused' }
  ];

  const syncUi = cfg => {
    colorInput.value = cfg.color;
    colorValue.textContent = cfg.color;

    variantButtons.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.variant === cfg.variant);
    });

    rangeBindings.forEach(({ id, key, digits }) => {
      const input = document.getElementById(id);
      const output = document.getElementById(`${id}-val`);
      if (input) input.value = String(cfg[key]);
      if (output) output.textContent = Number(cfg[key]).toFixed(digits);
    });

    toggleBindings.forEach(({ id, key }) => {
      const input = document.getElementById(id);
      if (input) input.checked = Boolean(cfg[key]);
    });

    document.body.classList.toggle('theme-light', Boolean(cfg.lightMode));
    document.body.classList.toggle('snow-no-pile', !cfg.accumulate);
    drawForegroundDrift();
  };

  if (togglePanelBtn && panel) {
    togglePanelBtn.addEventListener('click', () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      togglePanelBtn.setAttribute('aria-expanded', String(!isOpen));
    });
  }

  variantButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      snow.update({ variant: btn.dataset.variant });
      syncUi(snow.getOptions());
    });
  });

  colorInput.addEventListener('input', () => {
    const color = colorInput.value;
    snow.update({ color });
    colorValue.textContent = color;
    drawForegroundDrift();
  });

  rangeBindings.forEach(({ id, key, digits }) => {
    const input = document.getElementById(id);
    const output = document.getElementById(`${id}-val`);
    input.addEventListener('input', () => {
      const value = Number(input.value);
      snow.update({ [key]: value });
      output.textContent = value.toFixed(digits);
      if (key === 'pixelSize') drawForegroundDrift();
    });
  });

  toggleBindings.forEach(({ id, key }) => {
    const input = document.getElementById(id);
    input.addEventListener('change', () => {
      const next = { [key]: input.checked };
      if (key === 'lightMode') {
        document.body.classList.toggle('theme-light', input.checked);
        const currentColor = snow.getOptions().color.toLowerCase();
        if (input.checked && currentColor === '#ffffff') {
          next.color = '#3b82f6';
        } else if (!input.checked && currentColor === '#3b82f6') {
          next.color = '#ffffff';
        }
      }
      snow.update(next);
      syncUi(snow.getOptions());
    });
  });

  resetBtn.addEventListener('click', () => {
    snow.update(INITIAL_SNOW_CONFIG);
    syncUi(snow.getOptions());
  });

  copyBtn.addEventListener('click', async () => {
    const cfg = snow.getOptions();
    const snippet = JSON.stringify(
      {
        color: cfg.color,
        variant: cfg.variant,
        density: cfg.density,
        speed: cfg.speed,
        wind: cfg.wind,
        flakeSize: cfg.flakeSize,
        pixelSize: cfg.pixelSize,
        glow: cfg.glow,
        accumulate: cfg.accumulate,
        mouseInteraction: cfg.mouseInteraction,
        lightMode: cfg.lightMode
      },
      null,
      2
    );

    try {
      await navigator.clipboard.writeText(snippet);
      copyBtn.textContent = 'Copied Config';
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Snow Config';
      }, 1600);
    } catch (_) {
      copyBtn.textContent = 'See Console';
      console.log('PixelSnow config:', snippet);
      window.setTimeout(() => {
        copyBtn.textContent = 'Copy Snow Config';
      }, 1600);
    }
  });

  syncUi(snow.getOptions());
})();
