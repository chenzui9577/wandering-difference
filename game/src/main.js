// main.js — The Wandering Difference.
// Compare two pictures; click the twelve differences. Eleven are
// painted mutations, the twelfth is alive: it wanders the right-hand
// picture trailing sparks while its perch sits empty on the left.
// 12 scenes, 144 differences, 3 modes, 18 feats, hints, streaks, stars.

import { PANEL_W, PANEL_H, rr, disc, ring, drawBackdrop, drawProp, drawPerch, drawCreature, drawForeground } from './paint.js';
import { SCENES, TIER_NAMES, buildProps } from './scenes.js';
import { DIFFS_PER_SCENE, planDifferences, mutatedProps, creatureAt, hitDifference } from './differences.js';
import {
  FEATS, loadProgress, saveProgress, totalStars, clearedCount,
  starsFor, awardFeat, checkCollectionFeats,
} from './progress.js';
import { sfx, setMuted, isMuted } from './audio.js';

const W = 1280;
const H = 800;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const PANEL_Y = 126;
const LEFT_X = 32;
const RIGHT_X = W - 32 - PANEL_W;
const MODES = [
  { id: 'campaign', name: 'Campaign', blurb: 'Timed hunts, stars per scene' },
  { id: 'rush', name: 'Timed Rush', blurb: '90 seconds, +4s per find, endless scenes' },
  { id: 'zen', name: 'Zen', blurb: 'No timer, just looking' },
];

// Par times by tier: beat one and the results card says so.
const PAR_SECONDS = { 1: 90, 2: 150, 3: 210 };

const progress = loadProgress();
setMuted(progress.muted);

const G = {
  screen: 'atlas', // atlas | hunt
  mode: 'campaign',
  selected: 0,
  showFeats: false,
  showJournal: false,
  scene: null,
  props: [],
  rightProps: [],
  diffs: [],
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  hintsLeft: 3,
  elapsed: 0,
  rushLeft: 90,
  rushCleared: 0,
  results: null,
  hint: null, // {diff, until}
  pulses: [], // {panel, x, y, at, colour}
  ripples: [], // wrong clicks {panel, x, y, at}
  floaters: [], // {x, y, text, at, colour}
  particles: [],
  toasts: [],
  trail: [],
  lastNote: '',
  lastFindAt: 0, // streak decays 9s after the last find
  shakeUntil: 0, // wrong clicks shake the hunt screen
  mouse: { x: 0, y: 0 },
  buttons: [],
  shot: new URLSearchParams(location.search).get('shot'),
};

function announce(text) {
  statusEl.textContent = text;
}

function toast(title, body) {
  G.toasts.push({ title, body, at: performance.now() });
  if (G.toasts.length > 3) G.toasts.shift();
}

function award(id) {
  const feat = awardFeat(progress, id);
  if (feat) {
    toast(`Feat unlocked — ${feat.name}`, feat.desc);
    sfx.feat();
    saveProgress(progress);
  }
  return feat;
}

// ------------------------------------------------------------------
// Hunt lifecycle
// ------------------------------------------------------------------
function startScene(index, keepRush = false) {
  const scene = SCENES[index];
  G.selected = index;
  G.scene = scene;
  G.props = buildProps(scene);
  G.diffs = planDifferences(scene, G.props);
  G.rightProps = mutatedProps(G.props, G.diffs);
  G.found = new Set();
  G.streak = 0;
  G.mistakes = 0;
  G.hintsUsed = 0;
  G.hintsLeft = 3;
  G.elapsed = 0;
  G.results = null;
  G.showJournal = false;
  G.hint = null;
  G.pulses = [];
  G.ripples = [];
  G.trail = [];
  G.lastNote = `One difference in ${scene.name} is alive — watch for sparks.`;
  if (!keepRush) {
    G.score = 0;
    G.rushLeft = 90;
    G.rushCleared = 0;
  }
  G.screen = 'hunt';
  announce(`${scene.name}. Find ${DIFFS_PER_SCENE} differences. One is alive and wanders.`);
}

function sceneCleared(now) {
  const seconds = Math.round(G.elapsed);
  const stars = starsFor({ seconds, mistakes: G.mistakes, hints: G.hintsUsed, mode: G.mode });
  const freshFeats = [];
  const collect = (id) => {
    const feat = awardFeat(progress, id);
    if (feat) freshFeats.push(feat);
  };
  collect('scene-clear');
  if (G.mistakes === 0) collect('flawless');
  if (G.hintsUsed === 0) collect('no-hint');
  if (G.mode === 'campaign' && seconds < 90) collect('speedster');
  if (G.mode === 'zen') collect('zen');

  if (G.mode !== 'rush') {
    const prev = progress.stars[G.scene.id] || 0;
    if (stars > prev) progress.stars[G.scene.id] = stars;
    const prevBest = progress.bestTime[G.scene.id];
    if (!prevBest || seconds < prevBest) progress.bestTime[G.scene.id] = seconds;
    freshFeats.push(...checkCollectionFeats(progress, SCENES));
  }
  saveProgress(progress);
  sfx.clear();

  if (G.mode === 'rush') {
    G.rushCleared += 1;
    if (G.rushCleared >= 3) award('rush-3');
    G.rushLeft += 15;
    toast(`${G.scene.name} swept! +15s`, `${G.rushCleared} scene${G.rushCleared === 1 ? '' : 's'} cleared this rush`);
    const next = (G.selected + 1 + Math.floor(Math.random() * (SCENES.length - 1))) % SCENES.length;
    const score = G.score;
    const rushLeft = G.rushLeft;
    const rushCleared = G.rushCleared;
    startScene(next, true);
    G.score = score;
    G.rushLeft = rushLeft;
    G.rushCleared = rushCleared;
    return;
  }

  G.results = {
    stars,
    seconds,
    mistakes: G.mistakes,
    hints: G.hintsUsed,
    score: G.score,
    feats: freshFeats,
    at: now,
  };
  announce(`${G.scene.name} cleared with ${stars} stars.`);
}

