// paint.js — every brushstroke of The Wandering Difference.
// Scenes are painted fresh each frame from a list of props, so the two
// panels can differ by exactly the mutations differences.js chose.
// All coordinates are panel-local: a panel is 560 x 540.

export const PANEL_W = 560;
export const PANEL_H = 540;

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// A soft contact shadow grounds every prop so scenes read as places,
// not stickers.
function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#10131f';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------
// Backdrops: sky wash, distant shapes, ground. One per scene mood.
// ------------------------------------------------------------------
export function drawBackdrop(ctx, scene, t) {
  const p = scene.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, p.skyTop);
  grad.addColorStop(0.62, p.skyLow);
  grad.addColorStop(1, p.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (scene.stars) {
    // Deterministic starfield: same stars in both panels, always.
    let seed = scene.seed * 7919 + 13;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 90; i++) {
      const x = rnd() * PANEL_W;
      const y = rnd() * 300;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.0016 + i * 1.7));
      ctx.globalAlpha = 0.35 + 0.6 * tw;
      disc(ctx, x, y, rnd() * 1.6 + 0.6, '#fdf6d8');
    }
    ctx.globalAlpha = 1;
  }

  // Distant silhouette band, shaped by the scene's horizon kind.
  ctx.fillStyle = p.far;
  if (scene.horizon === 'hills') {
    ctx.beginPath();
    ctx.moveTo(0, 360);
    for (let x = 0; x <= PANEL_W; x += 40) {
      ctx.lineTo(x, 330 - Math.sin(x * 0.011 + scene.seed) * 46 - Math.cos(x * 0.004) * 22);
    }
    ctx.lineTo(PANEL_W, PANEL_H);
    ctx.lineTo(0, PANEL_H);
    ctx.closePath();
    ctx.fill();
  } else if (scene.horizon === 'roofs') {
    let x = -10;
    let i = 0;
    while (x < PANEL_W + 10) {
      const w = 64 + ((scene.seed * (i + 3) * 37) % 50);
      const h = 120 + ((scene.seed * (i + 5) * 53) % 130);
      ctx.fillRect(x, 400 - h, w, h + 60);
      tri(ctx, x - 4, 400 - h, x + w / 2, 400 - h - 34, x + w + 4, 400 - h, p.far);
      // lit windows in the far roofs
      ctx.fillStyle = 'rgba(255,214,120,0.85)';
      for (let wy = 400 - h + 18; wy < 386; wy += 26) {
        for (let wx = x + 10; wx < x + w - 10; wx += 20) {
          if ((wx * 7 + wy * 13 + scene.seed) % 3 !== 0) ctx.fillRect(wx, wy, 8, 11);
        }
      }
      ctx.fillStyle = p.far;
      x += w + 6;
      i++;
    }
  } else if (scene.horizon === 'shelves') {
    for (let row = 0; row < 3; row++) {
      const y = 70 + row * 128;
      ctx.fillRect(0, y + 96, PANEL_W, 10);
      let x = 8;
      let i = row * 31;
      while (x < PANEL_W - 16) {
        const w = 13 + ((scene.seed * (i + 7) * 29) % 16);
        const h = 62 + ((scene.seed * (i + 11) * 41) % 32);
        ctx.fillStyle = scene.bookColors[i % scene.bookColors.length];
        ctx.fillRect(x, y + 96 - h, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(x + 2, y + 96 - h + 8, w - 4, 3);
        x += w + 3;
        i++;
      }
      ctx.fillStyle = p.far;
    }
  } else if (scene.horizon === 'water') {
    ctx.fillStyle = p.far;
    ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const y = 348 + i * 8;
      const off = Math.sin(t * 0.0012 + i * 2.1) * 14;
      ctx.beginPath();
      ctx.moveTo((i * 97) % PANEL_W + off, y);
      ctx.lineTo((i * 97) % PANEL_W + 44 + off, y);
      ctx.stroke();
    }
  } else if (scene.horizon === 'wall') {
    ctx.fillStyle = p.far;
    ctx.fillRect(0, 392, PANEL_W, PANEL_H - 392);
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= PANEL_W; x += 56) line(ctx, x, 392, x, PANEL_H, 'rgba(0,0,0,0.12)', 2);
    line(ctx, 0, 392, PANEL_W, 392, 'rgba(0,0,0,0.25)', 3);
  } else if (scene.horizon === 'deep') {
    // Underwater light rays.
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = '#bff3ff';
    for (let i = 0; i < 5; i++) {
      const x = 40 + i * 118 + Math.sin(t * 0.0006 + i) * 10;
      tri(ctx, x, 0, x + 46, 0, x + 130, PANEL_H, '#bff3ff');
    }
    ctx.restore();
    ctx.fillStyle = p.far;
    ctx.beginPath();
    ctx.moveTo(0, 478);
    for (let x = 0; x <= PANEL_W; x += 35) ctx.lineTo(x, 472 - Math.sin(x * 0.02 + scene.seed) * 12);
    ctx.lineTo(PANEL_W, PANEL_H);
    ctx.lineTo(0, PANEL_H);
    ctx.closePath();
    ctx.fill();
  }

  // Ground wash at the foot of outdoor scenes.
  if (scene.horizon === 'hills' || scene.horizon === 'roofs') {
    ctx.fillStyle = p.ground;
    ctx.beginPath();
    ctx.moveTo(0, 452);
    for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 446 - Math.sin(x * 0.013 + scene.seed * 2) * 10);
    ctx.lineTo(PANEL_W, PANEL_H);
    ctx.lineTo(0, PANEL_H);
    ctx.closePath();
    ctx.fill();
  }
}

