/**
 * Boy Jump-Off-Swing & Snow-Dive Camera-Follow Animator
 * Orchestrates:
 *   1. Seamless handoff from the SVG boy on the tree swing to a crisp pixel-art canvas sprite
 *   2. Parabolic jump arc off the swing + empty-swing recoil
 *   3. Snowbank impact with crisp pixel snow splash particles
 *   4. Smooth camera-follow scroll down through the snow to the target portfolio section
 *   5. Arrival snow-poof & happy standing landing next to the target section header
 */
(function (global) {
  'use strict';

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

  // Pose 1: Joyful mid-air leap off the swing (arms wide, Santa hat streaming back)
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

  // Pose 2: Head-first snow dive (streamlined downward, scarf & Santa hat fluttering up!)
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

  // Pose 3: Happy upright landing pose next to the section header (waving!)
  const POSE_LAND = [
    '.......rRRR.........',
    '.....rrRRRRR........',
    '....rRRRRRRr........',
    '..PprrRRRRRRr.......',
    '.PPp.dRRRRRRr.......',
    '..pp.WWWWWWWW.......',
    '.....wWWWWWWw.......',
    '.....HHhSSSS........',
    '.....HHHSSES........',
    '.....HHhSSSS........',
    '......HhSSs....M....',
    '....cCCCCCCC..jM....',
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

  function createBoyDiver(canvas, winterTree) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let raf = 0;
    let activeRun = null;
    let particles = [];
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

      // Subtle crisp dark drop shadow so the boy pops against both dark sky and bright snow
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

    // Spawn crisp pixel snow splash particles in DOCUMENT (world) coordinates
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
      particles = [];
      clearCanvas();
      if (restoreBoyToSwing && winterTree && winterTree.setBoyOnSwing) {
        winterTree.setBoyOnSwing(true);
      }
    };

    const diveToSection = (targetEl, options) => {
      if (!targetEl) return;
      const opts = options || {};
      const accent = opts.accent || '#7dd3fc';
      const onArrive = opts.onArrive;

      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetRect = targetEl.getBoundingClientRect();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
      const targetTopDoc = clamp(window.scrollY + targetRect.top - 84, 0, maxScroll);

      if (reduced) {
        window.scrollTo({ top: targetTopDoc, behavior: 'auto' });
        if (typeof onArrive === 'function') onArrive();
        return;
      }

      // Cancel any running dive cleanly
      stop(false);

      const startScrollY = window.scrollY;
      const boyRect = winterTree && winterTree.getBoyScreenRect ? winterTree.getBoyScreenRect() : null;

      // Determine launch origin in document coordinates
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
      } else {
        // Already scrolled down: hop playfully from near current viewport center-left
        startWorldX = width * 0.22;
        startWorldY = startScrollY + height * 0.24;
      }

      // Snowbank impact coordinates (at the bottom of the hero scene)
      const heroEl = document.getElementById('hero-scene');
      const heroHeight = heroEl ? heroEl.offsetHeight : height;
      const impactWorldX = clamp(startWorldX + (launchFromTree ? 95 : 40), 70, width - 90);
      const impactWorldY = heroHeight - 44;

      // Landing spot right beside the target section's header badge
      const landingAnchor = targetEl.querySelector('.section-landing-pad') || targetEl;
      const landRect = landingAnchor.getBoundingClientRect();
      const landWorldX = clamp(landRect.left + landRect.width * 0.5, 64, width - 64);
      const landWorldY = startScrollY + landRect.top + landRect.height * 0.5;

      const travelDist = Math.abs(targetTopDoc - startScrollY);
      const leapMs = launchFromTree ? 460 : 220;
      const diveMs = clamp(680 + travelDist * 0.32, 720, 1280);
      const landHoldMs = 2100;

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
        accent,
        leapMs,
        diveMs,
        landHoldMs,
        splashed: false,
        arrived: false,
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
        let alpha = 1;

        const totalTravelEnd = run.leapMs + run.diveMs;

        if (elapsed < run.leapMs) {
          // PHASE 1: Leap off the swing in a graceful parabolic arc into the snowbank
          const p = elapsed / run.leapMs;
          const arcHeight = run.launchFromTree ? 112 : 68;
          boyWorldX = lerp(run.startWorldX, run.impactWorldX, easeOutQuad(p));
          const linearY = lerp(run.startWorldY, run.impactWorldY, p);
          boyWorldY = linearY - Math.sin(p * Math.PI) * arcHeight;
          rotation = lerp(-0.18, 0.85, p);
          pose = p < 0.65 ? POSE_LEAP : POSE_DIVE;

          // Subtle anticipation scroll start right as he plunges into the snow
          if (p > 0.72) {
            const pre = (p - 0.72) / 0.28;
            window.scrollTo(0, lerp(run.startScrollY, run.startScrollY + Math.min(48, (run.targetScrollY - run.startScrollY) * 0.08), pre * pre));
          }
        } else if (elapsed < totalTravelEnd) {
          // PHASE 2: Impact splash + camera-follow dive down through the snow to target section
          if (!run.splashed) {
            run.splashed = true;
            spawnSnowBurst(run.impactWorldX, run.impactWorldY, 38, 1.0, run.accent);
          }

          const p = (elapsed - run.leapMs) / run.diveMs;
          const easedScroll = easeInOutCubic(p);
          const scrollStart = run.startScrollY + Math.min(48, (run.targetScrollY - run.startScrollY) * 0.08);
          const currentScroll = lerp(scrollStart, run.targetScrollY, easedScroll);
          window.scrollTo(0, currentScroll);

          // Follow the boy cleanly down in world-space so he stays visibly tracked in the viewport!
          const diveEased = easeInOutCubic(p);
          const weave = Math.sin(p * Math.PI * 1.5) * 38;
          boyWorldX = lerp(run.impactWorldX, run.landWorldX, diveEased) + weave * Math.sin(p * Math.PI);
          boyWorldY = lerp(run.impactWorldY + 18, run.landWorldY - 12, diveEased);

          // Keep the boy smoothly inside the visible vertical band during very long dives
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
          // PHASE 3: Pop out of the snow with a burst & stand cheerfully beside the target section
          if (!run.arrived) {
            run.arrived = true;
            window.scrollTo(0, run.targetScrollY);
            spawnSnowBurst(run.landWorldX, run.landWorldY + 24, 24, 0.72, run.accent);
            if (typeof run.onArrive === 'function') run.onArrive();
          }

          const landElapsed = elapsed - totalTravelEnd;
          const popP = clamp(landElapsed / 340, 0, 1);
          const bounce = easeOutBack(popP);

          boyWorldX = run.landWorldX;
          boyWorldY = run.landWorldY - Math.sin(clamp(landElapsed / 280, 0, 1) * Math.PI) * 18;
          pose = POSE_LAND;
          rotation = 0;
          scaleX = 1 + (1 - bounce) * 0.15;
          scaleY = bounce;

          // Gentle fade-out at the end of the landing celebration so reading stays spotless
          const fadeStart = run.landHoldMs - 450;
          if (landElapsed > fadeStart) {
            alpha = 1 - clamp((landElapsed - fadeStart) / 450, 0, 1);
          }
        }

        // Update & draw all snow splash / frost trail particles in viewport coordinates
        const liveScrollY = window.scrollY;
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

        // Draw boy sprite in viewport coordinates
        const boyScreenX = boyWorldX;
        const boyScreenY = boyWorldY - liveScrollY;
        if (alpha > 0.01) {
          drawSprite(pose, boyScreenX, boyScreenY, run.pxSize, rotation, scaleX, scaleY, alpha);
        }

        if (elapsed < totalTravelEnd + run.landHoldMs || particles.length > 0) {
          raf = requestAnimationFrame(frame);
        } else {
          activeRun = null;
          clearCanvas();
        }
      };

      raf = requestAnimationFrame(frame);
    };

    return {
      diveToSection,
      stop,
      isActive() {
        return Boolean(activeRun);
      }
    };
  }

  global.createBoyDiver = createBoyDiver;
})(window);
