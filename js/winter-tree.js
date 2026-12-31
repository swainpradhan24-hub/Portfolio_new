/**
 * Large Pixel-Art Winter Pine Tree Generator
 * Built on a unified 168x204 integer pixel grid (matching the swinging pixel character)
 * with 6 uneven organic pine tiers, 4 deep evergreen shades, pixel snow on branch edges,
 * small golden crown star, warm draped string lights (no baubles), and a lower-branch swing.
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const GRID_W = 168;
  const GRID_H = 204;
  const CENTER_X = 74;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 4 deep winter evergreen shades (moody dark spruce -> cool highlight)
  const PINE_SHADES = ['#071e16', '#0d3124', '#144936', '#1e6349'];
  const TRUNK_SHADES = ['#24130a', '#3a2012', '#502d1a', '#633922'];

  // Small refined pixel star at the crown (no oversized cartoons)
  const CROWN_STAR = [
    [0, -4, '#fde68a'],
    [0, -3, '#fef9c3'],
    [-1, -2, '#facc15'], [0, -2, '#ffffff'], [1, -2, '#facc15'],
    [-3, -1, '#eab308'], [-2, -1, '#fde047'], [-1, -1, '#fef9c3'], [0, -1, '#ffffff'], [1, -1, '#fef9c3'], [2, -1, '#fde047'], [3, -1, '#eab308'],
    [-2, 0, '#ca8a04'], [-1, 0, '#fde047'], [0, 0, '#fef9c3'], [1, 0, '#fde047'], [2, 0, '#ca8a04'],
    [-1, 1, '#eab308'], [0, 1, '#fde68a'], [1, 1, '#eab308'],
    [-2, 2, '#ca8a04'], [2, 2, '#ca8a04']
  ];

  // Crisp pixel boy sprite sitting on the swing wearing a red Christmas hat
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

  // Layered, deliberately uneven organic pine tiers (avoiding uniform stacked triangles)
  const TIERS = [
    { id: 'crown', top: 13, bottom: 38, leftTop: 1, leftBot: 16, rightTop: 1, rightBot: 19, shift: 0, lobes: 3 },
    { id: 'education', top: 31, bottom: 64, leftTop: 9, leftBot: 29, rightTop: 11, rightBot: 36, shift: 2, lobes: 4 },
    { id: 'qualifications', top: 55, bottom: 92, leftTop: 17, leftBot: 46, rightTop: 18, rightBot: 43, shift: -2, lobes: 5 },
    { id: 'projects', top: 82, bottom: 122, leftTop: 23, leftBot: 54, rightTop: 26, rightBot: 62, shift: 3, lobes: 5 },
    { id: 'certificates', top: 110, bottom: 152, leftTop: 31, leftBot: 67, rightTop: 29, rightBot: 56, shift: -3, lobes: 6 },
    { id: 'base', top: 139, bottom: 180, leftTop: 36, leftBot: 70, rightTop: 24, rightBot: 48, shift: -5, lobes: 6 }
  ];

  const hash2 = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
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

    const svg = el('svg', {
      viewBox: `0 0 ${GRID_W} ${GRID_H}`,
      width: GRID_W,
      height: GRID_H,
      class: 'winter-tree-svg',
      'shape-rendering': 'crispEdges',
      role: 'img',
      'aria-label': 'Large pixel-art snowy pine tree with warm lights, portfolio navigation labels, and a character on a swing'
    });

    const defs = el('defs');
    defs.innerHTML = `
      <radialGradient id="wt-star-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef9c3" stop-opacity="0.72" />
        <stop offset="45%" stop-color="#facc15" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#facc15" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="wt-light-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde68a" stop-opacity="0.72" />
        <stop offset="45%" stop-color="#f59e0b" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0" />
      </radialGradient>
      <filter id="wt-glow-education" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#7dd3fc" flood-opacity="0.85" />
      </filter>
      <filter id="wt-glow-qualifications" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#fcd34d" flood-opacity="0.85" />
      </filter>
      <filter id="wt-glow-projects" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#6ee7b7" flood-opacity="0.85" />
      </filter>
      <filter id="wt-glow-certificates" x="-18%" y="-18%" width="136%" height="136%">
        <feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="#fda4af" flood-opacity="0.85" />
      </filter>
    `;
    svg.appendChild(defs);

    const addRect = (parent, x, y, w, h, fill, className) => {
      const attrs = { x, y, width: w, height: h, fill };
      if (className) attrs.class = className;
      const r = el('rect', attrs);
      parent.appendChild(r);
      return r;
    };

    /* ------------------------------------------------------------------------
     * 1. Sturdy Pixel Wood Trunk Rooted in the Snow
     * ---------------------------------------------------------------------- */
    const trunkGroup = el('g', { class: 'wt-layer wt-layer--trunk' });
    for (let y = 170; y < GRID_H; y++) {
      const flare = y > 190 ? Math.floor((y - 190) * 0.45) : 0;
      const half = 8 + flare;
      for (let x = CENTER_X - half; x <= CENTER_X + half; x++) {
        const dx = (x - CENTER_X) / Math.max(1, half);
        const grain = hash2(x * 1.4, y * 0.45);
        let shade = 0.56 - dx * 0.34 + (grain - 0.5) * 0.24;
        if (y < 181) shade -= 0.28; // deep bough cast shadow
        const idx = Math.max(0, Math.min(TRUNK_SHADES.length - 1, Math.floor(shade * TRUNK_SHADES.length)));
        addRect(trunkGroup, x, y, 1, 1, TRUNK_SHADES[idx]);
      }
    }
    svg.appendChild(trunkGroup);

    /* ------------------------------------------------------------------------
     * 2. Build Layered, Uneven Pixel-Art Pine Tiers + Extended Swing Bough
     * ---------------------------------------------------------------------- */
    const tierGrids = TIERS.map(() =>
      Array.from({ length: GRID_H }, () => new Array(GRID_W).fill(null))
    );
    const occupied = Array.from({ length: GRID_H }, () => new Int8Array(GRID_W).fill(-1));

    // Paint from bottom tier up to crown so higher snowy boughs naturally overlap lower ones
    for (let t = TIERS.length - 1; t >= 0; t--) {
      const tier = TIERS[t];
      const span = tier.bottom - tier.top;
      const grid = tierGrids[t];

      for (let y = tier.top; y <= tier.bottom; y++) {
        const p = (y - tier.top) / span;
        // Organic S-bell curve instead of flat triangle edges
        const curve = Math.pow(p, 0.78) + Math.sin(p * Math.PI) * 0.14;
        const leftWave = Math.sin(y * 0.38 + t * 2.1) * 2.1 + (hash2(t, y) - 0.5) * 1.8;
        const rightWave = Math.cos(y * 0.34 + t * 1.7) * 2.1 + (hash2(y, t + 9) - 0.5) * 1.8;

        const leftReach = tier.leftTop + (tier.leftBot - tier.leftTop) * curve + leftWave;
        const rightReach = tier.rightTop + (tier.rightBot - tier.rightTop) * curve + rightWave;

        const minX = Math.max(2, Math.round(CENTER_X + tier.shift - leftReach));
        const maxX = Math.min(GRID_W - 3, Math.round(CENTER_X + tier.shift + rightReach));

        for (let x = minX; x <= maxX; x++) {
          const relX = (x - (CENTER_X + tier.shift)) / Math.max(1, x < CENTER_X + tier.shift ? leftReach : rightReach);

          // Drooping, scalloped pine bough clusters along the lower edge of each tier
          const lobePhase = (relX + 1) * 0.5 * tier.lobes * Math.PI;
          const droop = Math.round(Math.abs(Math.sin(lobePhase)) * 4.5 + hash2(x, t) * 1.8);
          const localBottom = tier.bottom - 5 + droop;
          if (y > localBottom) continue;

          // Subtle notches near outer needle tips
          if (y > localBottom - 2 && Math.abs(relX) > 0.3 && (x + y * 2 + t) % 5 === 0) continue;

          // Rich directional shading (cool moonlight from top-left, shadowed undersides)
          const lightX = 0.56 - relX * 0.28;
          const underShadow = y >= localBottom - 3 ? -0.26 : 0;
          const topDepth = p < 0.22 && t > 0 ? -0.18 : 0;
          const texture = (hash2(x * 1.3, y * 1.7) - 0.5) * 0.24;
          const rawShade = Math.max(0, Math.min(1, lightX * 0.78 + (1 - p) * 0.14 + underShadow + topDepth + texture));

          const bayerIdx = (x & 3) + ((y & 3) << 2);
          const threshold = (BAYER[bayerIdx] + 0.5) / 16;
          const scaled = rawShade * (PINE_SHADES.length - 1);
          const shadeIdx = Math.max(
            0,
            Math.min(PINE_SHADES.length - 1, Math.floor(scaled) + (scaled - Math.floor(scaled) > threshold ? 1 : 0))
          );

          grid[y][x] = PINE_SHADES[shadeIdx];
          occupied[y][x] = t;
        }
      }
    }

    // Add a strong, picturesque lower-right snowy pine bough reaching cleanly out for the swing!
    // Attaches to Tier 4 ('certificates' / lower-right side) from x = 104..158 around y = 118..131
    const swingBoughGrid = tierGrids[4];
    for (let x = 102; x <= 159; x++) {
      const u = (x - 102) / 57;
      const archY = Math.round(121 + Math.sin(u * Math.PI * 0.75) * 4 + u * 5);
      const thick = Math.max(2, Math.round(8.5 * (1 - u * 0.62) + Math.sin(x * 0.55) * 1.4));
      for (let dy = -Math.floor(thick * 0.45); dy <= Math.ceil(thick * 0.55); dy++) {
        const y = archY + dy;
        if (y < 0 || y >= GRID_H) continue;
        if (dy === Math.ceil(thick * 0.55) && (x % 3 === 0)) continue;
        const shadeIdx = dy < 0 ? 3 : dy === 0 ? 2 : dy <= 2 ? 1 : 0;
        swingBoughGrid[y][x] = PINE_SHADES[shadeIdx];
        occupied[y][x] = 4;
      }
    }

    // Dust crisp pixel snow along the upper sloped edges & drooping branch tips of EVERY tier
    for (let t = 0; t < TIERS.length; t++) {
      const grid = tierGrids[t];
      for (let y = 14; y < GRID_H - 4; y++) {
        for (let x = 2; x < GRID_W - 2; x++) {
          if (!grid[y][x]) continue;
          const aboveClear = !grid[y - 1][x] && (occupied[y - 1][x] === -1 || occupied[y - 1][x] > t);
          const rightOuter = !grid[y][x + 1] && !grid[y - 1][x + 1];
          const leftOuter = !grid[y][x - 1] && !grid[y - 1][x - 1];

          if (aboveClear || (y > 22 && (leftOuter || rightOuter) && hash2(x, y) > 0.35)) {
            grid[y][x] = hash2(x * 1.5, y) > 0.32 ? '#f8fcff' : '#dbeafe';
            if (y + 1 < GRID_H && grid[y + 1][x] && hash2(x * 1.2, y + 1) > 0.36) {
              grid[y + 1][x] = '#cfe3fa';
            }
            if (y + 2 < GRID_H && grid[y + 2][x] && aboveClear && hash2(x, y + 2) > 0.72) {
              grid[y + 2][x] = '#bcd5f5';
            }
          }
        }
      }
    }

    // Emit merged horizontal pixel runs grouped per tier (so each navigation tier glows cleanly on hover!)
    const branchGroups = {};
    const foliageRoot = el('g', { class: 'wt-layer wt-layer--foliage' });

    for (let t = TIERS.length - 1; t >= 0; t--) {
      const tier = TIERS[t];
      const grid = tierGrids[t];
      const isNavTier = ['education', 'qualifications', 'projects', 'certificates'].includes(tier.id);
      const group = el('g', {
        class: isNavTier ? 'wt-branch-group' : 'wt-tier-static',
        'data-branch': tier.id
      });
      if (isNavTier) branchGroups[tier.id] = group;

      for (let y = 0; y < GRID_H; y++) {
        let x = 0;
        while (x < GRID_W) {
          const color = grid[y][x];
          if (!color) {
            x++;
            continue;
          }
          let run = 1;
          while (x + run < GRID_W && grid[y][x + run] === color) run++;
          addRect(group, x, y, run, 1, color);
          x += run;
        }
      }
      foliageRoot.appendChild(group);
    }

    /* ------------------------------------------------------------------------
     * 3. Warm Draped String Lights (No Baubles!)
     * ---------------------------------------------------------------------- */
    const lightsGroup = el('g', { class: 'wt-layer wt-layer--lights' });
    const WARM_BULBS = ['#fef9c3', '#fde68a', '#fbbf24', '#fed7aa'];
    let lightCount = 0;

    const addPixelStrand = (x1, y1, x2, y2, sag, bulbStep) => {
      const steps = Math.max(12, Math.round(Math.hypot(x2 - x1, y2 - y1)));
      const midX = (x1 + x2) * 0.5;
      const midY = (y1 + y2) * 0.5 + sag;

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const inv = 1 - u;
        const px = Math.round(inv * inv * x1 + 2 * inv * u * midX + u * u * x2);
        const py = Math.round(inv * inv * y1 + 2 * inv * u * midY + u * u * y2);
        if (px < 1 || px >= GRID_W - 1 || py < 1 || py >= GRID_H - 1) continue;
        if (occupied[py][px] === -1) continue;

        // Subtle dark cord pixel
        if (i % 2 === 0) addRect(lightsGroup, px, py, 1, 1, 'rgba(12, 22, 18, 0.55)');

        if (i > 1 && i < steps - 1 && i % bulbStep === 0) {
          const bulbColor = WARM_BULBS[lightCount % WARM_BULBS.length];
          const phase = (lightCount % 4) + 1;
          lightCount++;

          const bulbG = el('g', { class: `wt-fairy-bulb wt-fairy-bulb--p${phase}` });
          bulbG.appendChild(
            el('circle', {
              cx: String(px + 0.5),
              cy: String(py + 1.5),
              r: '3.6',
              fill: 'url(#wt-light-halo)'
            })
          );
          addRect(bulbG, px, py + 1, 1, 1, bulbColor);
          lightsGroup.appendChild(bulbG);
        }
      }
    };

    // Five gentle warm string-light garlands draped across the uneven pine tiers
    addPixelStrand(60, 44, 96, 54, 6, 5);
    addPixelStrand(42, 72, 106, 82, 8, 6);
    addPixelStrand(34, 100, 120, 110, 9, 6);
    addPixelStrand(22, 130, 114, 138, 10, 7);
    addPixelStrand(16, 158, 104, 166, 9, 7);

    /* ------------------------------------------------------------------------
     * 4. Small Refined Pixel Star at the Crown Tip
     * ---------------------------------------------------------------------- */
    const starGroup = el('g', { class: 'wt-layer wt-layer--star' });
    starGroup.appendChild(
      el('circle', {
        cx: String(CENTER_X + 0.5),
        cy: '10',
        r: '10',
        fill: 'url(#wt-star-halo)',
        class: 'wt-star-halo'
      })
    );
    CROWN_STAR.forEach(([dx, dy, fill]) => {
      addRect(starGroup, CENTER_X + dx, 10 + dy, 1, 1, fill);
    });

    /* ------------------------------------------------------------------------
     * 5. Rope Swing + Pixelated Boy Wearing a Christmas Hat
     *    Hangs cleanly from the wide lower-right snowy bough (fully visible!)
     * ---------------------------------------------------------------------- */
    const swingLayer = el('g', { class: 'wt-layer wt-layer--swing' });
    const leftKnotX = 128;
    const rightKnotX = 141;
    const knotY = 129;
    const pivotX = (leftKnotX + rightKnotX) * 0.5;
    const pivotY = knotY;
    const seatY = 172;

    const swingRig = el('g', { class: 'wt-swing-rig' });
    swingRig.style.transformOrigin = `${pivotX}px ${pivotY}px`;

    // Pixel rope knots hugging the branch
    addRect(swingRig, leftKnotX - 1, knotY - 2, 3, 4, '#7d5a3b');
    addRect(swingRig, rightKnotX - 1, knotY - 2, 3, 4, '#7d5a3b');

    // Back (left) pixel rope
    addRect(swingRig, leftKnotX, knotY + 1, 1, seatY - knotY, '#8f6d4c');

    // Wooden swing plank (with tiny snow dusting on the outer left edge)
    addRect(swingRig, leftKnotX - 5, seatY, rightKnotX - leftKnotX + 11, 3, '#6e4527');
    addRect(swingRig, leftKnotX - 4, seatY, rightKnotX - leftKnotX + 9, 1, '#94623d');
    addRect(swingRig, leftKnotX - 5, seatY - 1, 4, 1, '#e6f2ff');

    // Pixelated boy seated cleanly on the swing plank (1:1 unified pixel grid!)
    const boyX = leftKnotX - 5;
    const boyY = seatY - 19;
    const boyGroup = el('g', { class: 'wt-pixel-boy' });

    BOY_SPRITE.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        const fill = BOY_PALETTE[row[rx]];
        if (!fill) continue;
        addRect(boyGroup, boyX + rx, boyY + ry, 1, 1, fill);
      }
    });
    swingRig.appendChild(boyGroup);

    // Front (right) pixel rope drawn cleanly in front of jacket
    addRect(swingRig, rightKnotX, knotY + 1, 1, seatY - knotY, '#b5926d');

    // Front red mitten gripping right rope
    const frontHand = el('g', { class: 'wt-pixel-hand' });
    addRect(frontHand, rightKnotX - 1, boyY + 14, 2, 2, '#ef4444');
    addRect(frontHand, rightKnotX - 1, boyY + 15, 2, 1, '#991b1b');
    swingRig.appendChild(frontHand);

    swingLayer.appendChild(swingRig);

    // Assemble back-to-front so swing emerges cleanly from beneath the lower-right pine bough
    svg.appendChild(swingLayer);
    svg.appendChild(foliageRoot);
    svg.appendChild(lightsGroup);
    svg.appendChild(starGroup);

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