// ------------------------------------------------------------------
// Props. Each painter draws around the prop's anchor (x, y) at size s.
// `flip` mirrors the prop; mutations recolour, hide, resize, shift or
// flip a prop in the right-hand panel.
// ------------------------------------------------------------------
const PAINTERS = {
  tree(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(p.x - 5 * p.s, p.y - 52 * p.s, 10 * p.s, 56 * p.s);
    disc(ctx, p.x, p.y - 86 * p.s, 40 * p.s, p.c);
    disc(ctx, p.x - 30 * p.s, p.y - 62 * p.s, 27 * p.s, p.c);
    disc(ctx, p.x + 30 * p.s, p.y - 62 * p.s, 27 * p.s, p.c);
    disc(ctx, p.x - 12 * p.s, p.y - 96 * p.s, 7 * p.s, p.c2);
    disc(ctx, p.x + 18 * p.s, p.y - 74 * p.s, 7 * p.s, p.c2);
    disc(ctx, p.x + 2 * p.s, p.y - 58 * p.s, 7 * p.s, p.c2);
  },
  pine(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 24 * p.s);
    ctx.fillStyle = '#5d3f28';
    ctx.fillRect(p.x - 4 * p.s, p.y - 26 * p.s, 8 * p.s, 30 * p.s);
    tri(ctx, p.x - 34 * p.s, p.y - 18 * p.s, p.x, p.y - 74 * p.s, p.x + 34 * p.s, p.y - 18 * p.s, p.c);
    tri(ctx, p.x - 27 * p.s, p.y - 52 * p.s, p.x, p.y - 104 * p.s, p.x + 27 * p.s, p.y - 52 * p.s, p.c);
    tri(ctx, p.x - 19 * p.s, p.y - 84 * p.s, p.x, p.y - 130 * p.s, p.x + 19 * p.s, p.y - 84 * p.s, p.c);
    disc(ctx, p.x, p.y - 132 * p.s, 5 * p.s, p.c2);
  },
  house(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 56 * p.s);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 46 * p.s, p.y - 66 * p.s, 92 * p.s, 70 * p.s);
    tri(ctx, p.x - 56 * p.s, p.y - 64 * p.s, p.x, p.y - 112 * p.s, p.x + 56 * p.s, p.y - 64 * p.s, p.c2);
    ctx.fillStyle = '#7a4a2b';
    ctx.fillRect(p.x - 11 * p.s, p.y - 42 * p.s, 22 * p.s, 46 * p.s);
    disc(ctx, p.x + 6 * p.s, p.y - 20 * p.s, 2.6 * p.s, '#ffd166');
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(p.x - 36 * p.s, p.y - 54 * p.s, 18 * p.s, 18 * p.s);
    ctx.fillRect(p.x + 18 * p.s, p.y - 54 * p.s, 18 * p.s, 18 * p.s);
    ctx.strokeStyle = '#7a4a2b';
    ctx.lineWidth = 2.4 * p.s;
    ctx.strokeRect(p.x - 36 * p.s, p.y - 54 * p.s, 18 * p.s, 18 * p.s);
    ctx.strokeRect(p.x + 18 * p.s, p.y - 54 * p.s, 18 * p.s, 18 * p.s);
    ctx.fillStyle = '#8d8d99';
    ctx.fillRect(p.x + 26 * p.s, p.y - 104 * p.s, 13 * p.s, 26 * p.s);
  },
  lamp(ctx, p, t) {
    shadow(ctx, p.x, p.y + 4, 16 * p.s);
    line(ctx, p.x, p.y, p.x, p.y - 92 * p.s, '#2e3448', 5 * p.s);
    line(ctx, p.x, p.y - 92 * p.s, p.x + 20 * p.s, p.y - 92 * p.s, '#2e3448', 5 * p.s);
    const glow = 0.75 + 0.25 * Math.sin(t * 0.004 + p.x);
    ctx.save();
    ctx.globalAlpha = 0.28 * glow;
    disc(ctx, p.x + 24 * p.s, p.y - 82 * p.s, 30 * p.s, p.c);
    ctx.restore();
    disc(ctx, p.x + 24 * p.s, p.y - 82 * p.s, 10 * p.s, p.c);
    tri(ctx, p.x + 10 * p.s, p.y - 90 * p.s, p.x + 24 * p.s, p.y - 104 * p.s, p.x + 38 * p.s, p.y - 90 * p.s, '#2e3448');
  },
  boat(ctx, p, t) {
    const bob = Math.sin(t * 0.0016 + p.x * 0.05) * 3;
    shadow(ctx, p.x, p.y + 16 * p.s, 52 * p.s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.moveTo(p.x - 54 * p.s, p.y + bob);
    ctx.lineTo(p.x + 54 * p.s, p.y + bob);
    ctx.lineTo(p.x + 36 * p.s, p.y + 24 * p.s + bob);
    ctx.lineTo(p.x - 36 * p.s, p.y + 24 * p.s + bob);
    ctx.closePath();
    ctx.fill();
    line(ctx, p.x, p.y + bob, p.x, p.y - 76 * p.s + bob, '#6b4a2f', 4 * p.s);
    tri(ctx, p.x + 4 * p.s, p.y - 74 * p.s + bob, p.x + 4 * p.s, p.y - 8 * p.s + bob, p.x + 40 * p.s, p.y - 8 * p.s + bob, p.c2);
    tri(ctx, p.x - 4 * p.s, p.y - 64 * p.s + bob, p.x - 4 * p.s, p.y - 8 * p.s + bob, p.x - 30 * p.s, p.y - 8 * p.s + bob, '#f4f1e6');
    disc(ctx, p.x, p.y - 80 * p.s + bob, 5 * p.s, '#e4572e');
  },
  crate(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 28 * p.s, p.y - 52 * p.s, 56 * p.s, 56 * p.s);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3 * p.s;
    ctx.strokeRect(p.x - 28 * p.s, p.y - 52 * p.s, 56 * p.s, 56 * p.s);
    line(ctx, p.x - 28 * p.s, p.y - 52 * p.s, p.x + 28 * p.s, p.y + 4 * p.s, 'rgba(0,0,0,0.3)', 3 * p.s);
    line(ctx, p.x + 28 * p.s, p.y - 52 * p.s, p.x - 28 * p.s, p.y + 4 * p.s, 'rgba(0,0,0,0.3)', 3 * p.s);
    disc(ctx, p.x, p.y - 58 * p.s, 9 * p.s, p.c2);
    disc(ctx, p.x - 16 * p.s, p.y - 56 * p.s, 8 * p.s, p.c2);
    disc(ctx, p.x + 16 * p.s, p.y - 56 * p.s, 8 * p.s, p.c2);
  },
  barrel(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 24 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 22 * p.s, p.y - 58 * p.s, 44 * p.s, 62 * p.s, 12 * p.s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 4 * p.s;
    line(ctx, p.x - 22 * p.s, p.y - 44 * p.s, p.x + 22 * p.s, p.y - 44 * p.s, 'rgba(0,0,0,0.4)', 4 * p.s);
    line(ctx, p.x - 22 * p.s, p.y - 14 * p.s, p.x + 22 * p.s, p.y - 14 * p.s, 'rgba(0,0,0,0.4)', 4 * p.s);
    ctx.fillStyle = p.c2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 58 * p.s, 22 * p.s, 6 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  stall(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 62 * p.s);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(p.x - 52 * p.s, p.y - 44 * p.s, 104 * p.s, 48 * p.s);
    line(ctx, p.x - 48 * p.s, p.y - 44 * p.s, p.x - 48 * p.s, p.y - 96 * p.s, '#6b4a2f', 5 * p.s);
    line(ctx, p.x + 48 * p.s, p.y - 44 * p.s, p.x + 48 * p.s, p.y - 96 * p.s, '#6b4a2f', 5 * p.s);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f4f1e6' : p.c;
      const x = p.x - 60 * p.s + i * 20 * p.s;
      ctx.beginPath();
      ctx.moveTo(x, p.y - 96 * p.s);
      ctx.lineTo(x + 20 * p.s, p.y - 96 * p.s);
      ctx.lineTo(x + 16 * p.s, p.y - 74 * p.s);
      ctx.lineTo(x + 4 * p.s, p.y - 74 * p.s);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      disc(ctx, p.x - 36 * p.s + i * 18 * p.s, p.y - 52 * p.s, 8 * p.s, p.c2);
      disc(ctx, p.x - 27 * p.s + i * 18 * p.s, p.y - 62 * p.s, 7 * p.s, p.c2);
    }
  },
  flower(ctx, p) {
    line(ctx, p.x, p.y, p.x, p.y - 34 * p.s, '#3e7d44', 3.4 * p.s);
    disc(ctx, p.x - 8 * p.s, p.y - 16 * p.s, 6 * p.s, '#4c9953');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      disc(ctx, p.x + Math.cos(a) * 10 * p.s, p.y - 42 * p.s + Math.sin(a) * 10 * p.s, 8 * p.s, p.c);
    }
    disc(ctx, p.x, p.y - 42 * p.s, 6.5 * p.s, p.c2);
  },
  mushroom(ctx, p) {
    shadow(ctx, p.x, p.y + 3, 18 * p.s);
    ctx.fillStyle = '#f1e3c8';
    rr(ctx, p.x - 7 * p.s, p.y - 26 * p.s, 14 * p.s, 28 * p.s, 6 * p.s);
    ctx.fill();
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 24 * p.s, 24 * p.s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    disc(ctx, p.x - 10 * p.s, p.y - 36 * p.s, 4.5 * p.s, '#fff6e5');
    disc(ctx, p.x + 8 * p.s, p.y - 42 * p.s, 3.6 * p.s, '#fff6e5');
    disc(ctx, p.x + 14 * p.s, p.y - 30 * p.s, 3 * p.s, '#fff6e5');
  },
  tent(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 58 * p.s);
    tri(ctx, p.x - 58 * p.s, p.y, p.x, p.y - 84 * p.s, p.x + 58 * p.s, p.y, p.c);
    tri(ctx, p.x - 20 * p.s, p.y, p.x, p.y - 52 * p.s, p.x + 20 * p.s, p.y, '#2b2438');
    tri(ctx, p.x, p.y - 84 * p.s, p.x + 26 * p.s, p.y - 74 * p.s, p.x, p.y - 64 * p.s, p.c2);
    line(ctx, p.x, p.y - 84 * p.s, p.x, p.y - 64 * p.s, '#e8e2d0', 2.4 * p.s);
  },
  campfire(ctx, p, t) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    line(ctx, p.x - 24 * p.s, p.y, p.x + 24 * p.s, p.y - 8 * p.s, '#6b4a2f', 7 * p.s);
    line(ctx, p.x + 24 * p.s, p.y, p.x - 24 * p.s, p.y - 8 * p.s, '#7d5736', 7 * p.s);
    const flick = Math.sin(t * 0.012 + p.x) * 4;
    tri(ctx, p.x - 16 * p.s, p.y - 6 * p.s, p.x + flick, p.y - 52 * p.s, p.x + 16 * p.s, p.y - 6 * p.s, '#e4572e');
    tri(ctx, p.x - 9 * p.s, p.y - 6 * p.s, p.x - flick * 0.6, p.y - 38 * p.s, p.x + 9 * p.s, p.y - 6 * p.s, '#f2a03d');
    tri(ctx, p.x - 4.5 * p.s, p.y - 6 * p.s, p.x, p.y - 24 * p.s, p.x + 4.5 * p.s, p.y - 6 * p.s, '#ffd166');
    ctx.save();
    ctx.globalAlpha = 0.22;
    disc(ctx, p.x, p.y - 24 * p.s, 44 * p.s, '#ffb35c');
    ctx.restore();
  },
  sign(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 14 * p.s);
    line(ctx, p.x, p.y, p.x, p.y - 78 * p.s, '#6b4a2f', 6 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 6 * p.s, p.y - 104 * p.s, 64 * p.s, 30 * p.s, 5 * p.s);
    ctx.fill();
    tri(ctx, p.x + 58 * p.s, p.y - 104 * p.s, p.x + 76 * p.s, p.y - 89 * p.s, p.x + 58 * p.s, p.y - 74 * p.s, p.c);
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x + 6 * p.s, p.y - 95 * p.s, 38 * p.s, 5 * p.s);
    ctx.fillRect(p.x + 6 * p.s, p.y - 86 * p.s, 26 * p.s, 5 * p.s);
  },
  umbrella(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 40 * p.s);
    line(ctx, p.x, p.y, p.x, p.y - 78 * p.s, '#8a5a33', 4.4 * p.s);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4f1e6' : p.c;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 118 * p.s);
      ctx.arc(p.x, p.y - 76 * p.s, 56 * p.s, Math.PI + (i * Math.PI) / 5, Math.PI + ((i + 1) * Math.PI) / 5);
      ctx.closePath();
      ctx.fill();
    }
    disc(ctx, p.x, p.y - 120 * p.s, 4.5 * p.s, p.c2);
  },
  table(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 52 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 56 * p.s, p.y - 52 * p.s, 112 * p.s, 10 * p.s, 4 * p.s);
    ctx.fill();
    ctx.fillRect(p.x - 48 * p.s, p.y - 42 * p.s, 8 * p.s, 46 * p.s);
    ctx.fillRect(p.x + 40 * p.s, p.y - 42 * p.s, 8 * p.s, 46 * p.s);
    // a teapot and two cups ride on top
    disc(ctx, p.x - 24 * p.s, p.y - 64 * p.s, 13 * p.s, p.c2);
    tri(ctx, p.x - 36 * p.s, p.y - 66 * p.s, p.x - 48 * p.s, p.y - 72 * p.s, p.x - 34 * p.s, p.y - 56 * p.s, p.c2);
    disc(ctx, p.x - 24 * p.s, p.y - 78 * p.s, 4 * p.s, '#2e3448');
    ctx.fillStyle = '#f4f1e6';
    rr(ctx, p.x + 8 * p.s, p.y - 64 * p.s, 16 * p.s, 12 * p.s, 3 * p.s);
    ctx.fill();
    rr(ctx, p.x + 32 * p.s, p.y - 64 * p.s, 16 * p.s, 12 * p.s, 3 * p.s);
    ctx.fill();
  },
  chair(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 26 * p.s);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 22 * p.s, p.y - 96 * p.s, 8 * p.s, 58 * p.s);
    ctx.fillRect(p.x - 22 * p.s, p.y - 96 * p.s, 40 * p.s, 9 * p.s);
    ctx.fillRect(p.x - 22 * p.s, p.y - 74 * p.s, 40 * p.s, 8 * p.s);
    rr(ctx, p.x - 26 * p.s, p.y - 44 * p.s, 56 * p.s, 10 * p.s, 4 * p.s);
    ctx.fill();
    ctx.fillRect(p.x - 22 * p.s, p.y - 34 * p.s, 7 * p.s, 38 * p.s);
    ctx.fillRect(p.x + 20 * p.s, p.y - 34 * p.s, 7 * p.s, 38 * p.s);
    disc(ctx, p.x + 2 * p.s, p.y - 52 * p.s, 10 * p.s, p.c2);
  },
  shelf(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 54 * p.s);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(p.x - 54 * p.s, p.y - 118 * p.s, 108 * p.s, 122 * p.s);
    for (let row = 0; row < 3; row++) {
      const y = p.y - 108 * p.s + row * 38 * p.s;
      ctx.fillStyle = '#3d2c1e';
      ctx.fillRect(p.x - 46 * p.s, y, 92 * p.s, 30 * p.s);
      let x = p.x - 42 * p.s;
      let i = row * 7 + Math.floor(p.x);
      while (x < p.x + 36 * p.s) {
        const w = (8 + ((i * 37) % 7)) * p.s;
        const h = (20 + ((i * 53) % 9)) * p.s;
        ctx.fillStyle = [p.c, p.c2, '#e9c46a', '#7fb069', '#bc6c25'][i % 5];
        ctx.fillRect(x, y + 30 * p.s - h, w, h);
        x += w + 2.4 * p.s;
        i++;
      }
    }
  },
  clock(ctx, p, t) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.fillStyle = '#5d3f28';
    rr(ctx, p.x - 30 * p.s, p.y - 150 * p.s, 60 * p.s, 154 * p.s, 8 * p.s);
    ctx.fill();
    disc(ctx, p.x, p.y - 118 * p.s, 24 * p.s, '#fdf6d8');
    ring(ctx, p.x, p.y - 118 * p.s, 24 * p.s, p.c, 4 * p.s);
    const swing = Math.sin(t * 0.0022 + p.x) * 0.32;
    line(ctx, p.x, p.y - 118 * p.s, p.x + 13 * p.s, p.y - 128 * p.s, '#2e3448', 3.4 * p.s);
    line(ctx, p.x, p.y - 118 * p.s, p.x - 6 * p.s, p.y - 136 * p.s, '#2e3448', 3 * p.s);
    line(ctx, p.x, p.y - 88 * p.s, p.x + Math.sin(swing) * 34 * p.s, p.y - 34 * p.s, '#c9a227', 3 * p.s);
    disc(ctx, p.x + Math.sin(swing) * 36 * p.s, p.y - 30 * p.s, 9 * p.s, p.c2);
    disc(ctx, p.x, p.y - 156 * p.s, 7 * p.s, p.c);
  },
  window(ctx, p) {
    ctx.fillStyle = '#fdf6d8';
    rr(ctx, p.x - 42 * p.s, p.y - 120 * p.s, 84 * p.s, 104 * p.s, 40 * p.s);
    ctx.fill();
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 7 * p.s;
    rr(ctx, p.x - 42 * p.s, p.y - 120 * p.s, 84 * p.s, 104 * p.s, 40 * p.s);
    ctx.stroke();
    line(ctx, p.x, p.y - 120 * p.s, p.x, p.y - 16 * p.s, p.c, 5 * p.s);
    line(ctx, p.x - 42 * p.s, p.y - 68 * p.s, p.x + 42 * p.s, p.y - 68 * p.s, p.c, 5 * p.s);
    disc(ctx, p.x - 18 * p.s, p.y - 92 * p.s, 11 * p.s, p.c2);
    tri(ctx, p.x - 42 * p.s, p.y - 16 * p.s, p.x - 12 * p.s, p.y - 52 * p.s, p.x + 16 * p.s, p.y - 16 * p.s, '#7fb069');
    tri(ctx, p.x + 2 * p.s, p.y - 16 * p.s, p.x + 26 * p.s, p.y - 44 * p.s, p.x + 42 * p.s, p.y - 16 * p.s, '#588157');
  },
  train(ctx, p, t) {
    shadow(ctx, p.x, p.y + 8, 96 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 96 * p.s, p.y - 64 * p.s, 150 * p.s, 52 * p.s, 10 * p.s);
    ctx.fill();
    rr(ctx, p.x + 54 * p.s, p.y - 92 * p.s, 46 * p.s, 80 * p.s, 8 * p.s);
    ctx.fill();
    ctx.fillStyle = '#2e3448';
    ctx.fillRect(p.x + 62 * p.s, p.y - 84 * p.s, 30 * p.s, 26 * p.s);
    ctx.fillRect(p.x - 84 * p.s, p.y - 104 * p.s, 18 * p.s, 42 * p.s);
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 78 * p.s + i * 34 * p.s, p.y - 52 * p.s, 22 * p.s, 24 * p.s);
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x - 96 * p.s, p.y - 22 * p.s, 196 * p.s, 10 * p.s);
    for (const wx of [-70, -30, 16, 72]) {
      disc(ctx, p.x + wx * p.s, p.y + 2 * p.s, 13 * p.s, '#2e3448');
      disc(ctx, p.x + wx * p.s, p.y + 2 * p.s, 5 * p.s, '#c9ced6');
    }
    // steam puffs drift up and reset
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 0.00022 + i / 3) % 1);
      ctx.save();
      ctx.globalAlpha = 0.55 * (1 - ph);
      disc(ctx, p.x - 75 * p.s - ph * 26 * p.s, p.y - 112 * p.s - ph * 44 * p.s, (8 + ph * 13) * p.s, '#f4f6fb');
      ctx.restore();
    }
  },
  balloon(ctx, p, t) {
    const sway = Math.sin(t * 0.0014 + p.x * 0.07) * 5;
    ctx.save();
    ctx.translate(sway, 0);
    line(ctx, p.x, p.y, p.x, p.y - 58 * p.s, 'rgba(40,44,64,0.65)', 2 * p.s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y - 92 * p.s, 27 * p.s, 34 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(p.x - 9 * p.s, p.y - 104 * p.s, 8 * p.s, 14 * p.s, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    tri(ctx, p.x - 5 * p.s, p.y - 58 * p.s, p.x + 5 * p.s, p.y - 58 * p.s, p.x, p.y - 48 * p.s, p.c2);
    ctx.restore();
  },
  lantern(ctx, p, t) {
    const sway = Math.sin(t * 0.0018 + p.x * 0.09) * 4;
    line(ctx, p.x, p.y - 118 * p.s, p.x + sway, p.y - 84 * p.s, 'rgba(30,30,46,0.7)', 2.2 * p.s);
    ctx.save();
    ctx.globalAlpha = 0.3;
    disc(ctx, p.x + sway, p.y - 56 * p.s, 40 * p.s, p.c);
    ctx.restore();
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.ellipse(p.x + sway, p.y - 56 * p.s, 24 * p.s, 30 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2 * p.s;
    for (const off of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(p.x + sway + off * p.s * 0.4, p.y - 56 * p.s, Math.abs(24 - Math.abs(off)) * p.s * 0.72, 30 * p.s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x + sway - 10 * p.s, p.y - 90 * p.s, 20 * p.s, 7 * p.s);
    line(ctx, p.x + sway, p.y - 26 * p.s, p.x + sway, p.y - 8 * p.s, p.c2, 3.4 * p.s);
  },
  gear(ctx, p, t) {
    const rot = t * 0.00035 * (p.flip ? -1 : 1) + p.x;
    ctx.save();
    ctx.translate(p.x, p.y - 44 * p.s);
    ctx.rotate(rot);
    ctx.fillStyle = p.c;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      ctx.fillRect(-7 * p.s, -46 * p.s, 14 * p.s, 18 * p.s);
      ctx.restore();
    }
    disc(ctx, 0, 0, 34 * p.s, p.c);
    disc(ctx, 0, 0, 15 * p.s, p.c2);
    disc(ctx, 0, 0, 7 * p.s, '#2e3448');
    ctx.restore();
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
  },
  telescope(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 36 * p.s);
    line(ctx, p.x, p.y - 52 * p.s, p.x - 30 * p.s, p.y, '#4a4238', 5 * p.s);
    line(ctx, p.x, p.y - 52 * p.s, p.x + 30 * p.s, p.y, '#4a4238', 5 * p.s);
    line(ctx, p.x, p.y - 52 * p.s, p.x + 2 * p.s, p.y, '#4a4238', 5 * p.s);
    ctx.save();
    ctx.translate(p.x, p.y - 66 * p.s);
    ctx.rotate(-0.62);
    ctx.fillStyle = p.c;
    rr(ctx, -58 * p.s, -13 * p.s, 104 * p.s, 26 * p.s, 12 * p.s);
    ctx.fill();
    ctx.fillStyle = p.c2;
    rr(ctx, 34 * p.s, -16 * p.s, 20 * p.s, 32 * p.s, 6 * p.s);
    ctx.fill();
    ctx.fillStyle = '#9fd8ef';
    disc(ctx, 52 * p.s, 0, 11 * p.s, '#9fd8ef');
    ctx.fillStyle = '#2e3448';
    rr(ctx, -72 * p.s, -6 * p.s, 16 * p.s, 12 * p.s, 4 * p.s);
    ctx.fill();
    ctx.restore();
  },
  planet(ctx, p, t) {
    const bob = Math.sin(t * 0.001 + p.x) * 3;
    disc(ctx, p.x, p.y - 60 * p.s + bob, 34 * p.s, p.c);
    ctx.save();
    ctx.globalAlpha = 0.3;
    disc(ctx, p.x - 12 * p.s, p.y - 72 * p.s + bob, 12 * p.s, '#ffffff');
    ctx.restore();
    disc(ctx, p.x + 12 * p.s, p.y - 48 * p.s + bob, 7 * p.s, p.c2);
    disc(ctx, p.x - 6 * p.s, p.y - 42 * p.s + bob, 5 * p.s, p.c2);
    ctx.save();
    ctx.translate(p.x, p.y - 60 * p.s + bob);
    ctx.rotate(-0.32);
    ctx.strokeStyle = p.c2;
    ctx.lineWidth = 7 * p.s;
    ctx.beginPath();
    ctx.ellipse(0, 0, 58 * p.s, 15 * p.s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  },
  moon(ctx, p) {
    disc(ctx, p.x, p.y - 60 * p.s, 34 * p.s, p.c);
    disc(ctx, p.x + 16 * p.s, p.y - 70 * p.s, 29 * p.s, p.c2);
    disc(ctx, p.x - 30 * p.s, p.y - 96 * p.s, 4 * p.s, '#fdf6d8');
    disc(ctx, p.x + 38 * p.s, p.y - 34 * p.s, 3.4 * p.s, '#fdf6d8');
  },
  sun(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y - 62 * p.s);
    ctx.rotate(t * 0.00012);
    ctx.fillStyle = p.c2;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2);
      tri(ctx, -8 * p.s, -40 * p.s, 0, -60 * p.s, 8 * p.s, -40 * p.s, p.c2);
      ctx.restore();
    }
    ctx.restore();
    disc(ctx, p.x, p.y - 62 * p.s, 36 * p.s, p.c);
    disc(ctx, p.x - 11 * p.s, p.y - 68 * p.s, 4 * p.s, '#8a5a1d');
    disc(ctx, p.x + 11 * p.s, p.y - 68 * p.s, 4 * p.s, '#8a5a1d');
    ctx.beginPath();
    ctx.arc(p.x, p.y - 58 * p.s, 15 * p.s, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = '#8a5a1d';
    ctx.lineWidth = 3.4 * p.s;
    ctx.stroke();
  },
  cloud(ctx, p, t) {
    const drift = Math.sin(t * 0.0004 + p.x * 0.05) * 8;
    ctx.save();
    ctx.globalAlpha = 0.92;
    disc(ctx, p.x + drift, p.y - 40 * p.s, 26 * p.s, p.c);
    disc(ctx, p.x - 30 * p.s + drift, p.y - 30 * p.s, 19 * p.s, p.c);
    disc(ctx, p.x + 30 * p.s + drift, p.y - 30 * p.s, 20 * p.s, p.c);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 46 * p.s + drift, p.y - 38 * p.s, 92 * p.s, 24 * p.s, 12 * p.s);
    ctx.fill();
    ctx.restore();
    disc(ctx, p.x - 8 * p.s + drift, p.y - 42 * p.s, 3 * p.s, p.c2);
    disc(ctx, p.x + 10 * p.s + drift, p.y - 42 * p.s, 3 * p.s, p.c2);
  },
  fish(ctx, p, t) {
    const swim = Math.sin(t * 0.0022 + p.x * 0.06) * 4;
    ctx.save();
    ctx.translate(p.x + swim, p.y - 30 * p.s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34 * p.s, 17 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
    tri(ctx, -30 * p.s, 0, -52 * p.s, -17 * p.s, -52 * p.s, 17 * p.s, p.c2);
    tri(ctx, -2 * p.s, -14 * p.s, 10 * p.s, -28 * p.s, 16 * p.s, -12 * p.s, p.c2);
    disc(ctx, 20 * p.s, -4 * p.s, 4.2 * p.s, '#14202e');
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3.4 * p.s;
    ctx.beginPath();
    ctx.arc(8 * p.s, 0, 13 * p.s, -1.1, 1.1);
    ctx.stroke();
    ctx.restore();
  },
  coral(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.strokeStyle = p.c;
    ctx.lineCap = 'round';
    const branch = (x, y, len, ang, w, depth) => {
      if (depth === 0 || len < 6) {
        disc(ctx, x, y, w * 0.85, p.c2);
        return;
      }
      const nx = x + Math.cos(ang) * len;
      const ny = y + Math.sin(ang) * len;
      line(ctx, x, y, nx, ny, p.c, w);
      branch(nx, ny, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
      branch(nx, ny, len * 0.72, ang + 0.42, w * 0.72, depth - 1);
    };
    branch(p.x, p.y, 40 * p.s, -Math.PI / 2, 11 * p.s, 4);
  },
  shell(ctx, p) {
    shadow(ctx, p.x, p.y + 3, 24 * p.s);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30 * p.s, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.c2;
    ctx.lineWidth = 3 * p.s;
    for (let i = -2; i <= 2; i++) {
      line(ctx, p.x, p.y, p.x + i * 13 * p.s, p.y - (30 - Math.abs(i) * 6) * p.s, p.c2, 3 * p.s);
    }
    disc(ctx, p.x, p.y - 4 * p.s, 6 * p.s, '#fff6e5');
  },
  bottle(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 16 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 15 * p.s, p.y - 58 * p.s, 30 * p.s, 62 * p.s, 8 * p.s);
    ctx.fill();
    ctx.fillRect(p.x - 6 * p.s, p.y - 82 * p.s, 12 * p.s, 28 * p.s);
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x - 7 * p.s, p.y - 90 * p.s, 14 * p.s, 10 * p.s);
    ctx.fillStyle = '#fdf6d8';
    rr(ctx, p.x - 11 * p.s, p.y - 42 * p.s, 22 * p.s, 24 * p.s, 3 * p.s);
    ctx.fill();
    disc(ctx, p.x, p.y - 30 * p.s, 6 * p.s, p.c);
  },
  pot(ctx, p, t) {
    shadow(ctx, p.x, p.y + 4, 32 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 34 * p.s, p.y - 52 * p.s, 68 * p.s, 54 * p.s, 12 * p.s);
    ctx.fill();
    ctx.fillStyle = p.c2;
    rr(ctx, p.x - 38 * p.s, p.y - 60 * p.s, 76 * p.s, 12 * p.s, 6 * p.s);
    ctx.fill();
    disc(ctx, p.x, p.y - 66 * p.s, 6 * p.s, '#2e3448');
    for (let i = 0; i < 2; i++) {
      const ph = ((t * 0.0003 + i * 0.5) % 1);
      ctx.save();
      ctx.globalAlpha = 0.5 * (1 - ph);
      disc(ctx, p.x - 14 * p.s + i * 28 * p.s + Math.sin(ph * 9) * 5, p.y - 76 * p.s - ph * 34 * p.s, (5 + ph * 7) * p.s, '#ffffff');
      ctx.restore();
    }
  },
  plant(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 24 * p.s);
    ctx.fillStyle = p.c2;
    ctx.beginPath();
    ctx.moveTo(p.x - 24 * p.s, p.y - 40 * p.s);
    ctx.lineTo(p.x + 24 * p.s, p.y - 40 * p.s);
    ctx.lineTo(p.x + 16 * p.s, p.y);
    ctx.lineTo(p.x - 16 * p.s, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(p.x - 27 * p.s, p.y - 48 * p.s, 54 * p.s, 10 * p.s);
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(p.x, p.y - 46 * p.s);
      ctx.rotate(i * 0.42);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, -30 * p.s, 9 * p.s, 32 * p.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
  book(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 30 * p.s, p.y - 78 * p.s, 60 * p.s, 80 * p.s, 6 * p.s);
    ctx.fill();
    ctx.fillStyle = '#fdf6d8';
    ctx.fillRect(p.x - 22 * p.s, p.y - 70 * p.s, 44 * p.s, 64 * p.s);
    ctx.strokeStyle = 'rgba(60,50,40,0.55)';
    ctx.lineWidth = 2.6 * p.s;
    for (let i = 0; i < 4; i++) {
      line(ctx, p.x - 16 * p.s, p.y - (58 - i * 13) * p.s, p.x + 16 * p.s, p.y - (58 - i * 13) * p.s, 'rgba(60,50,40,0.55)', 2.6 * p.s);
    }
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x + 12 * p.s, p.y - 78 * p.s, 9 * p.s, 34 * p.s);
    tri(ctx, p.x + 12 * p.s, p.y - 44 * p.s, p.x + 16.5 * p.s, p.y - 52 * p.s, p.x + 21 * p.s, p.y - 44 * p.s, p.c2);
  },
  fence(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 58 * p.s);
    ctx.fillStyle = p.c;
    for (let i = 0; i < 6; i++) {
      const x = p.x - 55 * p.s + i * 22 * p.s;
      ctx.fillRect(x, p.y - 62 * p.s, 13 * p.s, 66 * p.s);
      tri(ctx, x, p.y - 62 * p.s, x + 6.5 * p.s, p.y - 76 * p.s, x + 13 * p.s, p.y - 62 * p.s, p.c);
    }
    ctx.fillStyle = p.c2;
    ctx.fillRect(p.x - 60 * p.s, p.y - 48 * p.s, 120 * p.s, 8 * p.s);
    ctx.fillRect(p.x - 60 * p.s, p.y - 22 * p.s, 120 * p.s, 8 * p.s);
  },
  kite(ctx, p, t) {
    const sway = Math.sin(t * 0.0016 + p.x) * 7;
    ctx.save();
    ctx.translate(sway, Math.cos(t * 0.0013 + p.x) * 4);
    ctx.strokeStyle = 'rgba(40,44,64,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 30 * p.s);
    ctx.quadraticCurveTo(p.x - 26 * p.s, p.y + 26 * p.s, p.x - 8 * p.s, p.y + 66 * p.s);
    ctx.stroke();
    tri(ctx, p.x, p.y - 96 * p.s, p.x - 36 * p.s, p.y - 52 * p.s, p.x, p.y - 52 * p.s, p.c);
    tri(ctx, p.x, p.y - 96 * p.s, p.x + 36 * p.s, p.y - 52 * p.s, p.x, p.y - 52 * p.s, p.c2);
    tri(ctx, p.x - 36 * p.s, p.y - 52 * p.s, p.x, p.y - 8 * p.s, p.x, p.y - 52 * p.s, p.c2);
    tri(ctx, p.x + 36 * p.s, p.y - 52 * p.s, p.x, p.y - 8 * p.s, p.x, p.y - 52 * p.s, p.c);
    for (let i = 0; i < 3; i++) {
      const y = p.y + (6 + i * 20) * p.s;
      tri(ctx, p.x - 14 * p.s - i * 3, y, p.x + 2 * p.s, y + 7 * p.s, p.x - 12 * p.s, y + 14 * p.s, i % 2 ? p.c : p.c2);
    }
    ctx.restore();
  },
  bench(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 56 * p.s);
    ctx.fillStyle = p.c;
    ctx.fillRect(p.x - 56 * p.s, p.y - 74 * p.s, 112 * p.s, 10 * p.s);
    ctx.fillRect(p.x - 56 * p.s, p.y - 54 * p.s, 112 * p.s, 10 * p.s);
    rr(ctx, p.x - 60 * p.s, p.y - 34 * p.s, 120 * p.s, 11 * p.s, 4 * p.s);
    ctx.fill();
    ctx.fillStyle = '#2e3448';
    ctx.fillRect(p.x - 50 * p.s, p.y - 84 * p.s, 8 * p.s, 88 * p.s);
    ctx.fillRect(p.x + 42 * p.s, p.y - 84 * p.s, 8 * p.s, 88 * p.s);
    disc(ctx, p.x + 18 * p.s, p.y - 46 * p.s, 11 * p.s, p.c2);
  },
  cart(ctx, p) {
    shadow(ctx, p.x, p.y + 8, 56 * p.s);
    ctx.fillStyle = p.c;
    rr(ctx, p.x - 54 * p.s, p.y - 66 * p.s, 108 * p.s, 44 * p.s, 8 * p.s);
    ctx.fill();
    ctx.fillStyle = p.c2;
    for (let i = 0; i < 4; i++) disc(ctx, p.x - 36 * p.s + i * 24 * p.s, p.y - 72 * p.s, 12 * p.s, p.c2);
    line(ctx, p.x + 54 * p.s, p.y - 52 * p.s, p.x + 82 * p.s, p.y - 76 * p.s, '#6b4a2f', 5 * p.s);
    disc(ctx, p.x - 32 * p.s, p.y - 8 * p.s, 15 * p.s, '#2e3448');
    disc(ctx, p.x + 32 * p.s, p.y - 8 * p.s, 15 * p.s, '#2e3448');
    disc(ctx, p.x - 32 * p.s, p.y - 8 * p.s, 6 * p.s, '#c9ced6');
    disc(ctx, p.x + 32 * p.s, p.y - 8 * p.s, 6 * p.s, '#c9ced6');
  },
  rocket(ctx, p, t) {
    const bob = Math.sin(t * 0.0014 + p.x) * 4;
    ctx.save();
    ctx.translate(p.x, p.y - 70 * p.s + bob);
    ctx.rotate(0.5);
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.ellipse(0, 0, 24 * p.s, 52 * p.s, 0, 0, Math.PI * 2);
    ctx.fill();
    tri(ctx, -22 * p.s, 26 * p.s, -46 * p.s, 58 * p.s, -12 * p.s, 48 * p.s, p.c2);
    tri(ctx, 22 * p.s, 26 * p.s, 46 * p.s, 58 * p.s, 12 * p.s, 48 * p.s, p.c2);
    disc(ctx, 0, -14 * p.s, 13 * p.s, '#9fd8ef');
    ring(ctx, 0, -14 * p.s, 13 * p.s, '#2e3448', 3.4 * p.s);
    tri(ctx, -11 * p.s, 50 * p.s, 0, 84 * p.s + Math.sin(t * 0.02) * 6, 11 * p.s, 50 * p.s, '#f2a03d');
    ctx.restore();
  },
  anchor(ctx, p) {
    shadow(ctx, p.x, p.y + 4, 30 * p.s);
    ctx.strokeStyle = p.c;
    ctx.lineCap = 'round';
    ring(ctx, p.x, p.y - 96 * p.s, 11 * p.s, p.c, 6 * p.s);
    line(ctx, p.x, p.y - 86 * p.s, p.x, p.y - 8 * p.s, p.c, 8 * p.s);
    line(ctx, p.x - 30 * p.s, p.y - 70 * p.s, p.x + 30 * p.s, p.y - 70 * p.s, p.c, 7 * p.s);
    ctx.beginPath();
    ctx.arc(p.x, p.y - 44 * p.s, 38 * p.s, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = p.c;
    ctx.lineWidth = 8 * p.s;
    ctx.stroke();
    tri(ctx, p.x - 44 * p.s, p.y - 30 * p.s, p.x - 28 * p.s, p.y - 52 * p.s, p.x - 20 * p.s, p.y - 24 * p.s, p.c2);
    tri(ctx, p.x + 44 * p.s, p.y - 30 * p.s, p.x + 28 * p.s, p.y - 52 * p.s, p.x + 20 * p.s, p.y - 24 * p.s, p.c2);
  },
  lighthouse(ctx, p, t) {
    shadow(ctx, p.x, p.y + 4, 34 * p.s);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f4f1e6' : p.c;
      const wTop = (30 - i * 3.4) * p.s;
      const wBot = (34 - i * 3.4) * p.s;
      const yTop = p.y - (118 - i * 30) * p.s;
      ctx.beginPath();
      ctx.moveTo(p.x - wTop / 2, yTop);
      ctx.lineTo(p.x + wTop / 2, yTop);
      ctx.lineTo(p.x + wBot / 2, yTop + 30 * p.s);
      ctx.lineTo(p.x - wBot / 2, yTop + 30 * p.s);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#2e3448';
    ctx.fillRect(p.x - 16 * p.s, p.y - 140 * p.s, 32 * p.s, 24 * p.s);
    disc(ctx, p.x, p.y - 128 * p.s, 9 * p.s, '#ffd166');
    tri(ctx, p.x - 20 * p.s, p.y - 140 * p.s, p.x, p.y - 162 * p.s, p.x + 20 * p.s, p.y - 140 * p.s, p.c2);
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.08 * Math.sin(t * 0.002);
    tri(ctx, p.x + 10 * p.s, p.y - 128 * p.s, p.x + 150 * p.s, p.y - 168 * p.s, p.x + 150 * p.s, p.y - 88 * p.s, '#ffe9a8');
    ctx.restore();
  },
};

