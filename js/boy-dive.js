/**
 * Boy Jump-Off-Swing & Snow-Dive Camera-Follow Animator
 * Orchestrates:
 *   1. Seamless handoff from the SVG boy on the tree swing (or previous section box)
 *   2. Parabolic jump arc + empty-swing recoil
 *   3. Snowbank impact with crisp pixel snow splash particles
 *   4. Smooth camera-follow scroll down through the snow to the target section
 *   5. Pop-out landing directly into the section's landing pad where he stays & waves!
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const PALETTE = {
    P: '#ffffff',
    p: '#dbeafe',
    R: '#ef4444',
    r: '#dc2626',
    d: '#991b1b',
    W: '#ffffff',
    w: '#cbd5e1',
    H: '#1c1926',
    h: '#312b40',
    S: '#f5cba7',
    s: '#dfa982',
    E: '#0f172a',
    C: '#fde68a',
    c: '#f59e0b',
    J: '#3b6ea5',
    j: '#1e3a5f',
    k: '#132640',
    M: '#dc2626',
    N: '#2b3d59',
    n: '#192334',
    B: '#704024',
    b: '#472614'
  };

  // Pose 1: Joyful mid-air leap off the swing
  const POSE_LEAP = [
    '....rrRRRR..........',
    '..PprRRRRRR.........',
    '.PPpdRRRRRRR........',
    '..pp.WWWWWWWW.......',
    '.....wWWWWWWw.......',
    '.....HHhSSSS........',
    '.....HHHSSES........',
    '.....HHhSSSS........',
    '....cCCCCCCC........',
    '..ccC.kJJJj..M......',
    '.cc..MkJJJjjjM......',
    '......kJJJjj........',
    '......kjjjjj........',
    '......nNNNNNN.......',
    '.....nNN..nNNN......',
    '....nNN....nNN......',
    '....wWW....wWW......',
    '...BBB.....BBB......',
    '...bbb.....bbb......'
  ];

  // Pose 2: Head-first snow dive
  const POSE_DIVE = [
    '.......bbb..........',
    '......BBB.bb........',
    '......wWWwBB........',
    '......nNNnWW........',
    '......nNNNNn........',
    '......nNNNN.........',
    '.....kjjjjj.........',
    '....cckJJJjj........',
    '...cC.kJJJjj........',
    '....C.kJJJj.........',
    '....cCCCCCCC........',
    '...P.HHhSSSS........',
    '..PP.HHHSSES........',
    '..pprrRRRRRR........',
    '....rRRRRRRrM.......',
    '.....WWWWWWWM.......',
    '......wWWWWw........',
    '.......M..M.........'
  ];

  // Pose 3A: Standing & waving (hand raised outer)
  const POSE_WAVE_A = [
    '.......rRRR.........',
    '.....rrRRRRR........',
    '....rRRRRRRr........',
    '..PprrRRRRRRr.......',
    '.PPp.dRRRRRRr.......',
    '..pp.WWWWWWWW.......',
    '.....wWWWWWWw.......',
    '.....HHhSSSS........',
    '.....HHHSSES........',
    '.....HHhSSSS...MM...',
    '......HhSSs...jMM...',
    '....cCCCCCCC.jj.....',
    '...cC.kJJJjjjj......',
    '..cc..kJJJjj........',
    '.....MkJJJjj........',
    '......kjjjjj........',
    '......nNNNNn........',
    '......nNNnNN........',
    '......nNNnNN........',
    '......wWWwWW........',
    '......BBbBBb........',
    '......bbbbbb........'
  ];

  // Pose 3B: Standing & waving (hand tilted closer — friendly back-and-forth wave!)
  const POSE_WAVE_B = [
    '.......rRRR.........',
    '.....rrRRRRR........',
    '....rRRRRRRr........',
    '..PprrRRRRRRr.......',
    '.PPp.dRRRRRRr.......',
    '..pp.WWWWWWWW.......',
    '.....wWWWWWWw.......',
    '.....HHhSSSS........',
    '.....HHHSSES..MM....',
    '.....HHhSSSS..MM....',
    '......HhSSs...jj....',
    '....cCCCCCCC..j.....',
    '...cC.kJJJjjjj......',
    '..cc..kJJJjj........',
    '.....MkJJJjj........',
    '......kjjjjj........',
    '......nNNNNn........',
    '......nNNnNN........',
    '......nNNnNN........',
    '......wWWwWW........',
    '......BBbBBb........',
    '......bbbbbb........'
  ];

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutQuad = t => 1 - (1 - t) * (1 - t);
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  // Build crisp animated SVG waving boy to stand inside a section's .section-landing-pad
  function createWavingBoyElement() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 20 22');
    svg.setAttribute('class', 'waving-boy-svg');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Pixelated boy wearing a Christmas hat waving cheerfully');

    const buildFrameGroup = (sprite, className) => {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', className);
      sprite.forEach((line, y) => {
        for (let x = 0; x < line.length; x++) {
          const fill = PALETTE[line[x]];
          if (!fill) continue;
          const rect = document.createElementNS(SVG_NS, 'rect');
          rect.setAttribute('x', String(x));
          rect.setAttribute('y', String(y));
          rect.setAttribute('width', '1');
          rect.setAttribute('height', '1');
          rect.setAttribute('fill', fill);
          g.appendChild(rect);
        }
      });
      return g;
    };

    svg.appendChild(buildFrameGroup(POSE_WAVE_A, 'waving-boy-frame waving-boy-frame--a'));
    svg.appendChild(buildFrameGroup(POSE_WAVE_B, 'waving-boy-frame waving-boy-frame--b'));
    return svg;
  }

  function createBoyDiver(canvas, winterTree) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let raf = 0;
    let activeRun = null;
    let followRun = null;
    let particles = [];
    let dockedPadEl = null;
    let dockedSectionKey = '';
    let lastUserScrollTime = 0;
    let dpr = 1;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const clearDockedBoy = () => {
      if (dockedPadEl) {
        dockedPadEl.innerHTML = '';
        dockedPadEl.classList.remove('has-boy');
        dockedPadEl = null;
        dockedSectionKey = '';
      }
    };

    const dockBoyInPad = (padEl, sectionKey) => {
      clearDockedBoy();
      if (!padEl) return;
      padEl.appendChild(createWavingBoyElement());
      padEl.classList.add('has-boy');
      dockedPadEl = padEl;
      dockedSectionKey = sectionKey || padEl.closest('[data-section-key]')?.dataset.sectionKey || '';
    };

    const drawSprite = (sprite, screenX, screenY, pxSize, rotationRad, scaleX, scaleY, alpha) => {
      const rows = sprite.length;
      const cols = sprite[0].length;
      const w = cols * pxSize;
      const h = rows * pxSize;

      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(screenX, screenY);
      ctx.rotate(rotationRad);
      ctx.scale(scaleX, scaleY);
      ctx.imageSmoothingEnabled = false;

      ctx.shadowColor = 'rgba(4, 8, 18, 0.55)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;

      const ox = -w * 0.5;
      const oy = -h * 0.5;
      for (let r = 0; r < rows; r++) {
        const line = sprite[r];
        for (let c = 0; c < cols; c++) {
          const fill = PALETTE[line[c]];
          if (!fill) continue;
          ctx.fillStyle = fill;
          ctx.fillRect(Math.round(ox + c * pxSize), Math.round(oy + r * pxSize), Math.ceil(pxSize), Math.ceil(pxSize));
        }
      }
      ctx.restore();
    };

    const spawnSnowBurst = (worldX, worldY, count, speedMul, tint) => {
      const colors = tint
        ? ['#ffffff', '#e0f2fe', '#dbeafe', tint]
        : ['#ffffff', '#f0f9ff', '#dbeafe', '#bfdbfe'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.12 + Math.random() * 0.76);
        const speed = (140 + Math.random() * 340) * speedMul;
        particles.push({
          wx: worldX + (Math.random() - 0.5) * 28,
          wy: worldY + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 60,
          vy: Math.sin(angle) * speed - 40,
          size: Math.random() < 0.35 ? 6 : Math.random() < 0.7 ? 4 : 3,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.48,
          color: colors[i % colors.length],
          gravity: 680 + Math.random() * 240
        });
      }
    };

    const spawnTrailPuff = (worldX, worldY, accentColor) => {
      for (let i = 0; i < 2; i++) {
        particles.push({
          wx: worldX + (Math.random() - 0.5) * 18,
          wy: worldY + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 55,
          vy: -30 - Math.random() * 65,
          size: Math.random() < 0.5 ? 4 : 3,
          life: 0,
          maxLife: 0.36 + Math.random() * 0.25,
          color: i === 0 ? '#ffffff' : accentColor || '#bae6fd',
          gravity: 160
        });
      }
    };

    const clearCanvas = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    };

    const stop = restoreBoyToSwing => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      activeRun = null;
      followRun = null;
      particles = [];
      clearCanvas();
      if (restoreBoyToSwing) {
        clearDockedBoy();
        if (winterTree && winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(true);
      }
    };

    const stepParticles = (dt, liveScrollY) => {
      const aliveParticles = [];
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.vy += pt.gravity * dt;
        pt.wx += pt.vx * dt;
        pt.wy += pt.vy * dt;
        pt.vx *= Math.exp(-dt * 1.4);
        aliveParticles.push(pt);

        const ptAlpha = 1 - pt.life / pt.maxLife;
        const sx = pt.wx;
        const sy = pt.wy - liveScrollY;
        if (sy < -30 || sy > height + 30) continue;

        ctx.save();
        ctx.globalAlpha = ptAlpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(sx - pt.size * 0.5), Math.round(sy - pt.size * 0.5), pt.size, pt.size);
        ctx.restore();
      }
      particles = aliveParticles;
    };

    /**
     * Reactive manual-scroll follower:
     * Launches the boy off the swing (or out of his current section box) and tracks
     * wherever the visitor scrolls without fighting or hijacking their scroll wheel.
     */
    const followScrollTo = (targetEl, options) => {
      if (!targetEl) return;
      const opts = options || {};
      const accent = opts.accent || '#7dd3fc';
      const sectionKey = opts.sectionKey || targetEl.dataset.sectionKey || '';
      const onArrive = opts.onArrive;
      const targetPad = targetEl.querySelector('.section-landing-pad') || targetEl;

      lastUserScrollTime = performance.now();

      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        if (winterTree && winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(false);
        if (dockedPadEl !== targetPad) dockBoyInPad(targetPad, sectionKey);
        return;
      }

      // If a click-triggered guided dive is running, let it finish cleanly
      if (activeRun) return;

      // Already docked in this exact target section -> nothing to do
      if (!followRun && dockedPadEl === targetPad) return;

      // Already following scroll -> smoothly redirect mid-flight to the new section!
      if (followRun) {
        followRun.targetEl = targetEl;
        followRun.targetPad = targetPad;
        followRun.sectionKey = sectionKey;
        followRun.accent = accent;
        followRun.onArrive = onArrive;
        if (followRun.phase === 'pop') {
          followRun.phase = 'chase';
          followRun.arrived = false;
        }
        return;
      }

      // Start a brand-new reactive follow jump from the swing or previous section box
      const prevPad = dockedPadEl;
      const prevPadRect = prevPad ? prevPad.getBoundingClientRect() : null;
      clearDockedBoy();

      const startScrollY = window.scrollY;
      const boyRect = winterTree && winterTree.getBoyScreenRect ? winterTree.getBoyScreenRect() : null;
      const launchFromTree = !prevPadRect && boyRect && boyRect.width > 0;

      let wx = width * 0.36;
      let wy = startScrollY + Math.max(80, height * 0.35);
      let pxSize = 3;

      if (launchFromTree) {
        if (winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(false);
        if (winterTree.triggerSwingRecoil) winterTree.triggerSwingRecoil();

        if (boyRect.bottom > -40 && boyRect.top < height) {
          wx = boyRect.left + boyRect.width * 0.5;
          wy = startScrollY + boyRect.top + boyRect.height * 0.5;
          pxSize = clamp(boyRect.width / 16, 2.4, 3.5);
        } else {
          // User flicked the scrollbar rapidly past the hero — dive in from upper viewport
          wx = width * 0.34;
          wy = startScrollY + 40;
          pxSize = 3;
        }
      } else if (prevPadRect && prevPadRect.width > 0) {
        wx = prevPadRect.left + prevPadRect.width * 0.5;
        wy = startScrollY + prevPadRect.top + prevPadRect.height * 0.5;
        pxSize = clamp((prevPadRect.height * 0.88) / 22, 2.2, 3.2);
      }

      const heroEl = document.getElementById('hero-scene');
      const heroHeight = heroEl ? heroEl.offsetHeight : height;
      const impactX = launchFromTree
        ? clamp(wx + 88, 70, width - 90)
        : clamp(wx - 36, 70, width - 90);
      const impactY = launchFromTree ? Math.max(wy + 60, heroHeight - 44) : wy + 42;

      followRun = {
        startTime: performance.now(),
        lastTime: performance.now(),
        phase: launchFromTree ? 'leap' : 'chase',
        leapMs: 390,
        launchFromTree,
        startX: wx,
        startY: wy,
        impactX,
        impactY,
        wx,
        wy,
        pxSize,
        targetEl,
        targetPad,
        sectionKey,
        accent,
        onArrive,
        splashed: false,
        arrived: false,
        docked: false,
        popStart: 0,
        popSettleMs: 300,
        trailTimer: 0
      };

      if (!launchFromTree) {
        spawnSnowBurst(wx, wy + 18, 14, 0.65, accent);
      }

      const frameFollow = now => {
        raf = 0;
        const run = followRun;
        if (!run) return;

        const dt = Math.min(0.05, Math.max(0.001, (now - run.lastTime) / 1000));
        run.lastTime = now;
        const liveScrollY = window.scrollY;

        clearCanvas();

        // Compute live world coordinates of the current target section's landing pad
        const padRect = run.targetPad.getBoundingClientRect();
        const goalX = clamp(padRect.left + padRect.width * 0.5, 64, width - 64);
        const goalY = liveScrollY + padRect.top + padRect.height * 0.5 - 2;
        const goalPx = clamp((padRect.height * 0.88) / 22, 2.2, 3.2);

        let pose = POSE_DIVE;
        let rotation = 0;
        let scaleX = 1;
        let scaleY = 1;
        let showBoy = true;

        if (run.phase === 'leap') {
          const p = clamp((now - run.startTime) / run.leapMs, 0, 1);
          run.wx = lerp(run.startX, run.impactX, easeOutQuad(p));
          run.wy = lerp(run.startY, run.impactY, p) - Math.sin(p * Math.PI) * 105;
          rotation = lerp(-0.18, 0.82, p);
          pose = p < 0.64 ? POSE_LEAP : POSE_DIVE;

          if (p >= 1) {
            run.phase = 'chase';
            if (!run.splashed) {
              run.splashed = true;
              spawnSnowBurst(run.wx, run.wy, 34, 0.95, run.accent);
            }
          }
        } else if (run.phase === 'chase') {
          // Smoothly chase the target section landing pad in world space
          const chaseEase = 1 - Math.exp(-dt * 6.8);
          const dx = goalX - run.wx;
          const dy = goalY - run.wy;
          run.wx += dx * chaseEase;
          run.wy += dy * chaseEase;
          run.pxSize += (goalPx - run.pxSize) * chaseEase;

          // Keep the boy gently visible inside the viewport while chasing fast scrolls
          const minVisY = liveScrollY + height * 0.14;
          const maxVisY = liveScrollY + height * 0.84;
          if (Math.abs(dy) > height * 0.55) {
            run.wy = clamp(run.wy, minVisY, maxVisY);
          }

          pose = dy < -40 ? POSE_LEAP : POSE_DIVE;
          rotation = clamp(dx * 0.0022, -0.35, 0.35);

          run.trailTimer += dt;
          if (run.trailTimer > 0.032 && Math.hypot(dx, dy) > 22) {
            run.trailTimer = 0;
            spawnTrailPuff(run.wx, run.wy - 12, run.accent);
          }

          // Once close to the landing pad AND user scroll has settled briefly, pop out & wave!
          const dist = Math.hypot(goalX - run.wx, goalY - run.wy);
          const settled = now - lastUserScrollTime > 210;
          if (dist < 14 && settled) {
            run.phase = 'pop';
            run.popStart = now;
            run.wx = goalX;
            run.wy = goalY;
            run.pxSize = goalPx;
            if (!run.arrived) {
              run.arrived = true;
              spawnSnowBurst(goalX, goalY + 24, 22, 0.68, run.accent);
              if (typeof run.onArrive === 'function') run.onArrive();
            }
          }
        } else if (run.phase === 'pop') {
          const popElapsed = now - run.popStart;
          if (popElapsed < run.popSettleMs) {
            const popP = clamp(popElapsed / run.popSettleMs, 0, 1);
            const bounce = easeOutBack(popP);
            run.wx = goalX;
            run.wy = goalY - Math.sin(popP * Math.PI) * 14;
            pose = POSE_WAVE_A;
            scaleX = 1 + (1 - bounce) * 0.14;
            scaleY = bounce;
          } else {
            if (!run.docked) {
              run.docked = true;
              dockBoyInPad(run.targetPad, run.sectionKey);
            }
            showBoy = false;
          }
        }

        stepParticles(dt, liveScrollY);

        if (showBoy) {
          drawSprite(pose, run.wx, run.wy - liveScrollY, run.pxSize, rotation, scaleX, scaleY, 1);
        }

        if (!run.docked || particles.length > 0) {
          raf = requestAnimationFrame(frameFollow);
        } else {
          followRun = null;
          clearCanvas();
        }
      };

      raf = requestAnimationFrame(frameFollow);
    };

    const diveToSection = (targetEl, options) => {
      if (!targetEl) return;
      const opts = options || {};
      const accent = opts.accent || '#7dd3fc';
      const onArrive = opts.onArrive;

      const landingPad = targetEl.querySelector('.section-landing-pad');
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetRect = targetEl.getBoundingClientRect();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
      const targetTopDoc = clamp(window.scrollY + targetRect.top - 84, 0, maxScroll);

      if (reduced) {
        if (winterTree && winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(false);
        window.scrollTo({ top: targetTopDoc, behavior: 'auto' });
        dockBoyInPad(landingPad, targetEl.dataset.sectionKey);
        if (typeof onArrive === 'function') onArrive();
        return;
      }

      // Check if the boy is currently standing in another section box before clearing it
      const prevPad = dockedPadEl;
      const prevPadRect = prevPad ? prevPad.getBoundingClientRect() : null;
      stop(false);
      clearDockedBoy();

      const startScrollY = window.scrollY;
      const boyRect = winterTree && winterTree.getBoyScreenRect ? winterTree.getBoyScreenRect() : null;

      const launchFromTree = boyRect && boyRect.width > 0 && startScrollY < window.innerHeight * 0.6;
      let startWorldX = width * 0.36;
      let startWorldY = startScrollY + height * 0.65;
      let pxSize = 3;

      if (launchFromTree) {
        startWorldX = boyRect.left + boyRect.width * 0.5;
        startWorldY = startScrollY + boyRect.top + boyRect.height * 0.5;
        pxSize = clamp(boyRect.width / 16, 2.4, 3.6);
        if (winterTree.setBoyOnSwing) winterTree.setBoyOnSwing(false);
        if (winterTree.triggerSwingRecoil) winterTree.triggerSwingRecoil();
      } else if (prevPadRect && prevPadRect.width > 0) {
        // Hop directly out of the section box where he was waving!
        startWorldX = prevPadRect.left + prevPadRect.width * 0.5;
        startWorldY = startScrollY + prevPadRect.top + prevPadRect.height * 0.5;
        pxSize = clamp((prevPadRect.height * 0.88) / 22, 2.2, 3.2);
      } else {
        startWorldX = width * 0.22;
        startWorldY = startScrollY + height * 0.24;
      }

      const heroEl = document.getElementById('hero-scene');
      const heroHeight = heroEl ? heroEl.offsetHeight : height;
      const impactWorldX = launchFromTree
        ? clamp(startWorldX + 95, 70, width - 90)
        : clamp(startWorldX - 40, 70, width - 90);
      const impactWorldY = launchFromTree ? heroHeight - 44 : startWorldY + 46;

      const landAnchor = landingPad || targetEl;
      const landRect = landAnchor.getBoundingClientRect();
      const landWorldX = clamp(landRect.left + landRect.width * 0.5, 64, width - 64);
      const landWorldY = startScrollY + landRect.top + landRect.height * 0.5 - 2;
      const landPxSize = clamp((landRect.height * 0.88) / 22, 2.2, 3.2);

      const travelDist = Math.abs(targetTopDoc - startScrollY);
      const leapMs = launchFromTree ? 460 : 240;
      const diveMs = clamp(650 + travelDist * 0.3, 680, 1250);
      const popSettleMs = 340;

      activeRun = {
        startTime: performance.now(),
        lastTime: performance.now(),
        launchFromTree,
        startScrollY,
        targetScrollY: targetTopDoc,
        startWorldX,
        startWorldY,
        impactWorldX,
        impactWorldY,
        landWorldX,
        landWorldY,
        pxSize,
        landPxSize,
        accent,
        leapMs,
        diveMs,
        popSettleMs,
        landingPad,
        splashed: false,
        arrived: false,
        docked: false,
        trailTimer: 0,
        onArrive
      };

      const frame = now => {
        raf = 0;
        const run = activeRun;
        if (!run) return;

        const dt = Math.min(0.05, Math.max(0.001, (now - run.lastTime) / 1000));
        run.lastTime = now;
        const elapsed = now - run.startTime;

        clearCanvas();

        let boyWorldX = run.startWorldX;
        let boyWorldY = run.startWorldY;
        let pose = POSE_LEAP;
        let rotation = 0;
        let scaleX = 1;
        let scaleY = 1;
        let drawPx = run.pxSize;
        let showCanvasBoy = true;

        const totalTravelEnd = run.leapMs + run.diveMs;

        if (elapsed < run.leapMs) {
          // PHASE 1: Leap off the swing (or previous box) in a parabolic arc
          const p = elapsed / run.leapMs;
          const arcHeight = run.launchFromTree ? 112 : 64;
          boyWorldX = lerp(run.startWorldX, run.impactWorldX, easeOutQuad(p));
          const linearY = lerp(run.startWorldY, run.impactWorldY, p);
          boyWorldY = linearY - Math.sin(p * Math.PI) * arcHeight;
          rotation = lerp(-0.18, 0.85, p);
          pose = p < 0.65 ? POSE_LEAP : POSE_DIVE;

          if (run.launchFromTree && p > 0.72) {
            const pre = (p - 0.72) / 0.28;
            window.scrollTo(
              0,
              lerp(run.startScrollY, run.startScrollY + Math.min(48, (run.targetScrollY - run.startScrollY) * 0.08), pre * pre)
            );
          }
        } else if (elapsed < totalTravelEnd) {
          // PHASE 2: Snow splash + smooth camera-follow dive to the target section
          if (!run.splashed) {
            run.splashed = true;
            spawnSnowBurst(run.impactWorldX, run.impactWorldY, run.launchFromTree ? 38 : 18, 1.0, run.accent);
          }

          const p = (elapsed - run.leapMs) / run.diveMs;
          const easedScroll = easeInOutCubic(p);
          const scrollStart = run.launchFromTree
            ? run.startScrollY + Math.min(48, (run.targetScrollY - run.startScrollY) * 0.08)
            : run.startScrollY;
          const currentScroll = lerp(scrollStart, run.targetScrollY, easedScroll);
          window.scrollTo(0, currentScroll);

          const diveEased = easeInOutCubic(p);
          const weave = Math.sin(p * Math.PI * 1.5) * 34;
          boyWorldX = lerp(run.impactWorldX, run.landWorldX, diveEased) + weave * Math.sin(p * Math.PI);
          boyWorldY = lerp(run.impactWorldY + 14, run.landWorldY - 12, diveEased);
          drawPx = lerp(run.pxSize, run.landPxSize, diveEased);

          const minVisY = currentScroll + height * 0.22;
          const maxVisY = currentScroll + height * 0.76;
          if (p > 0.12 && p < 0.88) {
            boyWorldY = clamp(boyWorldY, minVisY, maxVisY);
          }

          pose = POSE_DIVE;
          rotation = Math.sin(p * Math.PI * 2) * 0.18 + (p > 0.82 ? lerp(0, -0.15, (p - 0.82) / 0.18) : 0);

          run.trailTimer += dt;
          if (run.trailTimer > 0.028) {
            run.trailTimer = 0;
            spawnTrailPuff(boyWorldX, boyWorldY - 16, run.accent);
          }
        } else {
          // PHASE 3: Pop out into the landing pad, then seamlessly hand off to the docked waving boy!
          if (!run.arrived) {
            run.arrived = true;
            window.scrollTo(0, run.targetScrollY);
            spawnSnowBurst(run.landWorldX, run.landWorldY + 24, 24, 0.72, run.accent);
            if (typeof run.onArrive === 'function') run.onArrive();
          }

          const landElapsed = elapsed - totalTravelEnd;
          if (landElapsed < run.popSettleMs) {
            const popP = clamp(landElapsed / run.popSettleMs, 0, 1);
            const bounce = easeOutBack(popP);
            boyWorldX = run.landWorldX;
            boyWorldY = run.landWorldY - Math.sin(popP * Math.PI) * 16;
            pose = POSE_WAVE_A;
            drawPx = run.landPxSize;
            scaleX = 1 + (1 - bounce) * 0.14;
            scaleY = bounce;
          } else {
            // Handoff complete: mount persistent waving boy directly inside the section's landing pad!
            if (!run.docked) {
              run.docked = true;
              dockBoyInPad(run.landingPad, targetEl.dataset.sectionKey);
            }
            showCanvasBoy = false;
          }
        }

        const liveScrollY = window.scrollY;
        stepParticles(dt, liveScrollY);

        if (showCanvasBoy) {
          drawSprite(pose, boyWorldX, boyWorldY - liveScrollY, drawPx, rotation, scaleX, scaleY, 1);
        }

        if (!run.docked || particles.length > 0) {
          raf = requestAnimationFrame(frame);
        } else {
          activeRun = null;
          clearCanvas();
        }
      };

      raf = requestAnimationFrame(frame);
    };

    /**
     * Trigger a standalone crisp pixel-snow splash burst at screen coordinates
     * (used when the detached lanyard ID card impacts the snowbank!).
     */
    const splashAtScreen = (screenX, screenY, count, tint) => {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      spawnSnowBurst(screenX, screenY + window.scrollY, count || 30, 0.9, tint);
      if (raf) return;
      let prevTime = performance.now();
      const stepSplashOnly = now => {
        raf = 0;
        if (activeRun || followRun) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        clearCanvas();
        stepParticles(dt, window.scrollY);
        if (particles.length > 0) raf = requestAnimationFrame(stepSplashOnly);
        else clearCanvas();
      };
      raf = requestAnimationFrame(stepSplashOnly);
    };

    return {
      diveToSection,
      followScrollTo,
      splashAtScreen,
      stop,
      clearDockedBoy,
      getDockedSectionKey() {
        return dockedSectionKey;
      },
      isGuidedDive() {
        return Boolean(activeRun);
      },
      isActive() {
        return Boolean(activeRun || followRun);
      }
    };
  }

  global.createBoyDiver = createBoyDiver;
})(window);
