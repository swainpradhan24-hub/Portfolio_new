/**
 * Crisp Pixel-Art Christmas Tree SVG Generator
 * Built on a 64x78 integer pixel grid with Bayer-dithered pine shading,
 * snow-dusted boughs, wood trunk, glowing star, and twinkling pixel lights.
 */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const GRID_W = 64;
  const GRID_H = 78;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const PINE_PALETTE = ['#09261a', '#0f3d28', '#165a3a', '#1f7a4d', '#2b9960'];
  const TRUNK_PALETTE = ['#2d170c', '#452414', '#5c331c', '#734226'];
  const LIGHT_COLORS = ['#fef08a', '#7dd3fc', '#fb7185', '#86efac', '#fdba74'];

  const STAR_PIXELS = [
    [0, -5, '#facc15'],
    [0, -4, '#fde047'],
    [-1, -3, '#facc15'], [0, -3, '#fef9c3'], [1, -3, '#facc15'],
    [-4, -2, '#eab308'], [-3, -2, '#facc15'], [-2, -2, '#fde047'], [-1, -2, '#fef9c3'], [0, -2, '#ffffff'], [1, -2, '#fef9c3'], [2, -2, '#fde047'], [3, -2, '#facc15'], [4, -2, '#eab308'],
    [-3, -1, '#eab308'], [-2, -1, '#facc15'], [-1, -1, '#fef08a'], [0, -1, '#ffffff'], [1, -1, '#fef08a'], [2, -1, '#facc15'], [3, -1, '#eab308'],
    [-2, 0, '#eab308'], [-1, 0, '#fde047'], [0, 0, '#fef9c3'], [1, 0, '#fde047'], [2, 0, '#eab308'],
    [-2, 1, '#ca8a04'], [-1, 1, '#facc15'], [0, 1, '#fde047'], [1, 1, '#facc15'], [2, 1, '#ca8a04'],
    [-3, 2, '#ca8a04'], [-2, 2, '#eab308'], [2, 2, '#eab308'], [3, 2, '#ca8a04'],
    [-3, 3, '#a16207'], [3, 3, '#a16207']
  ];

  // Four lush overlapping pine tiers [topRow, bottomRow, topHalfW, bottomHalfW]
  const TIERS = [
    { top: 10, bottom: 24, minW: 0.5, maxW: 11.5 },
    { top: 21, bottom: 37, minW: 5.5, maxW: 18.5 },
    { top: 33, bottom: 51, minW: 10.5, maxW: 24.5 },
    { top: 47, bottom: 66, minW: 14.5, maxW: 30.2 }
  ];

  const hash2 = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function createPixelTree(mount) {
    if (!mount) return null;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${GRID_W} ${GRID_H}`);
    svg.setAttribute('class', 'pixel-tree-svg');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Pixelated Christmas tree decorated with portfolio navigation ornaments');

    // Subtle soft glow defs for star and twinkling fairy lights
    const defs = document.createElementNS(SVG_NS, 'defs');
    defs.innerHTML = `
      <radialGradient id="tree-star-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72" />
        <stop offset="48%" stop-color="#facc15" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#facc15" stop-opacity="0" />
      </radialGradient>
    `;
    svg.appendChild(defs);

    const addRect = (parent, x, y, w, h, fill, className) => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(w));
      rect.setAttribute('height', String(h));
      rect.setAttribute('fill', fill);
      if (className) rect.setAttribute('class', className);
      parent.appendChild(rect);
      return rect;
    };

    // 1. Trunk layer (rows 64..77, centered around x = 32)
    const trunkGroup = document.createElementNS(SVG_NS, 'g');
    trunkGroup.setAttribute('class', 'pixel-tree-trunk');
    for (let y = 64; y < 77; y++) {
      const half = y > 73 ? 5 : 4;
      for (let x = 32 - half; x < 32 + half; x++) {
        const dx = (x - 32) / half;
        const grain = hash2(x * 1.7, y * 0.6);
        let shade = 0.55 - dx * 0.3 + (grain - 0.5) * 0.25;
        if (y < 67) shade -= 0.3; // canopy shadow on top of trunk
        const idx = Math.max(0, Math.min(TRUNK_PALETTE.length - 1, Math.floor(shade * TRUNK_PALETTE.length)));
        addRect(trunkGroup, x, y, 1, 1, TRUNK_PALETTE[idx]);
      }
    }
    svg.appendChild(trunkGroup);

    // 2. Pine foliage + snow-dusted ledges
    const foliageGroup = document.createElementNS(SVG_NS, 'g');
    foliageGroup.setAttribute('class', 'pixel-tree-foliage');

    const grid = Array.from({ length: GRID_H }, () => new Array(GRID_W).fill(null));
    const tierIndexGrid = Array.from({ length: GRID_H }, () => new Int8Array(GRID_W).fill(-1));

    // Paint tiers from bottom to top so upper boughs cleanly overlap lower ones
    for (let t = TIERS.length - 1; t >= 0; t--) {
      const tier = TIERS[t];
      const span = tier.bottom - tier.top;
      for (let y = tier.top; y <= tier.bottom; y++) {
        const progress = (y - tier.top) / span;
        const halfW = tier.minW + (tier.maxW - tier.minW) * Math.pow(progress, 0.92);
        const minX = Math.max(1, Math.round(32 - halfW));
        const maxX = Math.min(GRID_W - 2, Math.round(32 + halfW));

        for (let x = minX; x <= maxX; x++) {
          const distFromCenter = Math.abs(x - 31.5);
          const edgeRatio = distFromCenter / Math.max(1, halfW);

          // Organic scalloped pine-bough tips on the bottom 2 rows of each tier
          if (y >= tier.bottom - 1) {
            const scallop = ((x + t * 2) % 4 === 0) || ((x + t) % 5 === 0 && y === tier.bottom);
            if (scallop && edgeRatio < 0.92) continue;
          }

          // Directional lighting: cool moonlight from upper-left, deeper shadow underside
          const lightX = 0.55 - ((x - 31.5) / Math.max(1, halfW)) * 0.32;
          const tierDropShadow = t < TIERS.length - 1 && y <= tier.top + 2 ? -0.15 : 0;
          const bottomEdgeDepth = y >= tier.bottom - 2 ? -0.22 : 0;
          const needleJitter = (hash2(x, y) - 0.5) * 0.22;
          const rawShade = Math.max(0, Math.min(1, lightX * 0.8 + progress * 0.12 + tierDropShadow + bottomEdgeDepth + needleJitter));

          const bayerIdx = (x & 3) + ((y & 3) << 2);
          const threshold = (BAYER[bayerIdx] + 0.5) / 16;
          const scaled = rawShade * (PINE_PALETTE.length - 1);
          const tone = Math.max(
            0,
            Math.min(PINE_PALETTE.length - 1, Math.floor(scaled) + (scaled - Math.floor(scaled) > threshold ? 1 : 0))
          );

          grid[y][x] = PINE_PALETTE[tone];
          tierIndexGrid[y][x] = t;
        }
      }
    }

    // Add crisp snow dusting along outer slopes and upper pine branch ledges
    for (let y = 10; y <= 65; y++) {
      for (let x = 2; x < GRID_W - 2; x++) {
        if (!grid[y][x]) continue;
        const aboveEmpty = !grid[y - 1][x];
        const tierHere = tierIndexGrid[y][x];
        const tierBelow = y + 1 < GRID_H ? tierIndexGrid[y + 1][x] : -1;
        const isSlopeTop = aboveEmpty && (y > 12);
        const isTierLip = tierHere !== -1 && tierBelow !== -1 && tierBelow > tierHere && hash2(x * 2.1, y) > 0.35;

        if (isSlopeTop) {
          grid[y][x] = hash2(x, y * 1.3) > 0.35 ? '#f8fcff' : '#dbeafe';
          if (y + 1 < GRID_H && grid[y + 1][x] && hash2(x * 1.9, y + 1) > 0.42) {
            grid[y + 1][x] = '#cfe4ff';
          }
        } else if (isTierLip) {
          grid[y][x] = '#e6f2ff';
        }
      }
    }

    // Emit merged horizontal pixel runs per row for super lightweight SVG DOM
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
        addRect(foliageGroup, x, y, run, 1, color);
        x += run;
      }
    }
    svg.appendChild(foliageGroup);

    // 3. Garland + twinkling miniature pixel fairy lights
    const lightsGroup = document.createElementNS(SVG_NS, 'g');
    lightsGroup.setAttribute('class', 'pixel-tree-lights');

    const lightPositions = [
      [30, 17], [34, 20],
      [25, 26], [31, 28], [38, 29], [28, 33], [36, 34],
      [21, 39], [28, 41], [35, 40], [42, 43], [24, 46], [32, 47], [40, 48],
      [17, 54], [24, 56], [31, 55], [39, 57], [46, 56], [20, 61], [29, 62], [37, 61], [44, 62]
    ];

    lightPositions.forEach(([lx, ly], idx) => {
      if (!grid[ly] || !grid[ly][lx]) return;
      const color = LIGHT_COLORS[idx % LIGHT_COLORS.length];
      const phase = (idx % 3) + 1;
      addRect(lightsGroup, lx, ly, 1, 1, color, `tree-fairy-light tree-fairy-light--p${phase}`);
      // Occasional 2px bright sparkle core
      if (idx % 4 === 0 && grid[ly][lx + 1]) {
        addRect(lightsGroup, lx + 1, ly, 1, 1, '#ffffff', `tree-fairy-light tree-fairy-light--p${phase}`);
      }
    });
    svg.appendChild(lightsGroup);

    // 4. Shimmering golden pixel star at the crown
    const starGroup = document.createElementNS(SVG_NS, 'g');
    starGroup.setAttribute('class', 'pixel-tree-star');

    const halo = document.createElementNS(SVG_NS, 'circle');
    halo.setAttribute('cx', '32');
    halo.setAttribute('cy', '7');
    halo.setAttribute('r', '9');
    halo.setAttribute('fill', 'url(#tree-star-halo)');
    halo.setAttribute('class', 'pixel-tree-star-halo');
    starGroup.appendChild(halo);

    STAR_PIXELS.forEach(([dx, dy, fill]) => {
      addRect(starGroup, 32 + dx, 8 + dy, 1, 1, fill);
    });
    svg.appendChild(starGroup);

    mount.innerHTML = '';
    mount.appendChild(svg);

    return { svg };
  }

  global.createPixelTree = createPixelTree;
})(window);