export function drawProp(ctx, prop, t) {
  const painter = PAINTERS[prop.kind];
  if (!painter) return;
  ctx.save();
  if (prop.flip) {
    ctx.translate(prop.x * 2, 0);
    ctx.scale(-1, 1);
  }
  painter(ctx, prop, t);
  ctx.restore();
}

export const PROP_KINDS = Object.keys(PAINTERS);

// ------------------------------------------------------------------
// The living difference: a small creature that wanders the right-hand
// panel trailing sparks, while the left panel keeps only its empty
// perch. Clicking either the creature or the perch counts.
// ------------------------------------------------------------------
export function drawPerch(ctx, x, y, kind) {
  ctx.save();
  ctx.globalAlpha = 0.85;
  if (kind === 'fish') {
    ring(ctx, x, y, 16, 'rgba(255,255,255,0.5)', 2.4);
    ring(ctx, x, y, 9, 'rgba(255,255,255,0.4)', 2);
  } else {
    line(ctx, x - 26, y + 14, x + 26, y + 10, '#6b4a2f', 5);
    line(ctx, x + 6, y + 12, x + 22, y - 2, '#6b4a2f', 3.4);
    disc(ctx, x - 14, y + 6, 5, '#7fb069');
    disc(ctx, x + 18, y + 4, 4.4, '#7fb069');
  }
  ctx.restore();
}