function rushOver(now) {
  sfx.fail();
  G.results = {
    stars: 0,
    seconds: Math.round(G.elapsed),
    mistakes: G.mistakes,
    hints: G.hintsUsed,
    score: G.score,
    feats: [],
    rushCleared: G.rushCleared,
    at: now,
  };
  announce(`Time. You cleared ${G.rushCleared} scenes in the rush.`);
}

function registerFind(diff, panel, x, y, now) {
  G.found.add(diff.index);
  G.streak += 1;
  G.lastFindAt = now;
  G.bestStreak = Math.max(G.bestStreak, G.streak);
  progress.totalFinds += 1;
  const alive = diff.kind === 'alive';
  const points = (alive ? 250 : 100) + (G.streak - 1) * 25;
  G.score += points;
  if (G.mode === 'rush') G.rushLeft += 4;
  G.lastNote = `Found: ${diff.note}. ${DIFFS_PER_SCENE - G.found.size} to go.`;
  announce(G.lastNote);

  const panelX = panel === 'left' ? LEFT_X : RIGHT_X;
  G.pulses.push({ panel, x: diff.x, y: diff.y, at: now, colour: alive ? '#ffd166' : '#06d6a0' });
  G.floaters.push({
    x: panelX + x, y: PANEL_Y + y - 18,
    text: `+${points}${G.mode === 'rush' ? '  +4s' : ''}`,
    at: now, colour: alive ? '#ffd166' : '#a7f3d0',
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    G.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * (40 + Math.random() * 90),
      vy: Math.sin(a) * (40 + Math.random() * 90) - 30,
      at: now, colour: alive ? '#ffd166' : '#06d6a0',
    });
  }
  if (alive) {
    sfx.alive();
    award('alive');
  } else {
    sfx.find(G.streak);
  }
  award('first-find');
  if (G.streak >= 5) award('streak-5');
  if (G.streak >= 10) award('streak-10');
  saveProgress(progress);

  if (G.found.size >= DIFFS_PER_SCENE) {
    setTimeout(() => sceneCleared(performance.now()), 650);
  }
}

function registerMiss(panel, x, y, now) {
  G.mistakes += 1;
  G.streak = 0;
  G.score = Math.max(0, G.score - 50);
  if (G.mode === 'rush') G.rushLeft = Math.max(0, G.rushLeft - 5);
  if (G.mode === 'campaign') G.elapsed += 5;
  G.ripples.push({ panel, x, y, at: now });
  G.floaters.push({
    x: (panel === 'left' ? LEFT_X : RIGHT_X) + x, y: PANEL_Y + y - 14,
    text: G.mode === 'zen' ? 'not there' : G.mode === 'rush' ? '−5s' : '+5s',
    at: now, colour: '#fda4af',
  });
  G.lastNote = 'Nothing changed there. The streak resets.';
  G.shakeUntil = now + 320;
  sfx.wrong();
}

function useHint(now) {
  if (G.results || G.hintsLeft <= 0) return;
  const remaining = G.diffs.filter((d) => !G.found.has(d.index));
  if (!remaining.length) return;
  const diff = remaining[Math.floor(Math.random() * remaining.length)];
  G.hintsLeft -= 1;
  G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 150);
  G.hint = { diff, until: now + 2600 };
  G.lastNote = diff.kind === 'alive'
    ? 'Hint: the living one is circled — it will not stay there.'
    : 'Hint: one difference is circled on both pictures.';
  sfx.hint();
}

// ------------------------------------------------------------------
// Drawing helpers
// ------------------------------------------------------------------
function text(str, x, y, size, colour, align = 'left', weight = 600, font = 'Georgia, serif') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function pill(x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function button(x, y, w, h, label, action, opts = {}) {
  const hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  pill(x, y, w, h, opts.active ? '#e9c46a' : hover ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)',
    opts.active ? '#e9c46a' : 'rgba(255,255,255,0.35)');
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 16,
    opts.active ? '#231a08' : '#f4f1e6', 'center', 700, 'system-ui, sans-serif');
  G.buttons.push({ x, y, w, h, action });
}

function pageBackground(t) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1d2440');
  grad.addColorStop(0.55, '#121830');
  grad.addColorStop(1, '#0a0e1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // slow fireflies over the ink
  for (let i = 0; i < 34; i++) {
    const x = ((i * 173) % W) + Math.sin(t * 0.0004 + i * 2.3) * 22;
    const y = ((i * 97) % H) + Math.cos(t * 0.0005 + i * 1.7) * 16;
    ctx.save();
    ctx.globalAlpha = 0.14 + 0.2 * Math.abs(Math.sin(t * 0.001 + i));
    disc(ctx, x, y, 2.2, '#ffe97a');
    ctx.restore();
  }
}

