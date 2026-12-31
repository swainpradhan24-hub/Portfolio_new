/**
 * Studio-grade Canvas Texture Generators for Swain Pradhan's 3D Lanyard Pass
 * Top header and portrait frame are positioned well below the physical slot & ring
 * so no text or badge is ever clipped at the top edge.
 */
(function (global) {
  'use strict';

  const W = 1024;
  const H = 1440;

  const roundRect = (ctx, x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const paintCrimsonMetalBase = ctx => {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#d61435');
    bg.addColorStop(0.32, '#a80d27');
    bg.addColorStop(0.68, '#87091e');
    bg.addColorStop(1, '#580513');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Brushed metallic anisotropic sheen bands across the anodized crimson plate
    const sheenBand = ctx.createLinearGradient(0, H * 0.12, W, H * 0.72);
    sheenBand.addColorStop(0, 'rgba(255, 195, 208, 0)');
    sheenBand.addColorStop(0.36, 'rgba(255, 185, 200, 0.22)');
    sheenBand.addColorStop(0.48, 'rgba(255, 238, 242, 0.34)');
    sheenBand.addColorStop(0.6, 'rgba(255, 175, 195, 0.14)');
    sheenBand.addColorStop(1, 'rgba(255, 175, 195, 0)');
    ctx.fillStyle = sheenBand;
    ctx.fillRect(0, 0, W, H);

    const glowTop = ctx.createRadialGradient(W * 0.22, H * 0.18, 30, W * 0.22, H * 0.18, 600);
    glowTop.addColorStop(0, 'rgba(255, 150, 172, 0.34)');
    glowTop.addColorStop(1, 'rgba(255, 150, 172, 0)');
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, W, H);

    // Crisp brushed-aluminum horizontal striations (alternating fine light & shadow hairlines)
    for (let y = 0; y < H; y += 3) {
      const alpha = 0.025 + ((y * 17) % 7) * 0.006;
      ctx.fillStyle = y % 6 === 0 ? `rgba(255, 235, 240, ${alpha})` : `rgba(40, 0, 10, ${alpha * 0.9})`;
      ctx.fillRect(0, y, W, 1.5);
    }

    // Polished metallic inner bevel hairline
    roundRect(ctx, 36, 36, W - 72, H - 72, 64);
    ctx.strokeStyle = 'rgba(255, 230, 236, 0.32)';
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  const drawFingerprintEmblem = (ctx, x, y, size) => {
    ctx.save();
    roundRect(ctx, x, y, size, size, 28);
    const tileGrad = ctx.createLinearGradient(x, y, x, y + size);
    tileGrad.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    tileGrad.addColorStop(1, 'rgba(90, 6, 20, 0.55)');
    ctx.fillStyle = tileGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 228, 234, 0.32)';
    ctx.lineWidth = 3;
    ctx.stroke();

    const cx = x + size / 2;
    const cy = y + size / 2 + 4;
    ctx.strokeStyle = 'rgba(255, 236, 240, 0.85)';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';

    [14, 26, 38].forEach((r, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.PI * (0.95 + idx * 0.06), Math.PI * (2.05 - idx * 0.05));
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.quadraticCurveTo(cx, cy + 20, cx - 10, cy + 32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 12, cy + 6);
    ctx.quadraticCurveTo(cx + 10, cy + 22, cx + 2, cy + 32);
    ctx.stroke();
    ctx.restore();
  };

  function createFrontCardUrl(photoImg) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    paintCrimsonMetalBase(ctx);

    // Header row sits safely below the top lanyard cutout slot & metal ring (y >= 265)
    const headerY = 296;
    roundRect(ctx, 84, headerY - 32, 238, 60, 30);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 234, 238, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(120, headerY - 2, 14, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(114, headerY - 2);
    ctx.lineTo(119, headerY + 3);
    ctx.lineTo(128, headerY - 8);
    ctx.stroke();

    ctx.fillStyle = '#fff8f9';
    ctx.font = '600 26px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('VERIFIED', 148, headerY - 1);

    // Right status chip: glowing emerald dot + CSE
    ctx.beginPath();
    ctx.arc(834, headerY - 2, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#4ade80';
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 236, 0.9)';
    ctx.font = '600 28px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('CSE', 936, headerY - 1);
    ctx.textAlign = 'left';

    // Portrait Photo Frame
    const frameX = 84;
    const frameY = 358;
    const frameW = W - 168;
    const frameH = 562;

    ctx.save();
    roundRect(ctx, frameX, frameY, frameW, frameH, 38);
    ctx.clip();

    if (photoImg && photoImg.width > 0 && photoImg.height > 0) {
      const scale = Math.max(frameW / photoImg.width, frameH / photoImg.height);
      const dw = photoImg.width * scale;
      const dh = photoImg.height * scale;
      const dx = frameX + (frameW - dw) * 0.5;
      const dy = frameY + Math.min(0, (frameH - dh) * 0.25);
      ctx.drawImage(photoImg, dx, dy, dw, dh);

      const sheen = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      sheen.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, 'rgba(40, 0, 10, 0.22)');
      ctx.fillStyle = sheen;
      ctx.fillRect(frameX, frameY, frameW, frameH);
    } else {
      const slotGrad = ctx.createLinearGradient(frameX, frameY, frameX + frameW, frameY + frameH);
      slotGrad.addColorStop(0, 'rgba(56, 4, 15, 0.62)');
      slotGrad.addColorStop(1, 'rgba(122, 12, 32, 0.4)');
      ctx.fillStyle = slotGrad;
      ctx.fillRect(frameX, frameY, frameW, frameH);

      const cx = frameX + frameW / 2;
      const cy = frameY + frameH * 0.47;

      ctx.beginPath();
      ctx.arc(cx, cy, 106, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 232, 236, 0.36)';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Clean minimalist portrait silhouette (no internal upload instructions shown to visitors)
      ctx.strokeStyle = 'rgba(255, 240, 243, 0.9)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 56, 52, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255, 236, 240, 0.78)';
      ctx.font = '600 26px Inter, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('SP · STUDENT PASS', cx, frameY + frameH * 0.82);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    roundRect(ctx, frameX, frameY, frameW, frameH, 38);
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.34)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Identity Block (lifted slightly so B.TECH · CSE stays crisp above the snowbank edge)
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 72px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Swain Pradhan', 84, 996);

    ctx.fillStyle = 'rgba(255, 228, 233, 0.88)';
    ctx.font = '500 40px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('CSE Student', 84, 1062);

    ctx.fillStyle = 'rgba(255, 224, 230, 0.22)';
    ctx.fillRect(84, 1118, W - 168, 2);

    // Footer: Program + Fingerprint Tile
    ctx.fillStyle = 'rgba(255, 220, 226, 0.76)';
    ctx.font = '600 24px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('PROGRAM', 84, 1180);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 42px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('B.TECH · CSE', 84, 1238);

    drawFingerprintEmblem(ctx, W - 84 - 124, 1154, 124);

    return canvas.toDataURL('image/png');
  }

  function createBackCardUrl() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    paintCrimsonMetalBase(ctx);

    const cx = W / 2;
    const cy = H * 0.49;

    // Centered monogram seal (well below the top lanyard slot)
    ctx.beginPath();
    ctx.arc(cx, cy, 146, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 106px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SP', cx, cy + 4);

    ctx.font = '600 48px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SWAIN PRADHAN', cx, cy + 230);

    ctx.fillStyle = 'rgba(255, 224, 230, 0.82)';
    ctx.font = '500 26px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('B.TECH · COMPUTER SCIENCE & ENGINEERING', cx, cy + 290);

    const barY = 1152;
    const barH = 70;
    let bx = 240;
    const pattern = [6, 4, 12, 4, 4, 8, 10, 4, 6, 14, 4, 8, 6, 4, 12, 6, 8, 4, 10, 6, 4, 12, 6, 8, 4, 10, 4, 6];
    ctx.fillStyle = 'rgba(255, 234, 238, 0.72)';
    pattern.forEach((w, i) => {
      if (i % 2 === 0) ctx.fillRect(bx, barY, w * 2.1, barH);
      bx += w * 2.1 + 5;
    });

    ctx.fillStyle = 'rgba(255, 220, 228, 0.68)';
    ctx.font = '500 24px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('DRAG TO SWING  ·  CLICK TO FLIP', cx, 1284);

    return canvas.toDataURL('image/png');
  }

  function createStrapUrl() {
    // Compact woven crimson-trimmed strap with generous side padding so lettering never clips
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.fillStyle = '#18080e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#b91128';
    ctx.fillRect(0, 0, canvas.width, 9);
    ctx.fillRect(0, canvas.height - 9, canvas.width, 9);

    ctx.fillStyle = 'rgba(255, 232, 236, 0.82)';
    ctx.font = '600 24px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('SWAIN PRADHAN   ·   CSE   ·', canvas.width / 2, canvas.height / 2 + 1);

    return canvas.toDataURL('image/png');
  }

  global.LanyardArt = {
    createFrontCardUrl,
    createBackCardUrl,
    createStrapUrl
  };
})(window);
