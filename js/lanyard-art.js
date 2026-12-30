/**
 * Studio-grade Canvas Texture Generators for Swain Pradhan's 3D Lanyard Pass
 * Generates crisp 1024x1440 front & back card textures (with live photo support)
 * and a custom repeating woven lanyard strap texture.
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
    bg.addColorStop(0, '#c8102e');
    bg.addColorStop(0.45, '#9d0c23');
    bg.addColorStop(1, '#5d0615');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Soft studio radial highlights
    const glowTop = ctx.createRadialGradient(W * 0.25, H * 0.16, 40, W * 0.25, H * 0.16, 620);
    glowTop.addColorStop(0, 'rgba(255, 130, 155, 0.36)');
    glowTop.addColorStop(1, 'rgba(255, 130, 155, 0)');
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, W, H);

    const glowBot = ctx.createRadialGradient(W * 0.85, H * 0.88, 30, W * 0.85, H * 0.88, 520);
    glowBot.addColorStop(0, 'rgba(255, 70, 100, 0.22)');
    glowBot.addColorStop(1, 'rgba(255, 70, 100, 0)');
    ctx.fillStyle = glowBot;
    ctx.fillRect(0, 0, W, H);

    // Fine horizontal brushed-metal hairline texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
    for (let y = 0; y < H; y += 6) {
      ctx.fillRect(0, y, W, 2);
    }

    // Subtle inner metallic hairline frame
    roundRect(ctx, 36, 36, W - 72, H - 72, 64);
    ctx.strokeStyle = 'rgba(255, 224, 230, 0.22)';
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

    // Header row (sits cleanly below the top lanyard cutout slot)
    const headerY = 216;
    roundRect(ctx, 84, headerY - 34, 246, 62, 31);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 234, 238, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Checkmark circle icon
    ctx.beginPath();
    ctx.arc(122, headerY - 3, 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(115, headerY - 3);
    ctx.lineTo(120, headerY + 3);
    ctx.lineTo(130, headerY - 9);
    ctx.stroke();

    ctx.fillStyle = '#fff8f9';
    ctx.font = '600 28px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('VERIFIED', 152, headerY - 2);

    // Right status chip: glowing emerald dot + CSE
    ctx.beginPath();
    ctx.arc(834, headerY - 3, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#4ade80';
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 232, 236, 0.88)';
    ctx.font = '600 30px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('CSE', 936, headerY - 2);
    ctx.textAlign = 'left';

    // Portrait Photo Frame
    const frameX = 84;
    const frameY = 286;
    const frameW = W - 168;
    const frameH = 650;

    ctx.save();
    roundRect(ctx, frameX, frameY, frameW, frameH, 40);
    ctx.clip();

    if (photoImg && photoImg.width > 0 && photoImg.height > 0) {
      const scale = Math.max(frameW / photoImg.width, frameH / photoImg.height);
      const dw = photoImg.width * scale;
      const dh = photoImg.height * scale;
      const dx = frameX + (frameW - dw) * 0.5;
      // Slight upward bias so faces stay centered nicely
      const dy = frameY + Math.min(0, (frameH - dh) * 0.25);
      ctx.drawImage(photoImg, dx, dy, dw, dh);

      // Subtle glossy sheen across photo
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
      const cy = frameY + frameH * 0.43;

      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fill();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = 'rgba(255, 232, 236, 0.48)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.setLineDash([]);

      // Minimal avatar head + shoulders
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
      ctx.fillStyle = '#fff5f7';
      ctx.font = '600 38px Inter, -apple-system, Segoe UI, sans-serif';
      ctx.fillText('Photo Slot', cx, frameY + frameH * 0.72);

      ctx.fillStyle = 'rgba(255, 224, 230, 0.76)';
      ctx.font = '500 24px "JetBrains Mono", Consolas, monospace';
      ctx.fillText('USE UPLOAD PHOTO · ASSETS/PROFILE.JPG', cx, frameY + frameH * 0.81);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    // Crisp portrait frame border
    roundRect(ctx, frameX, frameY, frameW, frameH, 40);
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.34)';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Identity Block
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 74px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('Swain Pradhan', 84, 1038);

    ctx.fillStyle = 'rgba(255, 228, 233, 0.86)';
    ctx.font = '500 42px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('CSE Student', 84, 1106);

    // Subtle divider line
    ctx.fillStyle = 'rgba(255, 224, 230, 0.2)';
    ctx.fillRect(84, 1164, W - 168, 2);

    // Footer: Program + Fingerprint Tile
    ctx.fillStyle = 'rgba(255, 220, 226, 0.72)';
    ctx.font = '500 26px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('PROGRAM', 84, 1228);

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 44px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('B.TECH · CSE', 84, 1288);

    drawFingerprintEmblem(ctx, W - 84 - 134, 1198, 134);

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
    const cy = H * 0.44;

    // Centered monogram seal
    ctx.beginPath();
    ctx.arc(cx, cy, 148, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 232, 236, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 108px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SP', cx, cy + 4);

    ctx.font = '600 50px Inter, -apple-system, Segoe UI, sans-serif';
    ctx.fillText('SWAIN PRADHAN', cx, cy + 236);

    ctx.fillStyle = 'rgba(255, 224, 230, 0.8)';
    ctx.font = '500 28px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('COMPUTER SCIENCE & ENGINEERING', cx, cy + 298);

    // Subtle barcode graphic
    const barY = 1140;
    const barH = 74;
    let bx = 240;
    const pattern = [6, 4, 12, 4, 4, 8, 10, 4, 6, 14, 4, 8, 6, 4, 12, 6, 8, 4, 10, 6, 4, 12, 6, 8, 4, 10, 4, 6];
    ctx.fillStyle = 'rgba(255, 234, 238, 0.72)';
    pattern.forEach((w, i) => {
      if (i % 2 === 0) ctx.fillRect(bx, barY, w * 2.1, barH);
      bx += w * 2.1 + 5;
    });

    ctx.fillStyle = 'rgba(255, 220, 228, 0.65)';
    ctx.font = '500 24px "JetBrains Mono", Consolas, monospace';
    ctx.fillText('DRAG TO SWING  ·  CLICK TO FLIP', cx, 1280);

    return canvas.toDataURL('image/png');
  }

  function createStrapUrl() {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Deep obsidian-crimson woven strap with subtle red edge borders
    ctx.fillStyle = '#18080e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#b91128';
    ctx.fillRect(0, 0, canvas.width, 10);
    ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

    ctx.fillStyle = 'rgba(255, 232, 236, 0.85)';
    ctx.font = '600 34px "JetBrains Mono", Consolas, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('SWAIN PRADHAN  ·  CSE  ·', canvas.width / 2, canvas.height / 2 + 2);

    return canvas.toDataURL('image/png');
  }

  global.LanyardArt = {
    createFrontCardUrl,
    createBackCardUrl,
    createStrapUrl
  };
})(window);