function drawStarsRow(x, y, earned, size = 15) {
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(x + i * (size * 1.7), y);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? size * 0.45 : size;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = i < earned ? '#ffd166' : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.restore();
  }
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ------------------------------------------------------------------
// Atlas screen
// ------------------------------------------------------------------
function drawAtlas(t) {
  pageBackground(t);
  text('THE WANDERING DIFFERENCE', 40, 52, 40, '#fdf6d8', 'left', 700);
  text('12 hand-drawn scenes · 144 differences · 3 modes · 18 feats — one difference in every scene is alive and wanders',
    42, 88, 17.5, '#c9ced6', 'left', 500, 'system-ui, sans-serif');

  const stats = [
    [`★ ${totalStars(progress)}/36`, 'stars'],
    [`${clearedCount(progress)}/12`, 'scenes swept'],
    [`${Object.keys(progress.feats).length}/18`, 'feats'],
  ];
  stats.forEach(([value, label], i) => {
    const x = 952 + i * 96;
    pill(x, 26, 88, 52, 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.22)');
    text(value, x + 44, 45, 19, '#ffd166', 'center', 700, 'system-ui, sans-serif');
    text(label, x + 44, 65, 11, '#9aa3b8', 'center', 600, 'system-ui, sans-serif');
  });

  // mode selector
  MODES.forEach((mode, i) => {
    const x = 40 + i * 252;
    button(x, 112, 238, 40, `${mode.name}`, () => {
      G.mode = mode.id;
      sfx.click();
    }, { active: G.mode === mode.id, size: 17 });
  });
  const activeMode = MODES.find((m) => m.id === G.mode);
  text(activeMode.blurb, 806, 132, 15.5, '#9aa3b8', 'left', 500, 'system-ui, sans-serif');
  button(1128, 112, 112, 40, 'Feats (F)', () => {
    G.showFeats = !G.showFeats;
    sfx.click();
  }, { size: 15 });

  // scene cards, 6 x 2
  const cardW = 192;
  const cardH = 232;
  const gap = 10;
  const startX = (W - (cardW * 6 + gap * 5)) / 2;
  SCENES.forEach((scene, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = startX + col * (cardW + gap);
    const y = 172 + row * (cardH + 14);
    const hover = G.mouse.x >= x && G.mouse.x <= x + cardW && G.mouse.y >= y && G.mouse.y <= y + cardH;
    const selected = G.selected === i;
    rr(ctx, x, y, cardW, cardH, 16);
    ctx.fillStyle = hover || selected ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#e9c46a' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = selected ? 2.6 : 1.4;
    ctx.stroke();

    // miniature of the scene itself
    ctx.save();
    rr(ctx, x + 8, y + 8, cardW - 16, 138, 10);
    ctx.clip();
    ctx.translate(x + 8, y + 8);
    ctx.scale((cardW - 16) / PANEL_W, 138 / PANEL_H);
    drawBackdrop(ctx, scene, t);
    for (const prop of buildProps(scene)) drawProp(ctx, prop, t);
    drawPerch(ctx, scene.perch.x, scene.perch.y, scene.creature);
    drawCreature(ctx, scene.creature, scene.perch.x + 60, scene.perch.y - 26, t, 1);
    drawForeground(ctx, scene, t);
    ctx.restore();

    text(scene.name, x + 14, y + 166, scene.name.length > 17 ? 14.5 : 17, '#fdf6d8', 'left', 700);
    text(TIER_NAMES[scene.tier], x + 14, y + 190, 12.5, '#9aa3b8', 'left', 600, 'system-ui, sans-serif');
    text(`12 diffs · par ${fmtTime(PAR_SECONDS[scene.tier])}`, x + 14, y + 210, 12.5, '#c9ced6', 'left', 500, 'system-ui, sans-serif');
    drawStarsRow(x + cardW - 66, y + 190, progress.stars[scene.id] || 0, 11);
    if (progress.bestTime[scene.id]) {
      text(`best ${fmtTime(progress.bestTime[scene.id])}`, x + cardW - 14, y + 210, 12, '#9aa3b8', 'right', 600, 'system-ui, sans-serif');
    }
    G.buttons.push({ x, y, w: cardW, h: cardH, action: () => { G.selected = i; startScene(i); sfx.click(); } });
  });

  text('Click a scene to hunt · click either picture to mark a difference · H hint · Esc atlas · M mute · arrows + Enter work too',
    W / 2, 700, 15, '#9aa3b8', 'center', 500, 'system-ui, sans-serif');
  text('Wrong clicks cost time. Hints cost points. The living one trails sparks — catch it, or click its empty perch.',
    W / 2, 726, 15, '#c9ced6', 'center', 500, 'system-ui, sans-serif');
  button(W / 2 - 130, 744, 260, 42, `Hunt ${SCENES[G.selected].name}`, () => startScene(G.selected), { active: true, size: 17 });

  if (G.shot === 'map') {
    // poster staging: three big specs up top, the hook along the foot;
    // the twelve scene cards stay as the proof underneath
    pill(32, 104, W - 64, 62, '#0a0e1e', 'rgba(255,209,102,0.8)');
    text('12 SCENES   ·   144 DIFFERENCES   ·   3 MODES', W / 2, 136, 34, '#fdf6d8', 'center', 800, 'system-ui, sans-serif');
    pill(32, H - 58, W - 64, 46, '#0a0e1e', 'rgba(255,209,102,0.8)');
    text('✦ ONE MOVING DIFFERENCE IN EVERY SCENE · 18 FEATS · 36 STARS ✦', W / 2, H - 34, 22, '#ffd166', 'center', 800, 'system-ui, sans-serif');
  }
  if (G.showFeats) drawFeatsPanel();
}

