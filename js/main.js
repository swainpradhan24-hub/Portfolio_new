(function () {
  'use strict';

  // Once you upload your photo at ./assets/profile.jpg, set PHOTO_SRC = './assets/profile.jpg'.
  // Until then, click "Upload Photo" in the top-right to preview your portrait on the 3D lanyard card!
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
    pilePeakX: 0.28,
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
   * 2. Mount 3D Physics Lanyard (Swain Pradhan — Shiny Red CSE Student Pass)
   * ------------------------------------------------------------------------ */
  const lanyardMount = document.getElementById('lanyard-mount');
  const photoInput = document.getElementById('card-photo-input');
  const uploadPhotoBtn = document.getElementById('upload-photo-btn');

  let lanyardInstance = null;
  let currentFrontUrl = '';
  const backUrl = window.LanyardArt ? window.LanyardArt.createBackCardUrl() : '';
  const strapUrl = window.LanyardArt ? window.LanyardArt.createStrapUrl() : '';

  const loadImageEl = src =>
    new Promise(resolve => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      if (!src.startsWith('data:')) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const buildFrontWithPhoto = async photoSrc => {
    const img = await loadImageEl(photoSrc);
    currentFrontUrl = window.LanyardArt ? window.LanyardArt.createFrontCardUrl(img) : '';
    if (lanyardInstance && currentFrontUrl) {
      lanyardInstance.update({ frontImage: currentFrontUrl });
    }
    return currentFrontUrl;
  };

  const mountLanyardWhenReady = async THREE => {
    if (!THREE || !lanyardMount || !window.createLanyard || lanyardInstance) return;

    let initialPhoto = PHOTO_SRC;
    if (!initialPhoto) {
      try {
        initialPhoto = localStorage.getItem(PHOTO_STORAGE_KEY) || '';
      } catch (_) {
        initialPhoto = '';
      }
    }

    const frontUrl = await buildFrontWithPhoto(initialPhoto);
    lanyardInstance = window.createLanyard(lanyardMount, THREE, {
      frontImage: frontUrl,
      backImage: backUrl,
      strapImage: strapUrl,
      imageFit: 'cover',
      cardColor: '#9d0c23',
      orientation: 'portrait',
      finish: 'metallic',
      cornerRadius: 0.32,
      size: 0.56,
      anchor: 'center',
      strapLength: 0.52,
      strapColor: '#18080e',
      strapWidth: 0.65,
      metal: 'silver',
      gravity: 1,
      damping: 0.45,
      elasticity: 0.55,
      breeze: 0.5,
      interactive: true,
      intro: true
    });
    window.portfolioLanyard = lanyardInstance;
  };

  if (window.THREE) {
    mountLanyardWhenReady(window.THREE);
  } else {
    window.addEventListener('three-ready', event => mountLanyardWhenReady(event.detail || window.THREE), {
      once: true
    });
  }

  if (uploadPhotoBtn && photoInput) {
    uploadPhotoBtn.addEventListener('click', () => photoInput.click());
    photoInput.addEventListener('change', () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) return;
        buildFrontWithPhoto(dataUrl);
        if (dataUrl.length < 2_500_000) {
          try {
            localStorage.setItem(PHOTO_STORAGE_KEY, dataUrl);
          } catch (_) {}
        }
        uploadPhotoBtn.textContent = 'Photo Updated';
        window.setTimeout(() => {
          uploadPhotoBtn.textContent = 'Upload Photo';
        }, 1800);
      };
      reader.readAsDataURL(file);
      photoInput.value = '';
    });
  }

  /* --------------------------------------------------------------------------
   * 3. Mount Grand Winter Tree, Render Scrollable Sections & Wire Boy Snow-Dive
   * ------------------------------------------------------------------------ */
  const treeMount = document.getElementById('winter-tree-mount');
  const winterTree = treeMount && window.createWinterTree ? window.createWinterTree(treeMount) : null;
  window.portfolioTree = winterTree;

  const depthsContainer = document.getElementById('depths-container');
  const depthsNav = document.getElementById('depths-nav');
  const boyDiveCanvas = document.getElementById('boy-dive-canvas');
  const boyDiver = boyDiveCanvas && window.createBoyDiver ? window.createBoyDiver(boyDiveCanvas, winterTree) : null;
  window.portfolioDiver = boyDiver;

  const SECTION_ORDER = [
    { key: 'education', num: '01' },
    { key: 'qualifications', num: '02' },
    { key: 'projects', num: '03' },
    { key: 'certificates', num: '04' }
  ];

  const sectionEls = {};

  const renderScrollableSections = () => {
    if (!depthsContainer) return;
    const dataset = window.PORTFOLIO_DATA || {};
    depthsContainer.innerHTML = '';

    SECTION_ORDER.forEach(({ key, num }) => {
      const data = dataset[key];
      if (!data) return;

      const section = document.createElement('section');
      section.id = `section-${key}`;
      section.className = `portfolio-section portfolio-section--${key}`;
      section.dataset.sectionKey = key;

      const header = document.createElement('header');
      header.className = 'section-header';
      header.innerHTML = `
        <div>
          <div class="section-eyebrow">
            <span class="section-dot" aria-hidden="true"></span>
            <span>${num} · Swain Pradhan</span>
          </div>
          <h2 class="section-title">${data.title}</h2>
          <p class="section-subtitle">${data.subtitle || ''}</p>
        </div>
        <div class="section-landing-pad" aria-hidden="true"></div>
      `;
      section.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'section-grid';

      (data.items || []).forEach(item => {
        const card = document.createElement('article');
        card.className = 'section-card';

        const top = document.createElement('div');
        top.className = 'section-card__top';
        if (item.badge) {
          const badge = document.createElement('span');
          badge.className = 'section-card__badge';
          badge.textContent = item.badge;
          top.appendChild(badge);
        }
        if (item.meta) {
          const meta = document.createElement('span');
          meta.className = 'section-card__meta';
          meta.textContent = item.meta;
          top.appendChild(meta);
        }
        card.appendChild(top);

        if (item.heading) {
          const h3 = document.createElement('h3');
          h3.className = 'section-card__heading';
          h3.textContent = item.heading;
          card.appendChild(h3);
        }

        if (item.detail) {
          const p = document.createElement('p');
          p.className = 'section-card__detail';
          p.textContent = item.detail;
          card.appendChild(p);
        }

        if (Array.isArray(item.tags) && item.tags.length > 0) {
          const tagsWrap = document.createElement('div');
          tagsWrap.className = 'section-card__tags';
          item.tags.forEach(tagText => {
            const tag = document.createElement('span');
            tag.className = 'section-card__tag';
            tag.textContent = tagText;
            tagsWrap.appendChild(tag);
          });
          card.appendChild(tagsWrap);
        }

        if (item.linkUrl) {
          const link = document.createElement('a');
          link.className = 'section-card__link';
          link.href = item.linkUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = `${item.linkLabel || 'Open link'} ->`;
          card.appendChild(link);
        }

        grid.appendChild(card);
      });

      section.appendChild(grid);
      depthsContainer.appendChild(section);
      sectionEls[key] = section;
    });
  };

  renderScrollableSections();

  const branchBtns = Array.from(document.querySelectorAll('.branch-btn[data-section]'));
  const navSectionBtns = Array.from(document.querySelectorAll('[data-nav-section]'));
  const scrollTopBtns = Array.from(document.querySelectorAll('[data-scroll-top]'));
  let arrivePulseTimer = 0;

  const setActiveNav = key => {
    navSectionBtns.forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.navSection === key);
    });
  };

  const navigateWithBoyDive = sectionKey => {
    const targetEl = sectionEls[sectionKey];
    if (!targetEl) return;

    const dataset = window.PORTFOLIO_DATA || {};
    const accent = dataset[sectionKey] ? dataset[sectionKey].accent : '#7dd3fc';

    setActiveNav(sectionKey);
    if (winterTree) winterTree.setHighlightedBranch(sectionKey);

    const highlightArrival = () => {
      Object.values(sectionEls).forEach(el => el.classList.remove('is-arrived'));
      targetEl.classList.add('is-arrived');
      if (arrivePulseTimer) window.clearTimeout(arrivePulseTimer);
      arrivePulseTimer = window.setTimeout(() => {
        targetEl.classList.remove('is-arrived');
      }, 2400);
    };

    if (boyDiver) {
      boyDiver.diveToSection(targetEl, { accent, onArrive: highlightArrival });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      highlightArrival();
    }
  };

  branchBtns.forEach(btn => {
    const key = btn.dataset.section;
    btn.addEventListener('click', () => navigateWithBoyDive(key));
    btn.addEventListener('mouseenter', () => {
      if (winterTree) winterTree.setHighlightedBranch(key);
    });
    btn.addEventListener('mouseleave', () => {
      if (winterTree) winterTree.setHighlightedBranch('');
    });
    btn.addEventListener('focus', () => {
      if (winterTree) winterTree.setHighlightedBranch(key);
    });
    btn.addEventListener('blur', () => {
      if (winterTree) winterTree.setHighlightedBranch('');
    });
  });

  navSectionBtns.forEach(btn => {
    btn.addEventListener('click', () => navigateWithBoyDive(btn.dataset.navSection));
  });

  const scrollBackToTree = () => {
    if (boyDiver) boyDiver.stop(true);
    if (winterTree) winterTree.setHighlightedBranch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  scrollTopBtns.forEach(btn => btn.addEventListener('click', scrollBackToTree));

  // Show sticky depths nav below the hero + return the boy to the swing when scrolled back up to the tree
  const heroScene = document.getElementById('hero-scene');
  let scrollTicking = false;
  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      const y = window.scrollY;
      const heroH = heroScene ? heroScene.offsetHeight : window.innerHeight;

      if (depthsNav) {
        depthsNav.classList.toggle('is-visible', y > heroH * 0.52);
      }

      // When user returns to the top tree view (and no dive is running), place the boy back on his swing
      if (y < 60 && (!boyDiver || !boyDiver.isActive())) {
        if (boyDiver && boyDiver.clearDockedBoy) boyDiver.clearDockedBoy();
        if (winterTree && winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(true);
      }

      // Scroll-spy active section highlight
      const probeThreshold = window.innerHeight * 0.38;
      let currentKey = '';
      for (const { key } of SECTION_ORDER) {
        const el = sectionEls[key];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeThreshold) currentKey = key;
      }
      if (currentKey) setActiveNav(currentKey);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
   * 4. Foreground Pixel-Dithered Snow Drift (wraps over the tree roots & horizon)
   * ------------------------------------------------------------------------ */
  const fgCanvas = document.getElementById('snow-foreground-canvas');
  const fgCtx = fgCanvas ? fgCanvas.getContext('2d') : null;
  const treeStage = document.querySelector('.winter-tree-stage');
  const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const getTreeMetrics = () => {
    const cssW = window.innerWidth || 1280;
    const treeRect = treeStage ? treeStage.getBoundingClientRect() : null;
    if (treeRect && treeRect.width > 0) {
      const centerX = treeRect.left + treeRect.width * 0.4;
      return {
        centerX,
        halfWidth: treeRect.width * 0.26,
        normX: Math.min(0.95, Math.max(0.05, centerX / cssW))
      };
    }
    return { centerX: cssW * 0.26, halfWidth: 165, normX: 0.26 };
  };

  const parseHexRgb = hex => {
    const clean = String(hex || '#ffffff').replace('#', '');
    const full = clean.length === 3 ? clean.replace(/./g, c => c + c) : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [255, 255, 255];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };

  let fgTime = 0;

  const drawForegroundDrift = () => {
    if (!fgCanvas || !fgCtx) return;
    const cfg = snow.getOptions();
    document.body.classList.toggle('snow-no-pile', !cfg.accumulate);
    if (!cfg.accumulate) return;

    const cssW = window.innerWidth;
    const cssH = fgCanvas.clientHeight || 104;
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

    const tree = getTreeMetrics();
    const treeHalfCols = Math.max(12, tree.halfWidth / px);
    const treeCenterCol = tree.centerX / px;

    for (let x = 0; x < cols; x++) {
      const u = x / Math.max(1, cols - 1);
      const tdx = (x - treeCenterCol) / Math.max(1, treeHalfCols);
      const baseWave =
        0.26 +
        0.09 * Math.sin(x * 0.05 + Math.sin(x * 0.017) * 1.9) +
        0.05 * Math.cos(x * 0.026 + 0.9);
      const treeMound = Math.exp(-Math.pow(tdx / 0.9, 2)) * 0.28;
      const rightDune = Math.exp(-Math.pow((u - 0.82) / 0.22, 2)) * 0.14;
      const edgeLift = Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 0.12;

      const heightRows = Math.min(
        rows - 2,
        Math.max(4, Math.round(rows * (baseWave + treeMound + rightDune + edgeLift)))
      );
      const crestY = rows - heightRows;

      for (let y = crestY; y < rows; y++) {
        const below = y - crestY;
        const crest = below <= 1 ? 1 : 0;
        const bayerIdx = (x & 3) + ((y & 3) << 2);
        const threshold = (BAYER_4X4[bayerIdx] + 0.5) / 16;
        const shade = Math.min(1, Math.max(0, (below - 1) / 10)) * 3;
        const step3 = Math.floor(shade) + (shade - Math.floor(shade) >= threshold ? 1 : 0);

        const body = Math.max(0.45, 0.96 - step3 * 0.12);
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
          const shadowCool = step3 * 0.035;
          const r = Math.min(1, (baseR / 255) * lum);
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

  const syncSnowAlignment = () => {
    const { normX } = getTreeMetrics();
    snow.update({ pilePeakX: normX });
    drawForegroundDrift();
  };

  const tickForeground = now => {
    const cfg = snow.getOptions();
    if (!cfg.paused && cfg.accumulate && !document.hidden) {
      fgTime = now * 0.001;
      drawForegroundDrift();
    }
    window.setTimeout(() => requestAnimationFrame(tickForeground), 380);
  };

  window.addEventListener('resize', syncSnowAlignment, { passive: true });
  syncSnowAlignment();
  if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tickForeground(performance.now());
  }

  /* --------------------------------------------------------------------------
   * 5. Collapsible Snow Tuner Controls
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
