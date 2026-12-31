/**
 * Grand Silhouetted Winter Tree SVG Generator
 * Renders a sculptural, multi-layered winter tree using tapered cubic Bezier
 * branch geometry, organic secondary/tertiary twigs, moonlit bark shading,
 * and delicate snow resting along the upper branch ledges.
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const VIEW_W = 760;
  const VIEW_H = 720;

  // Deterministic PRNG for organic twigs and bark texture
  const makeRng = seed => {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Evaluate cubic Bezier point & tangent at parameter t in [0, 1]
  const evalCubic = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    const uu = u * u;
    const tt = t * t;
    const x = uu * u * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + tt * t * p3[0];
    const y = uu * u * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + tt * t * p3[1];
    const dx =
      3 * uu * (p1[0] - p0[0]) +
      6 * u * t * (p2[0] - p1[0]) +
      3 * tt * (p3[0] - p2[0]);
    const dy =
      3 * uu * (p1[1] - p0[1]) +
      6 * u * t * (p2[1] - p1[1]) +
      3 * tt * (p3[1] - p2[1]);
    const len = Math.hypot(dx, dy) || 1;
    return { x, y, tx: dx / len, ty: dy / len };
  };

  // Build a smoothly tapered filled SVG path along a cubic Bezier curve
  const buildTaperedBranchPath = (pts, wStart, wEnd, steps, wobbleSeed) => {
    const [p0, p1, p2, p3] = pts;
    const leftSide = [];
    const rightSide = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sample = evalCubic(p0, p1, p2, p3, t);
      const nx = -sample.ty;
      const ny = sample.tx;
      const taper = Math.pow(1 - t, 0.85);
      const baseW = wEnd + (wStart - wEnd) * taper;
      const barkWave = Math.sin(t * 14 + wobbleSeed) * baseW * 0.045 * (1 - t);
      const half = Math.max(0.45, (baseW + barkWave) * 0.5);

      leftSide.push([sample.x + nx * half, sample.y + ny * half]);
      rightSide.push([sample.x - nx * half, sample.y - ny * half]);
    }

    let d = `M ${leftSide[0][0].toFixed(1)} ${leftSide[0][1].toFixed(1)}`;
    for (let i = 1; i < leftSide.length; i++) {
      d += ` L ${leftSide[i][0].toFixed(1)} ${leftSide[i][1].toFixed(1)}`;
    }
    for (let i = rightSide.length - 1; i >= 0; i--) {
      d += ` L ${rightSide[i][0].toFixed(1)} ${rightSide[i][1].toFixed(1)}`;
    }
    return `${d} Z`;
  };

  // Build a delicate snow ledge resting on the upper-facing edge of a branch
  const buildSnowCrestPath = (pts, wStart, wEnd, steps, snowThickness) => {
    const [p0, p1, p2, p3] = pts;
    const topEdge = [];
    const bottomEdge = [];

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sample = evalCubic(p0, p1, p2, p3, t);
      // Choose whichever normal points more upward (smaller y)
      let nx = -sample.ty;
      let ny = sample.tx;
      if (ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      // Snow settles best on flatter horizontal-ish surfaces (ny close to -1)
      const skyExposure = Math.max(0, -ny - 0.25) / 0.75;
      const endFade = Math.sin(t * Math.PI);
      const thickness = snowThickness * skyExposure * Math.pow(endFade, 0.55);
      if (thickness < 0.35) continue;

      const taper = Math.pow(1 - t, 0.85);
      const half = (wEnd + (wStart - wEnd) * taper) * 0.46;
      const cx = sample.x + nx * half;
      const cy = sample.y + ny * half;

      topEdge.push([cx + nx * (thickness * 0.85), cy + ny * (thickness * 0.85)]);
      bottomEdge.push([cx - nx * (thickness * 0.28), cy - ny * (thickness * 0.28)]);
    }

    if (topEdge.length < 3) return '';
    let d = `M ${topEdge[0][0].toFixed(1)} ${topEdge[0][1].toFixed(1)}`;
    for (let i = 1; i < topEdge.length; i++) {
      d += ` L ${topEdge[i][0].toFixed(1)} ${topEdge[i][1].toFixed(1)}`;
    }
    for (let i = bottomEdge.length - 1; i >= 0; i--) {
      d += ` L ${bottomEdge[i][0].toFixed(1)} ${bottomEdge[i][1].toFixed(1)}`;
    }
    return `${d} Z`;
  };

  const el = (tag, attrs) => {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    }
    return node;
  };

  function createWinterTree(mount) {
    if (!mount) return null;

    const rng = makeRng(20261230);
    const svg = el('svg', {
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
      class: 'winter-tree-svg',
      role: 'img',
      'aria-label': 'Grand silhouetted winter tree whose sweeping branches showcase portfolio sections'
    });

    // Gradients & subtle luminous filters
    const defs = el('defs');
    defs.innerHTML = `
      <linearGradient id="wt-trunk-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#19253b" />
        <stop offset="32%" stop-color="#111a2c" />
        <stop offset="76%" stop-color="#0a101d" />
        <stop offset="100%" stop-color="#1d2b45" />
      </linearGradient>
      <linearGradient id="wt-limb-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#1c2a44" />
        <stop offset="48%" stop-color="#101829" />
        <stop offset="100%" stop-color="#090e1a" />
      </linearGradient>
      <linearGradient id="wt-back-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#152036" stop-opacity="0.65" />
        <stop offset="100%" stop-color="#0b1220" stop-opacity="0.45" />
      </linearGradient>
      <linearGradient id="wt-snow-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.92" />
        <stop offset="100%" stop-color="#cde2ff" stop-opacity="0.58" />
      </linearGradient>
      <radialGradient id="wt-light-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde68a" stop-opacity="0.72" />
        <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>
      <filter id="wt-glow-education" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="6.5" flood-color="#7dd3fc" flood-opacity="0.78" />
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#e0f2fe" flood-opacity="0.65" />
      </filter>
      <filter id="wt-glow-qualifications" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="6.5" flood-color="#fcd34d" flood-opacity="0.76" />
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#fef3c7" flood-opacity="0.65" />
      </filter>
      <filter id="wt-glow-projects" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="6.5" flood-color="#6ee7b7" flood-opacity="0.78" />
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#d1fae5" flood-opacity="0.65" />
      </filter>
      <filter id="wt-glow-certificates" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="0" stdDeviation="6.5" flood-color="#fda4af" flood-opacity="0.78" />
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#ffe4e6" flood-opacity="0.65" />
      </filter>
    `;
    svg.appendChild(defs);

    const backLayer = el('g', { class: 'wt-layer wt-layer--back' });
    const trunkLayer = el('g', { class: 'wt-layer wt-layer--trunk' });
    const branchGroups = {
      education: el('g', { class: 'wt-branch-group', 'data-branch': 'education' }),
      qualifications: el('g', { class: 'wt-branch-group', 'data-branch': 'qualifications' }),
      projects: el('g', { class: 'wt-branch-group', 'data-branch': 'projects' }),
      certificates: el('g', { class: 'wt-branch-group', 'data-branch': 'certificates' })
    };
    const canopyLayer = el('g', { class: 'wt-layer wt-layer--canopy' });
    const detailLayer = el('g', { class: 'wt-layer wt-layer--detail' });
    const lightsLayer = el('g', { class: 'wt-layer wt-layer--lights' });
    const swingLayer = el('g', { class: 'wt-layer wt-layer--swing' });

    const addBranch = (parent, pts, wStart, wEnd, options) => {
      const opts = options || {};
      const steps = opts.steps || 18;
      const seed = opts.seed ?? rng() * 100;
      const pathD = buildTaperedBranchPath(pts, wStart, wEnd, steps, seed);
      parent.appendChild(
        el('path', {
          d: pathD,
          fill: opts.fill || 'url(#wt-limb-grad)',
          class: opts.className || 'wt-limb'
        })
      );

      if (opts.snow && opts.snow > 0) {
        const snowD = buildSnowCrestPath(pts, wStart, wEnd, steps, opts.snow);
        if (snowD) {
          parent.appendChild(
            el('path', {
              d: snowD,
              fill: 'url(#wt-snow-grad)',
              class: 'wt-snow-crest'
            })
          );
        }
      }
    };

    // Helper: sprout delicate organic secondary & tertiary winter twigs off any parent Bezier
    const sproutTwigs = (parent, pts, wStart, wEnd, count, config) => {
      const cfg = Object.assign(
        {
          minT: 0.25,
          maxT: 0.92,
          lengthMin: 42,
          lengthMax: 105,
          spread: 0.65,
          upBias: -0.35,
          depth: 2,
          fill: 'url(#wt-limb-grad)',
          snow: 1.8
        },
        config || {}
      );

      for (let i = 0; i < count; i++) {
        const frac = count === 1 ? 0.5 : i / (count - 1);
        const t = cfg.minT + frac * (cfg.maxT - cfg.minT) + (rng() - 0.5) * 0.06;
        const clampedT = Math.max(0.15, Math.min(0.95, t));
        const origin = evalCubic(pts[0], pts[1], pts[2], pts[3], clampedT);

        const baseAngle = Math.atan2(origin.ty, origin.tx);
        const side = i % 2 === 0 ? -1 : 1;
        const angle = baseAngle + side * (0.34 + rng() * cfg.spread) + cfg.upBias * (0.4 + rng() * 0.5);
        const len = (cfg.lengthMin + rng() * (cfg.lengthMax - cfg.lengthMin)) * (1.08 - clampedT * 0.42);

        const bendAngle = angle + (rng() - 0.5) * 0.55 - 0.12;
        const p0 = [origin.x, origin.y];
        const p1 = [origin.x + Math.cos(angle) * len * 0.4, origin.y + Math.sin(angle) * len * 0.4];
        const p2 = [
          origin.x + Math.cos(bendAngle) * len * 0.78,
          origin.y + Math.sin(bendAngle) * len * 0.78 - len * 0.08
        ];
        const p3 = [
          origin.x + Math.cos(bendAngle) * len,
          origin.y + Math.sin(bendAngle) * len - len * 0.12
        ];

        const parentW = wEnd + (wStart - wEnd) * Math.pow(1 - clampedT, 0.85);
        const twigStart = Math.max(1.6, Math.min(parentW * 0.56, 7.5));
        const twigEnd = Math.max(0.55, twigStart * 0.16);
        const twigPts = [p0, p1, p2, p3];

        addBranch(parent, twigPts, twigStart, twigEnd, {
          steps: 10,
          fill: cfg.fill,
          snow: cfg.snow > 0 && twigStart > 2.8 ? cfg.snow : 0
        });

        // Tertiary fine winter twigs
        if (cfg.depth > 1 && len > 46) {
          sproutTwigs(parent, twigPts, twigStart, twigEnd, 2, {
            minT: 0.42,
            maxT: 0.84,
            lengthMin: len * 0.36,
            lengthMax: len * 0.58,
            spread: 0.55,
            upBias: -0.25,
            depth: 1,
            fill: cfg.fill,
            snow: 0
          });
        }
      }
    };

    /* ------------------------------------------------------------------------
     * 1. Far-Side Depth Canopy Boughs (adds realistic 3D fullness behind trunk)
     * ---------------------------------------------------------------------- */
    const backLimbs = [
      [[298, 415], [220, 345], [140, 260], [82, 162], 14, 2.2],
      [[312, 370], [365, 275], [440, 195], [532, 128], 13, 2.0],
      [[325, 445], [418, 418], [510, 410], [608, 392], 12, 1.8],
      [[280, 490], [202, 478], [122, 488], [46, 472], 11, 1.8],
      [[302, 340], [278, 232], [258, 152], [222, 74], 12, 1.8],
      [[314, 335], [344, 224], [372, 140], [412, 62], 11, 1.6]
    ];
    backLimbs.forEach(([p0, p1, p2, p3, ws, we]) => {
      const pts = [p0, p1, p2, p3];
      addBranch(backLayer, pts, ws, we, { steps: 14, fill: 'url(#wt-back-grad)', snow: 0 });
      sproutTwigs(backLayer, pts, ws, we, 3, {
        lengthMin: 34,
        lengthMax: 74,
        depth: 1,
        fill: 'url(#wt-back-grad)',
        snow: 0
      });
    });

    /* ------------------------------------------------------------------------
     * 2. Sculptural Rooted Trunk & Grounded Root Flare
     * ---------------------------------------------------------------------- */
    // Main trunk curve rising gracefully from snowbank (y=720) into crown (y=295)
    const trunkPts = [
      [304, 724],
      [292, 610],
      [318, 475],
      [306, 290]
    ];
    addBranch(trunkLayer, trunkPts, 66, 24, {
      steps: 24,
      fill: 'url(#wt-trunk-grad)',
      className: 'wt-trunk',
      seed: 4.2
    });

    // Flared organic roots gripping down into the snowdrift
    const rootLeft = [
      [294, 650],
      [268, 692],
      [226, 712],
      [172, 724]
    ];
    const rootMidLeft = [
      [298, 668],
      [278, 704],
      [252, 718],
      [224, 725]
    ];
    const rootRight = [
      [318, 646],
      [348, 688],
      [388, 712],
      [444, 724]
    ];
    const rootMidRight = [
      [312, 666],
      [332, 702],
      [356, 716],
      [384, 725]
    ];
    addBranch(trunkLayer, rootLeft, 28, 6, { fill: 'url(#wt-trunk-grad)', snow: 3.4 });
    addBranch(trunkLayer, rootMidLeft, 22, 5, { fill: 'url(#wt-trunk-grad)', snow: 2.2 });
    addBranch(trunkLayer, rootRight, 28, 6, { fill: 'url(#wt-trunk-grad)', snow: 3.4 });
    addBranch(trunkLayer, rootMidRight, 21, 5, { fill: 'url(#wt-trunk-grad)', snow: 2.0 });

    // Subtle moonlit bark fissures along the main trunk
    const barkLines = [
      'M 288 676 Q 282 590 296 502 Q 305 430 298 358',
      'M 314 680 Q 320 600 315 516 Q 312 450 316 384',
      'M 301 642 Q 297 568 306 492'
    ];
    barkLines.forEach(d => {
      detailLayer.appendChild(
        el('path', {
          d,
          fill: 'none',
          stroke: 'rgba(195, 220, 255, 0.1)',
          'stroke-width': '1.4',
          'stroke-linecap': 'round'
        })
      );
    });

    /* ------------------------------------------------------------------------
     * 3. Central Upper Canopy Crown (gives grand majestic height & silhouette)
     * ---------------------------------------------------------------------- */
    const crownBranches = [
      [[306, 305], [296, 216], [268, 138], [218, 62], 19, 2.2, 2.8],
      [[308, 302], [326, 204], [344, 124], [362, 44], 18, 2.0, 2.6],
      [[294, 240], [238, 180], [182, 132], [126, 84], 11, 1.4, 2.2]
    ];
    crownBranches.forEach(([p0, p1, p2, p3, ws, we, snow]) => {
      const pts = [p0, p1, p2, p3];
      addBranch(canopyLayer, pts, ws, we, { steps: 18, snow });
      sproutTwigs(canopyLayer, pts, ws, we, 4, {
        lengthMin: 40,
        lengthMax: 92,
        depth: 2,
        snow: 1.5
      });
    });

    /* ------------------------------------------------------------------------
     * 4. The Four Signature Showcase Boughs (linked to the 4 portfolio buttons)
     * ---------------------------------------------------------------------- */

    // Branch A: EDUCATION — sweeping high right canopy bough
    const eduPts = [
      [310, 318],
      [386, 232],
      [482, 182],
      [626, 146]
    ];
    addBranch(branchGroups.education, eduPts, 22, 3.0, { steps: 22, snow: 4.0 });
    sproutTwigs(branchGroups.education, eduPts, 22, 3.0, 5, {
      minT: 0.24,
      maxT: 0.9,
      lengthMin: 48,
      lengthMax: 108,
      upBias: -0.4,
      depth: 2,
      snow: 2.0
    });

    // Branch B: QUALIFICATIONS — sweeping upper-left bough
    const qualPts = [
      [298, 368],
      [212, 304],
      [130, 268],
      [30, 228]
    ];
    addBranch(branchGroups.qualifications, qualPts, 23, 3.2, { steps: 22, snow: 4.2 });
    sproutTwigs(branchGroups.qualifications, qualPts, 23, 3.2, 5, {
      minT: 0.24,
      maxT: 0.88,
      lengthMin: 46,
      lengthMax: 102,
      upBias: -0.38,
      depth: 2,
      snow: 2.0
    });

    // Branch C: PROJECTS — grand wide mid-right reaching bough
    const projPts = [
      [316, 422],
      [432, 378],
      [554, 356],
      [718, 326]
    ];
    addBranch(branchGroups.projects, projPts, 26, 3.4, { steps: 24, snow: 4.6 });
    sproutTwigs(branchGroups.projects, projPts, 26, 3.4, 6, {
      minT: 0.22,
      maxT: 0.9,
      lengthMin: 52,
      lengthMax: 116,
      upBias: -0.3,
      depth: 2,
      snow: 2.2
    });

    // Branch D: CERTIFICATES — grounded wide lower-left bough
    const certPts = [
      [294, 488],
      [208, 462],
      [120, 456],
      [24, 426]
    ];
    addBranch(branchGroups.certificates, certPts, 24, 3.0, { steps: 22, snow: 4.4 });
    sproutTwigs(branchGroups.certificates, certPts, 24, 3.0, 5, {
      minT: 0.24,
      maxT: 0.9,
      lengthMin: 44,
      lengthMax: 98,
      upBias: -0.34,
      depth: 2,
      snow: 2.0
    });

    /* ------------------------------------------------------------------------
     * 5. Warm Fairy Lights Draped Along the Sweeping Winter Branches
     * ---------------------------------------------------------------------- */
    const LIGHT_PALETTE = ['#fef3c7', '#fde68a', '#fbbf24', '#fed7aa', '#e0f2fe'];
    let lightIdx = 0;

    const addFairyLight = (x, y, size) => {
      const color = LIGHT_PALETTE[lightIdx % LIGHT_PALETTE.length];
      const phase = (lightIdx % 4) + 1;
      lightIdx++;

      const g = el('g', { class: `wt-fairy-bulb wt-fairy-bulb--p${phase}` });
      g.appendChild(
        el('circle', {
          cx: x.toFixed(1),
          cy: y.toFixed(1),
          r: (size * 3.4).toFixed(1),
          fill: 'url(#wt-light-halo)',
          class: 'wt-fairy-halo'
        })
      );
      g.appendChild(
        el('rect', {
          x: (x - size * 0.5).toFixed(1),
          y: (y - size * 0.5).toFixed(1),
          width: size.toFixed(1),
          height: size.toFixed(1),
          rx: '0.6',
          fill: color
        })
      );
      lightsLayer.appendChild(g);
    };

    // Drape gentle catenary light strings between key branch anchor points
    const addLightStrand = (a, b, sag, count) => {
      const midX = (a[0] + b[0]) * 0.5;
      const midY = (a[1] + b[1]) * 0.5 + sag;
      lightsLayer.appendChild(
        el('path', {
          d: `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`,
          fill: 'none',
          stroke: 'rgba(186, 206, 235, 0.22)',
          'stroke-width': '1',
          'stroke-linecap': 'round'
        })
      );
      for (let i = 1; i <= count; i++) {
        const t = i / (count + 1);
        const u = 1 - t;
        const x = u * u * a[0] + 2 * u * t * midX + t * t * b[0];
        const y = u * u * a[1] + 2 * u * t * midY + t * t * b[1];
        addFairyLight(x, y + 1.2, i % 3 === 0 ? 2.6 : 2.1);
      }
    };

    const ptOn = (pts, t) => {
      const s = evalCubic(pts[0], pts[1], pts[2], pts[3], t);
      return [s.x, s.y];
    };

    // Cozy draped garlands suspended beneath the sweeping limbs
    addLightStrand(ptOn(qualPts, 0.2), ptOn(qualPts, 0.78), 26, 6);
    addLightStrand(ptOn(eduPts, 0.16), ptOn(eduPts, 0.76), 24, 6);
    addLightStrand(ptOn(projPts, 0.12), ptOn(projPts, 0.68), 20, 7);
    addLightStrand(ptOn(certPts, 0.18), ptOn(certPts, 0.76), 24, 6);
    addLightStrand(ptOn(eduPts, 0.42), ptOn(projPts, 0.48), 28, 5);
    addLightStrand(ptOn(qualPts, 0.35), ptOn(certPts, 0.36), 22, 4);

    // Scattered micro-lights nestled directly along the upper crown & branches
    [
      [qualPts, [0.35, 0.52, 0.88]],
      [eduPts, [0.28, 0.52, 0.86]],
      [projPts, [0.22, 0.56, 0.84]],
      [certPts, [0.3, 0.66, 0.86]]
    ].forEach(([pts, ts]) => {
      ts.forEach(t => {
        const [x, y] = ptOn(pts, t);
        addFairyLight(x, y + 3, 2.2);
      });
    });

    /* ------------------------------------------------------------------------
     * 6. Swaying Rope Swing + Pixelated Boy in a Christmas Hat
     *    Suspended cleanly under the grand mid-right bough (projects branch)
     * ---------------------------------------------------------------------- */
    const leftKnot = evalCubic(projPts[0], projPts[1], projPts[2], projPts[3], 0.305);
    const rightKnot = evalCubic(projPts[0], projPts[1], projPts[2], projPts[3], 0.39);
    const pivotX = (leftKnot.x + rightKnot.x) * 0.5;
    const pivotY = (leftKnot.y + rightKnot.y) * 0.5;

    const swingRig = el('g', { class: 'wt-swing-rig' });
    swingRig.style.transformOrigin = `${pivotX.toFixed(1)}px ${pivotY.toFixed(1)}px`;

    const seatY = 574;
    const leftSeatX = leftKnot.x - 1;
    const rightSeatX = rightKnot.x - 2;
    const plankX = leftSeatX - 11;
    const plankW = rightSeatX - leftSeatX + 22;

    // Rope knot loops wrapped snugly around the branch wood
    const addRopeKnot = (kx, ky) => {
      swingRig.appendChild(
        el('rect', {
          x: (kx - 3.5).toFixed(1),
          y: (ky - 6).toFixed(1),
          width: '7',
          height: '12',
          rx: '2.5',
          fill: '#8b6848',
          stroke: '#3f2a18',
          'stroke-width': '1'
        })
      );
    };
    addRopeKnot(leftKnot.x, leftKnot.y);
    addRopeKnot(rightKnot.x, rightKnot.y);

    // Back (left) rope drawn behind the boy
    swingRig.appendChild(
      el('line', {
        x1: leftKnot.x.toFixed(1),
        y1: (leftKnot.y + 4).toFixed(1),
        x2: leftSeatX.toFixed(1),
        y2: (seatY + 3).toFixed(1),
        stroke: '#9b7b59',
        'stroke-width': '2.2',
        'stroke-linecap': 'round'
      })
    );

    // Wooden swing seat plank with subtle snow dusting on its ends
    swingRig.appendChild(
      el('rect', {
        x: plankX.toFixed(1),
        y: String(seatY),
        width: plankW.toFixed(1),
        height: '7',
        rx: '2',
        fill: '#6e4527',
        stroke: '#361f10',
        'stroke-width': '1'
      })
    );
    swingRig.appendChild(
      el('rect', {
        x: (plankX + 1.5).toFixed(1),
        y: String(seatY + 1),
        width: (plankW - 3).toFixed(1),
        height: '2',
        rx: '1',
        fill: '#8f5e39'
      })
    );
    // Tiny bit of settled snow on the outer left edge of the plank
    swingRig.appendChild(
      el('rect', {
        x: (plankX + 1).toFixed(1),
        y: String(seatY - 1.5),
        width: '9',
        height: '2.2',
        rx: '1',
        fill: '#e6f2ff'
      })
    );

    // Crisp pixelated boy sitting on the swing wearing a Santa/Christmas hat
    const BOY_PALETTE = {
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

    const BOY_SPRITE = [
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
      '......HhSSs.........',
      '....cCCCCCCC........',
      '...cC.kJJJj.........',
      '..cc..kJJJjj........',
      '......kJJJjjjj......',
      '.....MkJJJjjj.......',
      '......kjjjjj........',
      '......kjjjjj........',
      '......nNNNNNN.......',
      '......nNNNNNNN......',
      '...........nNN......',
      '..........nNNN......',
      '..........nNNn......',
      '..........wWWw......',
      '..........BBBbb.....',
      '..........bbbb......'
    ];

    const pxSize = 3;
    const boyX = leftSeatX - 13;
    const boyY = seatY - 19 * pxSize + 1;

    const boyGroup = el('g', {
      class: 'wt-pixel-boy',
      'shape-rendering': 'crispEdges'
    });

    BOY_SPRITE.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        const fill = BOY_PALETTE[ch];
        if (!fill) continue;
        boyGroup.appendChild(
          el('rect', {
            x: (boyX + rx * pxSize).toFixed(1),
            y: (boyY + ry * pxSize).toFixed(1),
            width: String(pxSize),
            height: String(pxSize),
            fill
          })
        );
      }
    });
    swingRig.appendChild(boyGroup);

    // Front (right) rope drawn cleanly in front of the boy's jacket
    swingRig.appendChild(
      el('line', {
        x1: rightKnot.x.toFixed(1),
        y1: (rightKnot.y + 4).toFixed(1),
        x2: rightSeatX.toFixed(1),
        y2: (seatY + 3).toFixed(1),
        stroke: '#b5926d',
        'stroke-width': '2.2',
        'stroke-linecap': 'round'
      })
    );

    // Front mitten pixel drawn OVER the front rope so he's holding it!
    const frontHand = el('g', { 'shape-rendering': 'crispEdges' });
    frontHand.appendChild(
      el('rect', {
        x: (rightSeatX - 2.5).toFixed(1),
        y: (boyY + 14 * pxSize).toFixed(1),
        width: String(pxSize * 1.4),
        height: String(pxSize * 1.4),
        fill: '#ef4444'
      })
    );
    frontHand.appendChild(
      el('rect', {
        x: (rightSeatX - 2.5).toFixed(1),
        y: (boyY + 15 * pxSize).toFixed(1),
        width: String(pxSize * 1.4),
        height: String(pxSize * 0.6),
        fill: '#991b1b'
      })
    );
    swingRig.appendChild(frontHand);

    swingLayer.appendChild(swingRig);

    // Assemble SVG layers back-to-front
    svg.appendChild(backLayer);
    svg.appendChild(trunkLayer);
    svg.appendChild(canopyLayer);
    svg.appendChild(swingLayer);
    svg.appendChild(branchGroups.certificates);
    svg.appendChild(branchGroups.projects);
    svg.appendChild(branchGroups.qualifications);
    svg.appendChild(branchGroups.education);
    svg.appendChild(detailLayer);
    svg.appendChild(lightsLayer);

    mount.innerHTML = '';
    mount.appendChild(svg);

    const setHighlightedBranch = key => {
      Object.entries(branchGroups).forEach(([name, group]) => {
        group.classList.toggle('is-highlighted', name === key);
      });
    };

    const setBoyOnSwing = visible => {
      const display = visible ? '' : 'none';
      boyGroup.style.display = display;
      frontHand.style.display = display;
    };

    let recoilTimer = 0;
    const triggerSwingRecoil = () => {
      swingRig.classList.remove('is-recoiling');
      void swingRig.getBoundingClientRect();
      swingRig.classList.add('is-recoiling');
      if (recoilTimer) window.clearTimeout(recoilTimer);
      recoilTimer = window.setTimeout(() => {
        swingRig.classList.remove('is-recoiling');
      }, 1500);
    };

    const getBoyScreenRect = () => boyGroup.getBoundingClientRect();

    return {
      svg,
      setHighlightedBranch,
      setBoyOnSwing,
      triggerSwingRecoil,
      getBoyScreenRect
    };
  }

  global.createWinterTree = createWinterTree;
})(window);