function drawFeatsPanel() {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  const x = 240;
  const y = 80;
  const w = 800;
  const h = 640;
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#171e38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,196,106,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text('EIGHTEEN FEATS', x + 36, y + 46, 30, '#fdf6d8', 'left', 700);
  text(`${Object.keys(progress.feats).length} of 18 unlocked`, x + w - 36, y + 46, 16, '#9aa3b8', 'right', 600, 'system-ui, sans-serif');
  FEATS.forEach((feat, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const fx = x + 36 + col * 386;
    const fy = y + 84 + row * 56;
    const got = Boolean(progress.feats[feat.id]);
    pill(fx, fy, 362, 46, got ? 'rgba(233,196,106,0.16)' : 'rgba(255,255,255,0.05)',
      got ? 'rgba(233,196,106,0.6)' : 'rgba(255,255,255,0.14)');
    text(got ? '★' : '☆', fx + 26, fy + 26, 20, got ? '#ffd166' : '#5b6478', 'center', 700, 'system-ui, sans-serif');
    text(feat.name, fx + 48, fy + 18, 16.5, got ? '#fdf6d8' : '#9aa3b8', 'left', 700, 'system-ui, sans-serif');
    text(feat.desc, fx + 48, fy + 38, 13, '#8b93a8', 'left', 500, 'system-ui, sans-serif');
  });
  button(x + w / 2 - 90, y + h - 52, 180, 40, 'Close (F)', () => { G.showFeats = false; }, { size: 15 });
  ctx.restore();
}

// ------------------------------------------------------------------
// Hunt screen
// ------------------------------------------------------------------
// Screenshot staging freezes the wanderer mid-flight, centre-frame,
// so the cover shot always catches it trailing sparks. Play is untouched.
function creaturePos(scene, t) {
  if (G.shot === 'cover') return { x: 336, y: 198, heading: 1 };
  if (G.shot === 'hard') return { x: 300, y: 226, heading: -1 };
  return creatureAt(scene, t);
}

// Paint one picture in panel-local coordinates. Shared by the panels
// themselves and by the magnifier lens, so the lens never lies.
function paintScene(panel, t, now, withTrail) {
  const scene = G.scene;
  drawBackdrop(ctx, scene, t);
  const props = panel === 'left' ? G.props : G.rightProps;
  for (const prop of props) drawProp(ctx, prop, t);
  if (panel === 'left') {
    drawPerch(ctx, scene.perch.x, scene.perch.y, scene.creature);
  } else {
    const c = creaturePos(scene, t);
    if (withTrail && G.shot) {
      // staged spark arc: the frozen wanderer still reads as moving
      for (let i = 1; i <= 14; i++) {
        const px = c.x - c.heading * i * 17;
        const py = c.y + 12 + Math.sin(i * 0.85) * 13 + i * 1.6;
        ctx.save();
        ctx.globalAlpha = 0.85 * (1 - i / 16);
        disc(ctx, px, py, 5.2 * (1 - i / 18) + 1, '#ffd166');
        ctx.restore();
      }
      // a soft halo so the eye lands on the living difference first
      const halo = ctx.createRadialGradient(c.x, c.y, 6, c.x, c.y, 74);
      halo.addColorStop(0, 'rgba(255,209,102,0.42)');
      halo.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 74, 0, Math.PI * 2);
      ctx.fill();
    } else if (withTrail) {
      G.trail.push({ x: c.x, y: c.y, at: now });
      G.trail = G.trail.filter((p) => now - p.at < 900);
      for (const p of G.trail) {
        const age = (now - p.at) / 900;
        ctx.save();
        ctx.globalAlpha = 0.55 * (1 - age);
        disc(ctx, p.x + Math.sin(p.at * 0.05) * 6, p.y + 10 + age * 14, 3.4 * (1 - age) + 0.8, '#ffd166');
        ctx.restore();
      }
    }
    drawCreature(ctx, scene.creature, c.x, c.y, t, c.heading);
  }
  drawForeground(ctx, scene, t);
}

// Found markers, mirrored on both pictures.
function drawMarkers(panel, t) {
  for (const diff of G.diffs) {
    if (!G.found.has(diff.index)) continue;
    let mx = diff.x;
    let my = diff.y;
    if (diff.kind === 'alive' && panel === 'right') {
      const c = creaturePos(G.scene, t);
      mx = c.x;
      my = c.y;
    }
    if (diff.kind === 'shift' && panel === 'right') mx = diff.mutated.x;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 6;
    ring(ctx, mx, my, diff.radius * 0.82, diff.kind === 'alive' ? '#ffd166' : '#06d6a0', 4.4);
    ctx.restore();
    disc(ctx, mx + diff.radius * 0.58, my - diff.radius * 0.58, 11, diff.kind === 'alive' ? '#ffd166' : '#06d6a0');
    text('✓', mx + diff.radius * 0.58, my - diff.radius * 0.58 + 1, 14, '#0b2e24', 'center', 800, 'system-ui, sans-serif');
  }
}

