(function () {
  'use strict';

  // Set PHOTO_SRC = './assets/profile.jpg' once you add your portrait file to the repo.
  const PHOTO_SRC = '';
  // Set RESUME_URL = './assets/resume.pdf' (or a hosted URL) once your resume is ready.
  const RESUME_URL = '';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Background snow: cut density roughly in half with smaller, fainter flakes so text stands out
  const INITIAL_BACK_SNOW = {
    color: '#ffffff',
    variant: 'snowflake',
    density: 0.24,
    speed: 0.78,
    wind: 0.2,
    sway: 0.45,
    flakeSize: 0.55,
    pixelSize: 2,
    depth: 0.85,
    brightness: 0.85,
    glow: 0.45,
    twinkle: 0.28,
    accumulate: true,
    pilePeakX: 0.22,
    mouseInteraction: true,
    intro: true,
    fade: 0,
    opacity: 0.58,
    lightMode: false,
    paused: false
  };

  // Foreground depth snow: just a few larger flakes gently drifting in front
  const buildFrontSnowConfig = base => ({
    color: base.color,
    variant: base.variant,
    density: Math.min(0.14, Math.max(0, base.density * 0.22)),
    speed: base.speed * 1.45,
    wind: Math.min(2, Math.max(-2, base.wind * 1.35)),
    sway: 0.65,
    flakeSize: 1.55,
    pixelSize: 4,
    depth: 0.3,
    brightness: 0.95,
    glow: Math.max(0.25, base.glow * 1.25),
    twinkle: 0.35,
    accumulate: false,
    mouseInteraction: base.mouseInteraction,
    intro: true,
    fade: 0.08,
    opacity: base.lightMode ? 0.48 : 0.4,
    lightMode: base.lightMode,
    paused: base.paused
  });

  /* --------------------------------------------------------------------------
   * 1. Mount Layered PixelSnow (Back faint layer + Front sparse large flakes)
   * ------------------------------------------------------------------------ */
  const snowMount = document.getElementById('pixel-snow-layer');
  const snowFrontMount = document.getElementById('pixel-snow-front');
  const snow = window.createPixelSnow(snowMount, INITIAL_BACK_SNOW);
  if (!snow) return;
  const frontSnow = snowFrontMount ? window.createPixelSnow(snowFrontMount, buildFrontSnowConfig(INITIAL_BACK_SNOW)) : null;

  window.portfolioSnow = snow;
  window.portfolioFrontSnow = frontSnow;

  const updateSnowLayers = partial => {
    snow.update(partial);
    if (frontSnow) frontSnow.update(buildFrontSnowConfig(snow.getOptions()));
  };

  /* --------------------------------------------------------------------------
   * 1b. Mount ShinyText for Hero Name ("SWAIN PRADHAN")
   * ------------------------------------------------------------------------ */
  const heroNameMount = document.getElementById('hero-name-shiny');
  const heroShinyText =
    heroNameMount && window.createShinyText
      ? window.createShinyText(heroNameMount, {
          text: 'SWAIN PRADHAN',
          color: '#cbd5e1',
          shineColor: '#ffffff',
          speed: 2.4,
          delay: 0.5,
          angle: 118,
          shineWidth: 42,
          softness: 0.8,
          glow: 0.45,
          trigger: 'loop'
        })
      : null;
  window.portfolioHeroShiny = heroShinyText;

  /* --------------------------------------------------------------------------
   * 2. Mount 3D Physics Lanyard (Swain Pradhan — Crimson Metallic Student Pass)
   * ------------------------------------------------------------------------ */
  const lanyardMount = document.getElementById('lanyard-mount');
  const backUrl = window.LanyardArt ? window.LanyardArt.createBackCardUrl() : '';
  const strapUrl = window.LanyardArt ? window.LanyardArt.createStrapUrl() : '';
  let lanyardInstance = null;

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

  const mountLanyardWhenReady = async THREE => {
    if (!THREE || !lanyardMount || !window.createLanyard || lanyardInstance) return;
    const photoImg = await loadImageEl(PHOTO_SRC);
    const frontUrl = window.LanyardArt ? window.LanyardArt.createFrontCardUrl(photoImg) : '';

    lanyardInstance = window.createLanyard(lanyardMount, THREE, {
      frontImage: frontUrl,
      backImage: backUrl,
      strapImage: strapUrl,
      imageFit: 'cover',
      cardColor: '#a80d27',
      orientation: 'portrait',
      finish: 'metallic',
      cornerRadius: 0.32,
      size: 0.48,
      anchor: 'center',
      strapLength: 0.24,
      strapColor: '#18080e',
      strapWidth: 0.62,
      metal: 'silver',
      gravity: 1,
      damping: 0.42,
      elasticity: 0.58,
      breeze: 0.5,
      interactive: true,
      intro: true,
      breakOff: true,
      breakDelay: 2.5,
      onSnowImpact: (sx, sy) => {
        if (window.portfolioDiver && window.portfolioDiver.splashAtScreen) {
          window.portfolioDiver.splashAtScreen(sx, sy, 34, '#fda4af');
        }
      }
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

  /* --------------------------------------------------------------------------
   * 3. Hero Resume Button & Scroll-Down Cue
   * ------------------------------------------------------------------------ */
  const resumeBtn = document.getElementById('resume-btn');
  const resumeStatus = document.getElementById('resume-status');
  const scrollDownCue = document.getElementById('scroll-down-cue');

  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      if (RESUME_URL) {
        window.open(RESUME_URL, '_blank', 'noopener,noreferrer');
        return;
      }
      if (resumeStatus) {
        resumeStatus.textContent = 'Resume will be available soon.';
        window.setTimeout(() => {
          resumeStatus.textContent = '';
        }, 2800);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 4. Mount Grand Winter Tree, Render Scrollable Sections & Wire Boy Snow-Dive
   * ------------------------------------------------------------------------ */
  const treeMount = document.getElementById('winter-tree-mount');
  const winterTree = treeMount && window.createWinterTree ? window.createWinterTree(treeMount) : null;
  window.portfolioTree = winterTree;

  const depthsContainer = document.getElementById('depths-container');
  const depthsNav = document.getElementById('depths-nav');
  const boyDiveCanvas = document.getElementById('boy-dive-canvas');
  const boyDiver = boyDiveCanvas && window.createBoyDiver ? window.createBoyDiver(boyDiveCanvas, winterTree) : null;
  window.portfolioDiver = boyDiver;

  const SECTION_KEYS = ['education', 'qualifications', 'projects', 'certificates'];
  const sectionEls = {};
  const carouselInstances = [];

  const getCarouselFadeColor = isLight => (isLight ? '#eef3fb' : '#080e1c');

  const renderCarouselSection = (key, data, items) => {
    const wrap = document.createElement('div');
    wrap.className = 'carousel-section';

    if (items.length === 0) {
      const shell = document.createElement('div');
      shell.className = 'carousel-empty-shell';
      shell.innerHTML = `
        <div class="carousel-empty-ring" aria-hidden="true"></div>
        <div class="carousel-empty-title">3D Carousel Ready</div>
        <p class="carousel-empty-text"></p>
      `;
      shell.querySelector('.carousel-empty-text').textContent = data.emptyText || 'Items coming soon.';
      wrap.appendChild(shell);
      return wrap;
    }

    const stageBox = document.createElement('div');
    stageBox.className = 'carousel-stage-box';
    const stageMount = document.createElement('div');
    stageMount.className = 'carousel-stage-mount';
    stageBox.appendChild(stageMount);
    wrap.appendChild(stageBox);

    const controls = document.createElement('div');
    controls.className = 'carousel-controls';

    const navGroup = document.createElement('div');
    navGroup.className = 'carousel-nav-group';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'carousel-nav-btn';
    prevBtn.setAttribute('aria-label', `Previous ${data.title.toLowerCase()} item`);
    prevBtn.textContent = '<- Prev';

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'carousel-nav-btn';
    nextBtn.setAttribute('aria-label', `Next ${data.title.toLowerCase()} item`);
    nextBtn.textContent = 'Next ->';

    navGroup.appendChild(prevBtn);
    navGroup.appendChild(nextBtn);
    controls.appendChild(navGroup);

    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'carousel-pills';
    const pillButtons = items.map((item, idx) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = idx === 0 ? 'carousel-pill is-active' : 'carousel-pill';
      pill.textContent = item.title || item.heading || `Item ${idx + 1}`;
      pillsWrap.appendChild(pill);
      return pill;
    });
    controls.appendChild(pillsWrap);
    wrap.appendChild(controls);

    const details = document.createElement('article');
    details.className = 'carousel-active-details';
    details.setAttribute('aria-live', 'polite');
    wrap.appendChild(details);

    const syncActiveDetails = index => {
      const item = items[index] || items[0];
      if (!item) return;

      pillButtons.forEach((pill, i) => {
        const active = i === index;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', String(active));
      });

      details.innerHTML = '';

      const head = document.createElement('div');
      head.className = 'carousel-active-details__header';

      const titleEl = document.createElement('h3');
      titleEl.className = 'carousel-active-details__title';
      titleEl.textContent = item.title || item.heading || '';
      head.appendChild(titleEl);

      if (item.badge || item.meta) {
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
        head.appendChild(top);
      }
      details.appendChild(head);

      if (item.detail) {
        const p = document.createElement('p');
        p.className = 'carousel-active-details__desc';
        p.textContent = item.detail;
        details.appendChild(p);
      }

      const footer = document.createElement('div');
      footer.className = 'carousel-active-details__footer';

      if (Array.isArray(item.tags) && item.tags.length > 0) {
        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'section-card__tags';
        tagsWrap.style.marginTop = '0';
        tagsWrap.style.paddingTop = '0';
        item.tags.forEach(tagText => {
          const tag = document.createElement('span');
          tag.className = 'section-card__tag';
          tag.textContent = tagText;
          tagsWrap.appendChild(tag);
        });
        footer.appendChild(tagsWrap);
      }

      const links = [];
      if (item.liveUrl) links.push({ label: 'Live Demo', url: item.liveUrl, primary: true });
      if (item.repoUrl) links.push({ label: 'GitHub', url: item.repoUrl, primary: !item.liveUrl });
      if (item.linkUrl) links.push({ label: item.linkLabel || 'View Credential', url: item.linkUrl, primary: true });

      if (links.length > 0) {
        const linksWrap = document.createElement('div');
        linksWrap.className = 'carousel-active-details__links';
        links.forEach(({ label, url, primary }) => {
          const a = document.createElement('a');
          a.className = primary ? 'carousel-action-link carousel-action-link--primary' : 'carousel-action-link';
          a.href = url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = `${label} ->`;
          linksWrap.appendChild(a);
        });
        footer.appendChild(linksWrap);
      }

      if (footer.childNodes.length > 0) details.appendChild(footer);
    };

    syncActiveDetails(0);

    if (window.createCircularCarousel) {
      const instance = window.createCircularCarousel(stageMount, {
        items: items.map(item => ({
          src: item.src || item.image || '',
          alt: item.alt || item.imageAlt || item.title || item.heading || '',
          title: item.title || item.heading || '',
          subtitle: item.subtitle || item.meta || ''
        })),
        preset: 'cylinder',
        intro: 'rise',
        cardWidth: 460,
        aspectRatio: 16 / 10,
        gap: 56,
        minSlots: 5,
        curve: 0.45,
        tilt: -4,
        perspective: 2200,
        autoplay: 'drift',
        speed: 12,
        pauseOnHover: true,
        focusOnClick: true,
        depthFade: 0.45,
        fadeColor: getCarouselFadeColor(document.body.classList.contains('theme-light')),
        cornerRadius: 16,
        captions: true,
        ariaLabel: `${data.title} 3D showcase carousel`,
        onChange: index => syncActiveDetails(index),
        onItemClick: (_, index, wasFront) => {
          syncActiveDetails(index);
          if (wasFront) {
            const target = items[index];
            const url = target && (target.liveUrl || target.repoUrl || target.linkUrl);
            if (url) window.open(url, '_blank', 'noopener,noreferrer');
          }
        }
      });

      if (instance) {
        carouselInstances.push(instance);
        prevBtn.addEventListener('click', () => instance.stepBy(-1));
        nextBtn.addEventListener('click', () => instance.stepBy(1));
        pillButtons.forEach((pill, idx) => {
          pill.addEventListener('click', () => instance.focusIndex(idx));
        });
      }
    }

    return wrap;
  };

  const renderSectionCard = (item, isProject) => {
    const card = document.createElement('article');
    card.className = isProject ? 'section-card project-card' : 'section-card';

    if (isProject && item.image) {
      const figure = document.createElement('figure');
      figure.className = 'project-card__media';
      const img = document.createElement('img');
      img.className = 'project-card__img';
      img.src = item.image;
      img.alt = item.imageAlt || `${item.heading || 'Project'} screenshot`;
      img.loading = 'lazy';
      figure.appendChild(img);
      card.appendChild(figure);
    }

    const body = document.createElement('div');
    body.className = 'section-card__body';

    if (item.badge || item.meta) {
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
      body.appendChild(top);
    }

    if (item.heading) {
      const h3 = document.createElement('h3');
      h3.className = 'section-card__heading';
      h3.textContent = item.heading;
      body.appendChild(h3);
    }

    if (item.detail) {
      const p = document.createElement('p');
      p.className = 'section-card__detail';
      p.textContent = item.detail;
      body.appendChild(p);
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
      body.appendChild(tagsWrap);
    }

    const links = [];
    if (item.repoUrl) links.push({ label: 'GitHub', url: item.repoUrl });
    if (item.liveUrl) links.push({ label: 'Live Demo', url: item.liveUrl });
    if (item.linkUrl) links.push({ label: item.linkLabel || 'View', url: item.linkUrl });

    if (links.length > 0) {
      const linksWrap = document.createElement('div');
      linksWrap.className = 'section-card__links';
      links.forEach(({ label, url }) => {
        const a = document.createElement('a');
        a.className = 'section-card__link';
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `${label} ->`;
        linksWrap.appendChild(a);
      });
      body.appendChild(linksWrap);
    }

    card.appendChild(body);
    return card;
  };

  const renderScrollableSections = () => {
    if (!depthsContainer) return;
    const dataset = window.PORTFOLIO_DATA || {};
    depthsContainer.innerHTML = '';

    SECTION_KEYS.forEach(key => {
      const data = dataset[key];
      if (!data) return;

      const section = document.createElement('section');
      section.id = `section-${key}`;
      section.className = `portfolio-section portfolio-section--${key}`;
      section.dataset.sectionKey = key;
      section.setAttribute('aria-labelledby', `heading-${key}`);

      const header = document.createElement('header');
      header.className = 'section-header';
      header.innerHTML = `
        <div>
          <div class="section-eyebrow">
            <span class="section-dot" aria-hidden="true"></span>
            <span>Swain Pradhan</span>
          </div>
          <h2 id="heading-${key}" class="section-title">${data.title}</h2>
          <p class="section-subtitle">${data.subtitle || ''}</p>
        </div>
        <div class="section-landing-pad" aria-hidden="true"></div>
      `;
      section.appendChild(header);

      const items = Array.isArray(data.items) ? data.items : [];
      if (data.display === 'carousel') {
        section.appendChild(renderCarouselSection(key, data, items));
      } else if (items.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'section-empty';
        empty.textContent = data.emptyText || 'Details coming soon.';
        section.appendChild(empty);
      } else {
        const grid = document.createElement('div');
        grid.className = 'section-grid';
        items.forEach(item => grid.appendChild(renderSectionCard(item, key === 'projects')));
        section.appendChild(grid);
      }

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
      const active = btn.dataset.navSection === key;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  };

  const highlightSectionArrival = targetEl => {
    if (!targetEl) return;
    Object.values(sectionEls).forEach(el => el.classList.remove('is-arrived'));
    targetEl.classList.add('is-arrived');
    if (arrivePulseTimer) window.clearTimeout(arrivePulseTimer);
    arrivePulseTimer = window.setTimeout(() => {
      targetEl.classList.remove('is-arrived');
    }, 2400);
  };

  const navigateWithBoyDive = sectionKey => {
    const targetEl = sectionEls[sectionKey];
    if (!targetEl) return;

    const dataset = window.PORTFOLIO_DATA || {};
    const accent = dataset[sectionKey] ? dataset[sectionKey].accent : '#7dd3fc';

    setActiveNav(sectionKey);
    if (winterTree) winterTree.setHighlightedBranch(sectionKey);

    if (boyDiver) {
      boyDiver.diveToSection(targetEl, { accent, onArrive: () => highlightSectionArrival(targetEl) });
    } else {
      targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      highlightSectionArrival(targetEl);
    }
  };

  if (scrollDownCue) {
    scrollDownCue.addEventListener('click', () => navigateWithBoyDive('education'));
  }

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

  let returningToTree = false;
  let returnTimer = 0;

  const scrollBackToTree = () => {
    returningToTree = true;
    if (returnTimer) window.clearTimeout(returnTimer);
    returnTimer = window.setTimeout(() => {
      returningToTree = false;
    }, 1400);
    if (boyDiver) boyDiver.stop(true);
    if (winterTree) winterTree.setHighlightedBranch('');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  scrollTopBtns.forEach(btn => btn.addEventListener('click', scrollBackToTree));

  const heroScene = document.getElementById('hero-scene');
  let scrollTicking = false;
  let lastScrollY = window.scrollY;

  const pickBestVisibleSection = () => {
    // If near the very bottom of the page, pick the final section
    const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
    if (nearBottom) return SECTION_KEYS[SECTION_KEYS.length - 1];

    // Otherwise pick the section whose top is closest to the upper-middle reading line
    const targetLine = window.innerHeight * 0.34;
    let bestKey = SECTION_KEYS[0];
    let bestDist = Infinity;
    for (const key of SECTION_KEYS) {
      const el = sectionEls[key];
      if (!el) continue;
      const dist = Math.abs(el.getBoundingClientRect().top - targetLine);
      if (dist < bestDist) {
        bestDist = dist;
        bestKey = key;
      }
    }
    return bestKey;
  };

  const onScroll = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      scrollTicking = false;
      const y = window.scrollY;
      const scrollingDown = y > lastScrollY;
      lastScrollY = y;
      const heroH = heroScene ? heroScene.offsetHeight : window.innerHeight;

      if (depthsNav) {
        depthsNav.classList.toggle('is-visible', y > heroH * 0.52);
      }

      // When scrolled back up to the top hero (and no click-dive is active), put the boy back on his swing
      if (y < 75 && (!boyDiver || !boyDiver.isGuidedDive())) {
        returningToTree = false;
        if (boyDiver) boyDiver.stop(true);
        else if (winterTree && winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(true);
        setActiveNav('');
        return;
      }

      if (returningToTree) return;

      const activeKey = pickBestVisibleSection();
      if (activeKey) setActiveNav(activeKey);

      // Reactive manual-scroll dive: as soon as user scrolls past the top tree,
      // launch the boy off the swing and follow wherever they scroll!
      if (boyDiver && !boyDiver.isGuidedDive() && y > 90 && activeKey) {
        const targetEl = sectionEls[activeKey];
        const dataset = window.PORTFOLIO_DATA || {};
        const accent = dataset[activeKey] ? dataset[activeKey].accent : '#7dd3fc';
        const alreadyDockedHere = boyDiver.getDockedSectionKey && boyDiver.getDockedSectionKey() === activeKey;

        if (targetEl && (!alreadyDockedHere || scrollingDown)) {
          boyDiver.followScrollTo(targetEl, {
            sectionKey: activeKey,
            accent,
            onArrive: () => highlightSectionArrival(targetEl)
          });
        }
      }
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------------------------------
   * 5. Foreground Pixel-Dithered Snow Drift (wraps over the tree roots & horizon)
   * ------------------------------------------------------------------------ */
  const fgCanvas = document.getElementById('snow-foreground-canvas');
  const fgCtx = fgCanvas ? fgCanvas.getContext('2d') : null;
  const treeStage = document.querySelector('.winter-tree-stage');
  const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const getTreeMetrics = () => {
    const cssW = window.innerWidth || 1280;
    const treeRect = treeStage ? treeStage.getBoundingClientRect() : null;
    if (treeRect && treeRect.width > 0) {
      const centerX = treeRect.left + treeRect.width * 0.44;
      return {
        centerX,
        halfWidth: treeRect.width * 0.34,
        normX: Math.min(0.95, Math.max(0.05, centerX / cssW))
      };
    }
    return { centerX: cssW * 0.22, halfWidth: 155, normX: 0.22 };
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
    const px = 3;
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

    const lanyardStage = document.querySelector('.lanyard-stage');
    const lanyardRect = lanyardStage ? lanyardStage.getBoundingClientRect() : null;
    const cardCenterCol = lanyardRect && lanyardRect.width > 0 ? (lanyardRect.left + lanyardRect.width * 0.5) / px : cols * 0.85;
    const cardHalfCols = lanyardRect && lanyardRect.width > 0 ? (lanyardRect.width * 0.3) / px : 48;

    for (let x = 0; x < cols; x++) {
      const u = x / Math.max(1, cols - 1);
      const tdx = (x - treeCenterCol) / Math.max(1, treeHalfCols);
      const cdx = (x - cardCenterCol) / Math.max(1, cardHalfCols);
      const baseWave =
        0.24 +
        0.08 * Math.sin(x * 0.05 + Math.sin(x * 0.017) * 1.9) +
        0.045 * Math.cos(x * 0.026 + 0.9);
      const treeMound = Math.exp(-Math.pow(tdx / 0.9, 2)) * 0.28;
      // Sculpted snow shoulders hugging the embedded red ID card on the right
      const cardShoulders =
        Math.exp(-Math.pow((cdx + 0.95) / 0.55, 2)) * 0.22 +
        Math.exp(-Math.pow((cdx - 0.95) / 0.55, 2)) * 0.26 +
        Math.exp(-Math.pow(cdx / 0.95, 2)) * 0.14;
      const edgeLift = Math.pow(Math.abs(u - 0.5) * 2, 2.2) * 0.1;

      const heightRows = Math.min(
        rows - 2,
        Math.max(4, Math.round(rows * (baseWave + treeMound + cardShoulders + edgeLift)))
      );
      const crestY = rows - heightRows;
      const cardGlow = Math.exp(-Math.pow(cdx / 1.15, 2)) * 0.12;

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
  if (!reducedMotion) tickForeground(performance.now());

  /* --------------------------------------------------------------------------
   * 6. Compact Snow Settings Icon & Popover
   * ------------------------------------------------------------------------ */
  const panel = document.getElementById('snow-panel');
  const togglePanelBtn = document.getElementById('toggle-panel-btn');
  const resetBtn = document.getElementById('reset-snow-btn');

  const colorInput = document.getElementById('snow-color');
  const colorValue = document.getElementById('snow-color-val');
  const variantButtons = Array.from(document.querySelectorAll('[data-variant]'));

  const rangeBindings = [
    { id: 'snow-density', key: 'density', digits: 2 },
    { id: 'snow-speed', key: 'speed', digits: 2 },
    { id: 'snow-wind', key: 'wind', digits: 2 },
    { id: 'snow-glow', key: 'glow', digits: 2 }
  ];

  const toggleBindings = [
    { id: 'snow-mouse', key: 'mouseInteraction' },
    { id: 'snow-accumulate', key: 'accumulate' },
    { id: 'snow-light', key: 'lightMode' },
    { id: 'snow-paused', key: 'paused' }
  ];

  const syncUi = cfg => {
    if (colorInput) colorInput.value = cfg.color;
    if (colorValue) colorValue.textContent = cfg.color;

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
    if (heroShinyText) {
      heroShinyText.update(
        cfg.lightMode
          ? { color: '#1e293b', shineColor: '#64748b', glow: 0.2 }
          : { color: '#cbd5e1', shineColor: '#ffffff', glow: 0.45 }
      );
    }
    const nextFade = getCarouselFadeColor(Boolean(cfg.lightMode));
    carouselInstances.forEach(c => c.setFadeColor && c.setFadeColor(nextFade));
    drawForegroundDrift();
  };

  if (togglePanelBtn && panel) {
    togglePanelBtn.addEventListener('click', () => {
      const isOpen = !panel.hidden;
      panel.hidden = isOpen;
      togglePanelBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        panel.hidden = true;
        togglePanelBtn.setAttribute('aria-expanded', 'false');
        togglePanelBtn.focus();
      }
    });
  }

  variantButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      updateSnowLayers({ variant: btn.dataset.variant });
      syncUi(snow.getOptions());
    });
  });

  if (colorInput) {
    colorInput.addEventListener('input', () => {
      const color = colorInput.value;
      updateSnowLayers({ color });
      if (colorValue) colorValue.textContent = color;
      drawForegroundDrift();
    });
  }

  rangeBindings.forEach(({ id, key, digits }) => {
    const input = document.getElementById(id);
    const output = document.getElementById(`${id}-val`);
    if (!input) return;
    input.addEventListener('input', () => {
      const value = Number(input.value);
      updateSnowLayers({ [key]: value });
      if (output) output.textContent = value.toFixed(digits);
    });
  });

  toggleBindings.forEach(({ id, key }) => {
    const input = document.getElementById(id);
    if (!input) return;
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
      updateSnowLayers(next);
      syncUi(snow.getOptions());
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      updateSnowLayers(INITIAL_BACK_SNOW);
      syncUi(snow.getOptions());
    });
  }

  syncUi(snow.getOptions());
})();