export function drawCreature(ctx, kind, x, y, t, heading) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(t * 0.02) * 0.55;
  if (kind === 'gull') {
    ctx.scale(heading >= 0 ? 1 : -1, 1);
    ctx.fillStyle = '#f7f9fc';
    ctx.beginPath();
    ctx.ellipse(0, 0, 21, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, 19, -6, 8, '#f7f9fc');
    tri(ctx, 26, -7, 38, -4, 26, -1, '#f2a03d');
    disc(ctx, 21, -8, 2.2, '#14202e');
    ctx.save();
    ctx.rotate(-flap);
    ctx.fillStyle = '#dbe4f0';
    ctx.beginPath();
    ctx.ellipse(-4, -12, 20, 6.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    tri(ctx, -20, 0, -34, -7, -32, 6, '#c3d2e6');
  } else if (kind === 'cat') {
    ctx.scale(heading >= 0 ? 1 : -1, 1);
    const step = Math.sin(t * 0.016) * 5;
    ctx.fillStyle = '#f2a03d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, 20, -9, 11, '#f2a03d');
    tri(ctx, 12, -17, 15, -27, 19, -18, '#f2a03d');
    tri(ctx, 22, -18, 27, -27, 29, -16, '#f2a03d');
    disc(ctx, 23, -10, 2.2, '#14202e');
    ctx.strokeStyle = '#f2a03d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, -4);
    ctx.quadraticCurveTo(-34, -16, -30, -30 + Math.sin(t * 0.008) * 5);
    ctx.stroke();
    line(ctx, -13, 9, -13 + step, 19, '#e08a24', 5);
    line(ctx, 13, 9, 13 - step, 19, '#e08a24', 5);
    ctx.fillStyle = 'rgba(160,90,20,0.55)';
    ctx.fillRect(-8, -11, 4.6, 12);
    ctx.fillRect(2, -12, 4.6, 12);
  } else if (kind === 'butterfly') {
    const w = 0.35 + Math.abs(Math.sin(t * 0.018)) * 0.85;
    ctx.save();
    ctx.scale(w, 1);
    ctx.fillStyle = '#b388eb';
    ctx.beginPath();
    ctx.ellipse(-15, -9, 16, 10, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-13, 9, 13, 8, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7b2d9';
    ctx.beginPath();
    ctx.ellipse(15, -9, 16, 10, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13, 9, 13, 8, -0.6, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, -16, -10, 3.6, '#fff3b0');
    disc(ctx, 16, -10, 3.6, '#fff3b0');
    ctx.restore();
    ctx.fillStyle = '#3a2e4f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, 0, -16, 5, '#3a2e4f');
  } else if (kind === 'fish') {
    ctx.scale(heading >= 0 ? 1 : -1, 1);
    const wig = Math.sin(t * 0.014) * 0.3;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(-21, 0);
    ctx.rotate(wig);
    tri(ctx, 0, 0, -18, -13, -18, 13, '#f2a03d');
    ctx.restore();
    tri(ctx, -2, -11, 8, -22, 13, -9, '#f2a03d');
    disc(ctx, 14, -3, 3.2, '#14202e');
    ctx.strokeStyle = 'rgba(200,120,20,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(5, 0, 10, -1.1, 1.1);
    ctx.stroke();
  } else if (kind === 'owl') {
    ctx.fillStyle = '#8a6242';
    ctx.beginPath();
    ctx.ellipse(0, 2, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    tri(ctx, -15, -14, -9, -26, -3, -15, '#8a6242');
    tri(ctx, 15, -14, 9, -26, 3, -15, '#8a6242');
    disc(ctx, -7, -8, 7.5, '#fdf6d8');
    disc(ctx, 7, -8, 7.5, '#fdf6d8');
    const look = Math.sin(t * 0.003) * 2.4;
    disc(ctx, -7 + look, -8, 3.4, '#14202e');
    disc(ctx, 7 + look, -8, 3.4, '#14202e');
    tri(ctx, -3.4, -1, 3.4, -1, 0, 4.6, '#f2a03d');
    ctx.save();
    ctx.rotate(flap * 0.5);
    ctx.fillStyle = '#75522f';
    ctx.beginPath();
    ctx.ellipse(-18, 4, 7, 15, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(-flap * 0.5);
    ctx.fillStyle = '#75522f';
    ctx.beginPath();
    ctx.ellipse(18, 4, 7, 15, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (kind === 'firefly') {
    const pulse = 0.6 + 0.4 * Math.sin(t * 0.01);
    ctx.save();
    ctx.globalAlpha = 0.4 * pulse;
    disc(ctx, 0, 0, 30, '#ffe97a');
    ctx.restore();
    ctx.fillStyle = '#4a4238';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 13, 0.5, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, 3, 8, 6.5, '#ffe97a');
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#eaf6ff';
    ctx.beginPath();
    ctx.ellipse(-11, -8, 13, 5.5, -0.7 - flap * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(11, -8, 13, 5.5, 0.7 + flap * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Foreground dressing, painted over the props: identical in both
// panels, so it deepens the picture without ever being a difference.
export function drawForeground(ctx, scene, t) {
  let seed = scene.seed * 6151 + 29;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  if (scene.horizon === 'hills' || scene.horizon === 'roofs') {
    // grass tufts and pebbles along the foot of the scene
    for (let i = 0; i < 46; i++) {
      const x = rnd() * PANEL_W;
      const y = 500 + rnd() * 38;
      const h = 12 + rnd() * 16;
      const sway = Math.sin(t * 0.0016 + i * 1.9) * 2.4;
      ctx.strokeStyle = scene.horizon === 'hills' ? 'rgba(46,106,79,0.85)' : 'rgba(90,70,90,0.8)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (const lean of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean + sway, y - h);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = rnd() * PANEL_W;
      const y = 512 + rnd() * 24;
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#2b2f42';
      ctx.beginPath();
      ctx.ellipse(x, y, 7 + rnd() * 8, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (scene.horizon === 'deep' || scene.horizon === 'water') {
    // rising bubbles / drifting motes
    for (let i = 0; i < 30; i++) {
      const x = (rnd() * PANEL_W + Math.sin(t * 0.0008 + i * 2.7) * 10 + PANEL_W) % PANEL_W;
      const rise = ((t * 0.012 * (0.5 + rnd())) + i * 61) % (PANEL_H + 40);
      const y = PANEL_H + 20 - rise;
      ctx.save();
      ctx.globalAlpha = 0.4;
      ring(ctx, x, y, 2.4 + rnd() * 3.6, 'rgba(230,250,255,0.9)', 1.6);
      ctx.restore();
    }
  } else {
    // indoor dust motes in the light
    for (let i = 0; i < 34; i++) {
      const x = (rnd() * PANEL_W + t * 0.004 * (0.4 + rnd())) % PANEL_W;
      const y = rnd() * PANEL_H + Math.sin(t * 0.0009 + i * 2.2) * 9;
      ctx.save();
      ctx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(t * 0.0013 + i));
      disc(ctx, x, y, 1.9, '#ffe9a8');
      ctx.restore();
    }
  }
  // a gentle vignette seats the picture in its frame
  const vig = ctx.createRadialGradient(
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
    PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86,
  );
  vig.addColorStop(0, 'rgba(8,10,22,0)');
  vig.addColorStop(1, 'rgba(8,10,22,0.26)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}