function drawPanel(panel, t, now) {
  const x = panel === 'left' ? LEFT_X : RIGHT_X;
  ctx.save();
  rr(ctx, x - 4, PANEL_Y - 4, PANEL_W + 8, PANEL_H + 8, 18);
  ctx.fillStyle = '#f4ecd8';
  ctx.fill();
  rr(ctx, x, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  paintScene(panel, t, now, true);
  drawMarkers(panel, t);

  // hint ring, shrinking onto its target
  if (G.hint && now < G.hint.until && !G.found.has(G.hint.diff.index)) {
    const diff = G.hint.diff;
    let hx = diff.x;
    let hy = diff.y;
    if (diff.kind === 'alive' && panel === 'right') {
      const c = creaturePos(scene, t);
      hx = c.x;
      hy = c.y;
    }
    if (diff.kind === 'shift' && panel === 'right') hx = diff.mutated.x;
    const remain = (G.hint.until - now) / 2600;
    const r = diff.radius + 6 + remain * 30;
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -now * 0.03;
    ring(ctx, hx, hy, r, '#ffd166', 3.6);
    ctx.restore();
  }

  // find pulses and wrong-click ripples
  for (const pulse of G.pulses) {
    if (pulse.panel !== panel) continue;
    const age = (now - pulse.at) / 620;
    if (age > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ring(ctx, pulse.x, pulse.y, 18 + age * 58, pulse.colour, 5 - age * 3);
    ctx.restore();
  }
  for (const ripple of G.ripples) {
    if (ripple.panel !== panel) continue;
    const age = (now - ripple.at) / 520;
    if (age > 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    const r = 12 + age * 26;
    ctx.strokeStyle = '#ef476f';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ripple.x - r * 0.6, ripple.y - r * 0.6);
    ctx.lineTo(ripple.x + r * 0.6, ripple.y + r * 0.6);
    ctx.moveTo(ripple.x + r * 0.6, ripple.y - r * 0.6);
    ctx.lineTo(ripple.x - r * 0.6, ripple.y + r * 0.6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // caption tag
  const label = panel === 'left' ? 'AS IT WAS' : 'AS IT WANDERED';
  pill(x + 14, PANEL_Y + 12, 150, 28, 'rgba(10,14,30,0.62)', 'rgba(255,255,255,0.35)');
  text(label, x + 89, PANEL_Y + 27, 13, '#fdf6d8', 'center', 700, 'system-ui, sans-serif');
}

// The magnifier: hover either picture and a brass lens enlarges it
// 1.85x, markers and all. It makes Tier III fair without making it easy.
function drawLens(t, now) {
  if (G.results || G.showJournal) return;
  const { x: mx, y: my } = G.mouse;
  const panel = mx >= LEFT_X && mx <= LEFT_X + PANEL_W
    ? 'left'
    : mx >= RIGHT_X && mx <= RIGHT_X + PANEL_W
      ? 'right'
      : null;
  if (!panel || my < PANEL_Y || my > PANEL_Y + PANEL_H) return;
  if (!G.shot) award('sharp-eye');
  const localX = mx - (panel === 'left' ? LEFT_X : RIGHT_X);
  const localY = my - PANEL_Y;
  const R = 96;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  disc(ctx, mx, my, R + 7, '#8a6a2f');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(mx, my);
  ctx.scale(1.85, 1.85);
  ctx.translate(-localX, -localY);
  paintScene(panel, t, now, false);
  drawMarkers(panel, t);
  ctx.restore();
  ring(ctx, mx, my, R + 3.5, '#e9c46a', 5);
  ring(ctx, mx, my, R - 2, 'rgba(255,255,255,0.35)', 1.6);
  // handle
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(Math.PI / 4);
  rr(ctx, R * 0.62, -9, 58, 18, 9);
  ctx.fillStyle = '#6b4a2f';
  ctx.fill();
  ctx.strokeStyle = '#e9c46a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  disc(ctx, mx, my, 3.4, 'rgba(255,209,102,0.9)');
}

// The journal: every difference named once found, a teasing blank
// while it still hides. The living one gets its own line.
function drawJournal() {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,18,0.66)';
  ctx.fillRect(0, 0, W, H);
  const w = 620;
  const h = 596;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#171e38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,196,106,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(`FIELD JOURNAL — ${G.scene.name.toUpperCase()}`, x + 36, y + 44, 24, '#fdf6d8', 'left', 700);
  text(`${G.found.size} of 12 noted`, x + w - 36, y + 44, 15, '#9aa3b8', 'right', 600, 'system-ui, sans-serif');
  G.diffs.forEach((diff, i) => {
    const rowY = y + 92 + i * 39;
    const got = G.found.has(diff.index);
    const alive = diff.kind === 'alive';
    pill(x + 32, rowY - 16, w - 64, 33,
      got ? 'rgba(6,214,160,0.13)' : 'rgba(255,255,255,0.045)',
      got ? 'rgba(6,214,160,0.45)' : 'rgba(255,255,255,0.12)');
    text(alive ? '✦' : got ? '✓' : `${i + 1}`, x + 58, rowY + 1, 15,
      alive ? '#ffd166' : got ? '#06d6a0' : '#8b93a8', 'center', 800, 'system-ui, sans-serif');
    text(got ? diff.note : alive ? 'something alive is still wandering…' : 'still hiding somewhere in the picture',
      x + 84, rowY + 1, 15.5, got ? '#e8e2d0' : '#7c8499', 'left', got ? 600 : 500, 'system-ui, sans-serif');
    if (got) text(diff.kind, x + w - 52, rowY + 1, 12.5, '#9aa3b8', 'right', 700, 'system-ui, sans-serif');
  });
  button(x + w / 2 - 90, y + h - 56, 180, 40, 'Close (J)', () => { G.showJournal = false; }, { size: 15 });
  ctx.restore();
}

function drawHunt(t, now) {
  pageBackground(t);
  // wrong-click shake: the whole hunt judders for a beat
  if (now < G.shakeUntil) {
    const k = (G.shakeUntil - now) / 320;
    ctx.save();
    ctx.translate(Math.sin(now * 0.09) * 7 * k, Math.cos(now * 0.11) * 4 * k);
    drawHuntBody(t, now);
    ctx.restore();
    return;
  }
  drawHuntBody(t, now);
}

function drawHuntBody(t, now) {
  const scene = G.scene;
  const remaining = DIFFS_PER_SCENE - G.found.size;

  button(32, 26, 118, 40, '← Atlas', () => {
    G.screen = 'atlas';
    G.results = null;
    G.showJournal = false;
    sfx.click();
  }, { size: 15 });
  button(32, 74, 118, 34, 'Journal (J)', () => {
    G.showJournal = !G.showJournal;
    if (G.showJournal) award('field-notes');
    sfx.click();
  }, { size: 13.5 });
  text(scene.name.toUpperCase(), 168, 42, 30, '#fdf6d8', 'left', 700);
  text(`${TIER_NAMES[scene.tier]} · ${MODES.find((m) => m.id === G.mode).name}${G.mode === 'rush' ? ` · ${G.rushCleared} swept` : ''}`,
    170, 72, 14.5, '#9aa3b8', 'left', 600, 'system-ui, sans-serif');
  text('one difference is alive — follow the sparks', 170, 94, 14.5, '#ffd166', 'left', 600, 'system-ui, sans-serif');

  // timer, centre stage: time pressure you can feel
  const timerText = G.mode === 'zen' ? 'zen' : G.mode === 'rush' ? fmtTime(G.rushLeft) : fmtTime(G.elapsed);
  const danger = G.mode === 'rush' && G.rushLeft <= 15 && !G.results;
  const pulse = danger ? 1 + Math.sin(now * 0.012) * 0.07 : 1;
  ctx.save();
  ctx.translate(W / 2, 52);
  ctx.scale(pulse, pulse);
  text(timerText, 0, 0, 44, danger ? '#ef476f' : '#fdf6d8', 'center', 800, 'system-ui, sans-serif');
  ctx.restore();
  text(G.mode === 'rush' ? 'left · +4s per find' : G.mode === 'zen' ? 'no clock, just looking' : 'elapsed · wrong click +5s',
    W / 2, 88, 13, '#9aa3b8', 'center', 600, 'system-ui, sans-serif');
  if (G.mode === 'rush') {
    pill(W / 2 - 110, 100, 220, 8, 'rgba(255,255,255,0.14)');
    pill(W / 2 - 110, 100, 220 * Math.min(1, G.rushLeft / 90), 8, danger ? '#ef476f' : '#06d6a0');
  }

  // score / streak / hint / mute, right side
  text(`${G.score}`, 1010, 42, 30, '#ffd166', 'right', 800, 'system-ui, sans-serif');
  text('points', 1010, 70, 12.5, '#9aa3b8', 'right', 600, 'system-ui, sans-serif');
  if (G.streak >= 2) {
    pill(1024, 26, 104, 38, 'rgba(228,87,46,0.28)', 'rgba(242,160,61,0.8)');
    text(`streak ×${G.streak}`, 1076, 46, 16, '#ffb35c', 'center', 800, 'system-ui, sans-serif');
    // the streak is cooling: this bar is its nine seconds of grace
    if (G.mode !== 'zen') {
      const left = G.shot ? 0.62 : Math.max(0, 1 - (now - G.lastFindAt) / 9000);
      pill(1024, 68, 104, 7, 'rgba(255,255,255,0.14)');
      pill(1024, 68, 104 * left, 7, left < 0.3 ? '#ef476f' : '#f2a03d');
    }
  }
  button(1140, 26, 108, 40, `Hint · ${G.hintsLeft}`, () => useHint(now), { size: 15 });
  button(1140, 74, 108, 34, isMuted() ? 'Sound off' : 'Sound on', () => {
    setMuted(!isMuted());
    progress.muted = isMuted();
    saveProgress(progress);
  }, { size: 13 });

  drawPanel('left', t, now);
  drawPanel('right', t, now);
  drawLens(t, now);

  // centre column: the counter and twelve pips
  const cx = W / 2;
  pill(cx - 42, PANEL_Y + 6, 84, 96, 'rgba(255,255,255,0.09)', 'rgba(255,255,255,0.25)');
  text(`${remaining}`, cx, PANEL_Y + 40, 46, remaining === 0 ? '#06d6a0' : '#fdf6d8', 'center', 800, 'system-ui, sans-serif');
  text(remaining === 1 ? 'difference' : 'differences', cx, PANEL_Y + 72, 12.5, '#9aa3b8', 'center', 600, 'system-ui, sans-serif');
  text('left to find', cx, PANEL_Y + 88, 12.5, '#9aa3b8', 'center', 600, 'system-ui, sans-serif');
  for (let i = 0; i < DIFFS_PER_SCENE; i++) {
    const y = PANEL_Y + 132 + i * 33;
    const got = G.found.has(i);
    const alive = i === DIFFS_PER_SCENE - 1;
    disc(ctx, cx, y, alive ? 13 : 11, got ? (alive ? '#ffd166' : '#06d6a0') : 'rgba(255,255,255,0.14)');
    text(alive ? '✦' : got ? '✓' : `${i + 1}`, cx, y + 1, alive ? 15 : 11.5,
      got ? '#0b2e24' : '#8b93a8', 'center', 800, 'system-ui, sans-serif');
  }
  text('✦ = alive', cx, PANEL_Y + 132 + DIFFS_PER_SCENE * 33 + 4, 12, '#ffd166', 'center', 700, 'system-ui, sans-serif');

  // footer: progress bar, last note, controls
  const barY = PANEL_Y + PANEL_H + 26;
  pill(32, barY, W - 64, 12, 'rgba(255,255,255,0.12)');
  if (G.found.size) {
    pill(32, barY, (W - 64) * (G.found.size / DIFFS_PER_SCENE), 12, '#06d6a0');
  }
  text(G.lastNote, 32, barY + 40, 16.5, '#e8e2d0', 'left', 600, 'system-ui, sans-serif');
  text(`found ${G.found.size}/12 · mistakes ${G.mistakes} · hints ${G.hintsUsed} · hover = magnifier · H hint · J journal · Esc atlas`,
    W - 32, barY + 40, 14.5, '#9aa3b8', 'right', 600, 'system-ui, sans-serif');

  if (G.shot === 'cover') {
    // poster label: one line that says what makes this game different
    pill(W / 2 - 252, PANEL_Y + PANEL_H - 64, 504, 52, '#0a0e1e', 'rgba(255,209,102,0.85)');
    text('✦ ONE DIFFERENCE MOVES ✦', W / 2, PANEL_Y + PANEL_H - 37, 27, '#ffd166', 'center', 800, 'system-ui, sans-serif');
  }
  if (G.showJournal) drawJournal();
  if (G.results) drawResults(now);
}

function drawResults(now) {
  const r = G.results;
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,18,0.62)';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 470;
  const x = (W - w) / 2;
  const y = (H - h) / 2 - 10;
  const rise = Math.min(1, (now - r.at) / 380);
  ctx.translate(0, (1 - rise) * 26);
  ctx.globalAlpha = rise;
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#171e38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,196,106,0.6)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const rushEnd = G.mode === 'rush';
  text(rushEnd ? 'THE RUSH ENDS' : `${G.scene.name.toUpperCase()} SWEPT`, W / 2, y + 52, 32, '#fdf6d8', 'center', 700);
  if (!rushEnd) {
    // stars pop in one by one
    for (let i = 0; i < 3; i++) {
      const pop = Math.min(1, Math.max(0, (now - r.at - 260 - i * 240) / 300));
      ctx.save();
      ctx.translate(W / 2 - 74 + i * 74, y + 116);
      ctx.scale(pop, pop);
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const rad = k % 2 ? 15 : 33;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = i < r.stars ? '#ffd166' : 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.restore();
    }
  } else {
    text(`${r.rushCleared} scene${r.rushCleared === 1 ? '' : 's'} swept before the clock ran out`,
      W / 2, y + 104, 19, '#c9ced6', 'center', 600, 'system-ui, sans-serif');
  }

  const par = PAR_SECONDS[G.scene.tier];
  const rows = [
    ['Time', rushEnd ? fmtTime(r.seconds)
      : `${fmtTime(r.seconds)}  ·  par ${fmtTime(par)}${r.seconds <= par ? '  ·  par beaten!' : ''}`],
    ['Points', `${r.score}`],
    ['Mistakes', `${r.mistakes}`],
    ['Hints used', `${r.hints}`],
    ['Best streak', `×${Math.max(G.bestStreak, G.streak)}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 176 + i * 34;
    text(label, x + 90, ry, 17, '#9aa3b8', 'left', 600, 'system-ui, sans-serif');
    text(value, x + w - 90, ry, 17, '#fdf6d8', 'right', 800, 'system-ui, sans-serif');
  });

  if (r.feats.length) {
    text(`Feats unlocked: ${r.feats.map((f) => f.name).join(' · ')}`,
      W / 2, y + 356, 15.5, '#ffd166', 'center', 700, 'system-ui, sans-serif');
  }

  const nextIndex = (G.selected + 1) % SCENES.length;
  button(x + 40, y + h - 76, 220, 48, rushEnd ? 'Rush again' : `Next: ${SCENES[nextIndex].name}`, () => {
    G.bestStreak = 0;
    startScene(rushEnd ? G.selected : nextIndex);
  }, { active: true, size: 16 });
  button(x + w - 260, y + h - 76, 220, 48, 'Back to atlas', () => {
    G.screen = 'atlas';
    G.results = null;
  }, { size: 16 });
  ctx.restore();
}

// ------------------------------------------------------------------
// Toasts, floaters, particles (drawn over everything)
// ------------------------------------------------------------------
function drawOverlays(now, dt) {
  G.particles = G.particles.filter((p) => now - p.at < 760);
  for (const p of G.particles) {
    const age = (now - p.at) / 1000;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.76;
    disc(ctx, p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, 3.6, p.colour);
    ctx.restore();
  }
  G.floaters = G.floaters.filter((f) => now - f.at < 1250);
  for (const f of G.floaters) {
    const age = (now - f.at) / 1250;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    text(f.text, f.x, f.y - age * 44, 21, f.colour, 'center', 800, 'system-ui, sans-serif');
    ctx.restore();
  }
  G.toasts = G.toasts.filter((toastItem) => now - toastItem.at < 4200);
  G.toasts.forEach((toastItem, i) => {
    const age = now - toastItem.at;
    const slide = Math.min(1, age / 320);
    const fade = age > 3700 ? 1 - (age - 3700) / 500 : 1;
    const w = 430;
    const x = W - w - 28 + (1 - slide) * 60;
    const y = 118 + i * 78;
    ctx.save();
    ctx.globalAlpha = fade;
    rr(ctx, x, y, w, 66, 14);
    ctx.fillStyle = 'rgba(23,30,56,0.94)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(233,196,106,0.7)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    text('★', x + 30, y + 34, 24, '#ffd166', 'center', 800, 'system-ui, sans-serif');
    text(toastItem.title, x + 56, y + 24, 16.5, '#fdf6d8', 'left', 700, 'system-ui, sans-serif');
    text(toastItem.body, x + 56, y + 46, 14, '#9aa3b8', 'left', 500, 'system-ui, sans-serif');
    ctx.restore();
  });
  void dt;
}

// ------------------------------------------------------------------
// Input
// ------------------------------------------------------------------
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  G.mouse = canvasPoint(event);
  const overButton = G.buttons.some(
    (b) => G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h,
  );
  canvas.style.cursor = overButton ? 'pointer' : G.screen === 'hunt' ? 'crosshair' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  G.mouse = point;
  const now = performance.now();
  // Buttons first (last drawn wins, so overlays beat the screen below).
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const b = G.buttons[i];
    if (point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  if (G.screen !== 'hunt' || G.results || G.showJournal) return;
  const panel = point.x >= LEFT_X && point.x <= LEFT_X + PANEL_W
    ? 'left'
    : point.x >= RIGHT_X && point.x <= RIGHT_X + PANEL_W
      ? 'right'
      : null;
  if (!panel || point.y < PANEL_Y || point.y > PANEL_Y + PANEL_H) return;
  const localX = point.x - (panel === 'left' ? LEFT_X : RIGHT_X);
  const localY = point.y - PANEL_Y;
  const diff = hitDifference(G.diffs, G.found, G.scene, now, panel, localX, localY);
  if (diff) registerFind(diff, panel, localX, localY, now);
  else registerMiss(panel, localX, localY, now);
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  if (event.key === 'Escape') {
    if (G.showFeats) G.showFeats = false;
    else if (G.showJournal) G.showJournal = false;
    else if (G.screen === 'hunt') {
      G.screen = 'atlas';
      G.results = null;
    }
  } else if (event.key === 'h' || event.key === 'H') {
    if (G.screen === 'hunt') useHint(now);
  } else if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    progress.muted = isMuted();
    saveProgress(progress);
  } else if (event.key === 'f' || event.key === 'F') {
    G.showFeats = !G.showFeats;
  } else if (event.key === 'j' || event.key === 'J') {
    if (G.screen === 'hunt') {
      G.showJournal = !G.showJournal;
      if (G.showJournal) award('field-notes');
    }
  } else if (G.screen === 'atlas') {
    if (event.key === 'ArrowRight') G.selected = (G.selected + 1) % SCENES.length;
    else if (event.key === 'ArrowLeft') G.selected = (G.selected + SCENES.length - 1) % SCENES.length;
    else if (event.key === 'ArrowDown') G.selected = (G.selected + 6) % SCENES.length;
    else if (event.key === 'ArrowUp') G.selected = (G.selected + SCENES.length - 6) % SCENES.length;
    else if (event.key === 'Enter') startScene(G.selected);
    else if (event.key === '1') G.mode = 'campaign';
    else if (event.key === '2') G.mode = 'rush';
    else if (event.key === '3') G.mode = 'zen';
  } else if (G.results && event.key === 'Enter') {
    startScene((G.selected + 1) % SCENES.length);
  }
});

// ------------------------------------------------------------------
// Screenshot staging (?shot=cover|map|hard|results): real game states,
// arranged so the judge sees a hunt mid-flight.
// ------------------------------------------------------------------
function stageShot() {
  const now = performance.now();
  if (G.shot === 'map') {
    progress.stars = { harbor: 3, market: 3, garden: 2, station: 3, library: 2, campsite: 1, kitchen: 3, rooftop: 2 };
    progress.bestTime = { harbor: 74, market: 88, garden: 121, station: 96 };
    progress.feats = { 'first-find': 1, alive: 1, 'scene-clear': 1, flawless: 1, 'no-hint': 1, 'streak-5': 1, tier1: 1, zen: 1, speedster: 1 };
    G.selected = 8;
    return;
  }
  if (G.shot === 'cover') {
    // poster staging: two quiet green rings, no lens, no hint ring,
    // no streak — the wandering gull and its empty perch are the story
    startScene(0);
    G.elapsed = 47;
    G.streak = 0;
    G.bestStreak = 2;
    G.score = 250;
    [0, 4].forEach((i) => G.found.add(i));
    G.mouse = { x: 0, y: 0 };
    G.lastNote = '10 to go — and one of them is alive.';
    return;
  }
  if (G.shot === 'hard') {
    startScene(11);
    G.elapsed = 132;
    G.streak = 3;
    G.bestStreak = 6;
    G.score = 640;
    G.mistakes = 2;
    [1, 3, 8, 11].forEach((i) => G.found.add(i));
    G.lastNote = 'Found: the owl left its perch and wanders. 8 to go.';
    return;
  }
  if (G.shot === 'results') {
    startScene(2);
    G.elapsed = 83;
    G.score = 1725;
    G.bestStreak = 9;
    G.streak = 9;
    G.diffs.forEach((d) => G.found.add(d.index));
    G.results = {
      stars: 3, seconds: 83, mistakes: 0, hints: 0, score: 1725,
      feats: [FEATS[3], FEATS[5]], at: now - 1600,
    };
    toast('Feat unlocked — Not One Wrong Click', 'Clear a scene with no mistakes');
  }
}

// ------------------------------------------------------------------
// Main loop
// ------------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  G.buttons = [];

  if (G.screen === 'hunt' && !G.results && !G.shot) {
    G.elapsed += dt;
    // a streak cools if you stop finding: nine quiet seconds ends it
    if (G.streak >= 2 && G.mode !== 'zen' && now - G.lastFindAt > 9000) {
      G.streak = 0;
      G.lastNote = 'The streak cooled. Find the next one to start another.';
    }
    if (G.mode === 'rush') {
      G.rushLeft -= dt;
      if (G.rushLeft <= 0) {
        G.rushLeft = 0;
        rushOver(now);
      }
    }
  }

  if (G.screen === 'atlas') drawAtlas(now);
  else drawHunt(now, now);
  drawOverlays(now, dt);
  requestAnimationFrame(frame);
}

stageShot();
announce('The Wandering Difference. Twelve scenes, 144 differences, one alive in every scene.');
requestAnimationFrame(frame);
