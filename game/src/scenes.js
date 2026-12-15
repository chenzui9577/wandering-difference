// scenes.js — the twelve places of The Wandering Difference.
// Each scene is a palette, a horizon, a hand-placed cast of hero props,
// a scatter recipe for filler, and one living creature with its perch.
// buildProps() expands a scene into the full prop list both panels share;
// differences.js then mutates eleven of them on the right.

function P(kind, x, y, s, c, c2, flip = false) {
  return { kind, x, y, s, c, c2, flip };
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', tier: 1, seed: 11, horizon: 'water',
    creature: 'gull', perch: { x: 452, y: 196 },
    palette: { skyTop: '#f7c59f', skyLow: '#fde8c9', far: '#5b8eaa', ground: '#8a6a4a' },
    heroes: [
      P('lighthouse', 84, 356, 1.05, '#e4572e', '#2e3448'),
      P('sun', 452, 168, 0.9, '#ffd166', '#f2a03d'),
      P('boat', 238, 392, 1.05, '#2a9d8f', '#f4f1e6'),
      P('boat', 428, 452, 0.8, '#e76f51', '#ffe9a8', true),
      P('crate', 116, 492, 0.95, '#b08968', '#e4572e'),
      P('barrel', 196, 506, 0.95, '#7f5539', '#a98467'),
      P('anchor', 316, 514, 0.9, '#3d405b', '#e07a5f'),
      P('lamp', 500, 500, 0.95, '#ffd166', '#2e3448'),
      P('cloud', 268, 116, 0.95, '#fff6e9', '#e8b4a0'),
      P('sign', 386, 512, 0.85, '#2a9d8f', '#fdf6d8'),
      P('cart', 70, 452, 0.72, '#bc6c25', '#e9c46a'),
      P('kite', 356, 190, 0.8, '#e4572e', '#2a9d8f'),
    ],
    scatter: { kinds: ['barrel', 'crate', 'flower'], colors: ['#7f5539', '#b08968', '#e76f51'], yMin: 470, yMax: 522, count: 7 },
  },
  {
    id: 'market', name: 'Market Noon', tier: 1, seed: 23, horizon: 'roofs',
    creature: 'cat', perch: { x: 96, y: 300 },
    palette: { skyTop: '#8ecae6', skyLow: '#e8f6fd', far: '#b08968', ground: '#d9b48a' },
    heroes: [
      P('stall', 132, 470, 1.15, '#e4572e', '#f2a03d'),
      P('stall', 392, 462, 1.05, '#2a9d8f', '#e76f51'),
      P('sun', 492, 110, 0.85, '#ffd166', '#f2a03d'),
      P('cart', 268, 516, 0.95, '#6a4c93', '#e9c46a'),
      P('crate', 66, 522, 0.9, '#b08968', '#7fb069'),
      P('barrel', 492, 516, 0.95, '#9c6644', '#b08968'),
      P('umbrella', 268, 404, 0.95, '#e76f51', '#ffd166'),
      P('sign', 452, 356, 0.85, '#bc6c25', '#fdf6d8'),
      P('balloon', 84, 236, 0.95, '#ef476f', '#ffd166'),
      P('balloon', 470, 252, 0.8, '#118ab2', '#ffd166'),
      P('lamp', 196, 516, 0.9, '#ffd166', '#2e3448', true),
      P('plant', 352, 524, 0.9, '#588157', '#bc6c25'),
    ],
    scatter: { kinds: ['crate', 'flower', 'plant'], colors: ['#b08968', '#ef476f', '#588157'], yMin: 496, yMax: 528, count: 7 },
  },
  {
    id: 'garden', name: 'Cottage Garden', tier: 1, seed: 37, horizon: 'hills',
    creature: 'butterfly', perch: { x: 300, y: 330 },
    palette: { skyTop: '#a8dadc', skyLow: '#f1faee', far: '#95b8a4', ground: '#7fb069' },
    heroes: [
      P('house', 150, 420, 1.25, '#fdf0d5', '#c1121f'),
      P('tree', 420, 440, 1.3, '#588157', '#e4572e'),
      P('sun', 496, 104, 0.8, '#ffd166', '#f2a03d'),
      P('fence', 300, 500, 1.0, '#e8e2d0', '#b08968'),
      P('bench', 452, 516, 0.9, '#8a5a33', '#ef476f'),
      P('mushroom', 84, 522, 1.0, '#e4572e', '#fff6e5'),
      P('plant', 238, 528, 0.95, '#3e7d44', '#bc6c25'),
      P('cloud', 330, 104, 0.9, '#ffffff', '#a8dadc'),
      P('kite', 96, 196, 0.85, '#118ab2', '#ffd166'),
      P('sign', 486, 430, 0.8, '#588157', '#fdf6d8', true),
      P('flower', 356, 530, 1.15, '#ef476f', '#ffd166'),
      P('umbrella', 196, 512, 0.8, '#f2a03d', '#e4572e'),
    ],
    scatter: { kinds: ['flower', 'mushroom', 'flower'], colors: ['#ef476f', '#e4572e', '#b388eb'], yMin: 492, yMax: 532, count: 10 },
  },
  {
    id: 'station', name: 'Station Dusk', tier: 1, seed: 41, horizon: 'roofs',
    creature: 'cat', perch: { x: 470, y: 318 },
    palette: { skyTop: '#5e548e', skyLow: '#e5989b', far: '#3d348b', ground: '#6d6875' },
    heroes: [
      P('train', 252, 468, 1.25, '#3d405b', '#e07a5f'),
      P('clock', 478, 500, 0.95, '#c9a227', '#ffd166'),
      P('lamp', 76, 512, 1.0, '#ffd166', '#2e3448'),
      P('lamp', 420, 512, 0.9, '#ffd166', '#2e3448', true),
      P('bench', 150, 528, 0.85, '#6b4a2f', '#e5989b'),
      P('crate', 330, 522, 0.85, '#8a5a33', '#e9c46a'),
      P('sign', 96, 372, 0.9, '#2a9d8f', '#fdf6d8'),
      P('moon', 84, 128, 0.85, '#fdf6d8', '#5e548e'),
      P('balloon', 478, 210, 0.8, '#ef476f', '#ffd166'),
      P('cart', 392, 528, 0.72, '#9c6644', '#e07a5f'),
      P('barrel', 240, 528, 0.85, '#5d3f28', '#8a6242'),
      P('cloud', 300, 110, 0.9, '#e5989b', '#5e548e'),
    ],
    scatter: { kinds: ['crate', 'barrel', 'plant'], colors: ['#8a5a33', '#5d3f28', '#588157'], yMin: 502, yMax: 530, count: 6 },
  },
  {
    id: 'library', name: 'Old Library', tier: 2, seed: 53, horizon: 'shelves',
    creature: 'owl', perch: { x: 486, y: 250 },
    palette: { skyTop: '#4a3728', skyLow: '#6b4a2f', far: '#3d2c1e', ground: '#5d3f28' },
    bookColors: ['#9d0208', '#1d3557', '#2a9d8f', '#bc6c25', '#6a4c93', '#588157', '#e9c46a'],
    heroes: [
      P('shelf', 110, 512, 1.15, '#9d0208', '#e9c46a'),
      P('clock', 452, 516, 1.0, '#c9a227', '#ffd166'),
      P('table', 282, 510, 1.05, '#7d5736', '#2a9d8f'),
      P('chair', 196, 524, 0.95, '#6b4a2f', '#9d0208'),
      P('chair', 376, 524, 0.95, '#6b4a2f', '#1d3557', true),
      P('window', 282, 252, 1.15, '#8a5a33', '#ffd166'),
      P('book', 84, 524, 0.9, '#1d3557', '#e4572e'),
      P('plant', 512, 528, 0.9, '#588157', '#9d0208'),
      P('lamp', 168, 430, 0.85, '#ffd166', '#2e3448'),
      P('planet', 402, 420, 0.72, '#2a9d8f', '#e9c46a'),
      P('bottle', 330, 452, 0.8, '#588157', '#c9a227'),
      P('lantern', 232, 300, 0.85, '#f2a03d', '#9d0208'),
    ],
    scatter: { kinds: ['book', 'bottle', 'plant'], colors: ['#6a4c93', '#2a9d8f', '#588157'], yMin: 500, yMax: 530, count: 6 },
  },
  {
    id: 'campsite', name: 'Campsite Night', tier: 2, seed: 67, horizon: 'hills', stars: true,
    creature: 'firefly', perch: { x: 120, y: 300 },
    palette: { skyTop: '#141b34', skyLow: '#2b3a67', far: '#1d2a4a', ground: '#274036' },
    heroes: [
      P('tent', 150, 478, 1.3, '#e07a5f', '#ffd166'),
      P('campfire', 330, 510, 1.15, '#e4572e', '#ffd166'),
      P('pine', 470, 486, 1.25, '#2d6a4f', '#ffd166'),
      P('pine', 66, 452, 0.95, '#1b4332', '#e9c46a'),
      P('moon', 478, 118, 0.95, '#fdf6d8', '#141b34'),
      P('bench', 448, 528, 0.85, '#6b4a2f', '#f2a03d'),
      P('lantern', 252, 430, 0.9, '#ffd166', '#e4572e'),
      P('mushroom', 92, 528, 0.95, '#b388eb', '#fff6e5'),
      P('sign', 516, 400, 0.8, '#8a5a33', '#fdf6d8', true),
      P('crate', 238, 528, 0.8, '#8a5a33', '#e07a5f'),
      P('kite', 300, 170, 0.75, '#6a4c93', '#ffd166'),
      P('flower', 392, 532, 1.0, '#f7b2d9', '#ffd166'),
    ],
    scatter: { kinds: ['mushroom', 'flower', 'pine'], colors: ['#e4572e', '#f7b2d9', '#2d6a4f'], yMin: 496, yMax: 532, count: 8 },
  },
  {
    id: 'kitchen', name: 'Kitchen Morning', tier: 2, seed: 71, horizon: 'wall',
    creature: 'cat', perch: { x: 452, y: 330 },
    palette: { skyTop: '#fde8c9', skyLow: '#fdf0d5', far: '#e9c46a', ground: '#bc6c25' },
    heroes: [
      P('window', 120, 268, 1.2, '#bc6c25', '#ffd166'),
      P('table', 300, 512, 1.15, '#8a5a33', '#e4572e'),
      P('pot', 452, 486, 1.05, '#3d405b', '#e07a5f'),
      P('shelf', 478, 330, 0.85, '#e76f51', '#2a9d8f'),
      P('chair', 196, 528, 0.95, '#bc6c25', '#2a9d8f'),
      P('plant', 84, 528, 1.0, '#588157', '#e76f51'),
      P('bottle', 372, 452, 0.9, '#2a9d8f', '#c9a227'),
      P('bottle', 408, 452, 0.8, '#e4572e', '#fdf6d8'),
      P('clock', 300, 240, 0.72, '#e4572e', '#ffd166'),
      P('book', 516, 528, 0.85, '#e9c46a', '#9d0208'),
      P('lamp', 196, 330, 0.85, '#ffd166', '#bc6c25'),
      P('crate', 116, 522, 0.8, '#b08968', '#e4572e'),
    ],
    scatter: { kinds: ['bottle', 'plant', 'book'], colors: ['#588157', '#3e7d44', '#6a4c93'], yMin: 504, yMax: 530, count: 6 },
  },
  {
    id: 'rooftop', name: 'Rooftop Sunset', tier: 2, seed: 83, horizon: 'roofs',
    creature: 'gull', perch: { x: 120, y: 240 },
    palette: { skyTop: '#6a4c93', skyLow: '#f2a03d', far: '#3d348b', ground: '#5d3f5e' },
    heroes: [
      P('house', 128, 470, 1.1, '#e5989b', '#3d348b'),
      P('telescope', 430, 500, 1.05, '#c9a227', '#6a4c93'),
      P('sun', 300, 250, 1.05, '#ffcf87', '#f2a03d'),
      P('plant', 252, 528, 1.0, '#588157', '#bc6c25'),
      P('plant', 330, 528, 0.85, '#3e7d44', '#9d0208'),
      P('bench', 168, 528, 0.85, '#6b4a2f', '#f7b2d9'),
      P('lantern', 500, 330, 0.9, '#ef476f', '#ffd166'),
      P('lantern', 70, 320, 0.85, '#ffd166', '#e4572e'),
      P('kite', 452, 180, 0.85, '#ef476f', '#118ab2'),
      P('crate', 512, 524, 0.85, '#8a5a33', '#e9c46a'),
      P('balloon', 196, 200, 0.85, '#118ab2', '#ffd166'),
      P('sign', 356, 430, 0.8, '#6a4c93', '#fdf6d8'),
    ],
    scatter: { kinds: ['plant', 'flower', 'crate'], colors: ['#588157', '#ef476f', '#8a5a33'], yMin: 500, yMax: 530, count: 7 },
  },
  {
    id: 'aquarium', name: 'Sunken Aquarium', tier: 3, seed: 97, horizon: 'deep',
    creature: 'fish', perch: { x: 110, y: 220 },
    palette: { skyTop: '#073b4c', skyLow: '#118ab2', far: '#d9b48a', ground: '#0a4d68' },
    heroes: [
      P('fish', 170, 220, 1.1, '#ef476f', '#ffd166'),
      P('fish', 392, 160, 0.9, '#06d6a0', '#118ab2', true),
      P('fish', 300, 320, 0.8, '#b388eb', '#f7b2d9'),
      P('coral', 96, 522, 1.15, '#ef476f', '#ffd166'),
      P('coral', 468, 526, 1.0, '#f2a03d', '#ef476f'),
      P('shell', 238, 528, 1.05, '#f7b2d9', '#e5989b'),
      P('anchor', 356, 526, 0.95, '#5d6d7e', '#ffd166'),
      P('crate', 170, 520, 0.85, '#7d5736', '#ffd166'),
      P('plant', 512, 528, 1.0, '#06d6a0', '#073b4c'),
      P('bottle', 282, 524, 0.85, '#118ab2', '#c9a227'),
      P('mushroom', 420, 530, 0.9, '#b388eb', '#fff6e5'),
      P('lantern', 486, 250, 0.85, '#ffd166', '#ef476f'),
    ],
    scatter: { kinds: ['shell', 'coral', 'plant'], colors: ['#f7b2d9', '#ef476f', '#06d6a0'], yMin: 498, yMax: 532, count: 8 },
  },
  {
    id: 'festival', name: 'Festival Night', tier: 3, seed: 103, horizon: 'roofs', stars: true,
    creature: 'firefly', perch: { x: 280, y: 210 },
    palette: { skyTop: '#1d1b4b', skyLow: '#5e548e', far: '#2b2565', ground: '#3d348b' },
    heroes: [
      P('stall', 120, 478, 1.1, '#ef476f', '#ffd166'),
      P('stall', 428, 478, 1.1, '#118ab2', '#06d6a0'),
      P('lantern', 140, 250, 1.0, '#ef476f', '#ffd166'),
      P('lantern', 280, 210, 1.05, '#ffd166', '#e4572e'),
      P('lantern', 420, 250, 1.0, '#06d6a0', '#ffd166'),
      P('balloon', 84, 360, 0.9, '#ffd166', '#ef476f'),
      P('balloon', 486, 360, 0.9, '#b388eb', '#ffd166'),
      P('moon', 500, 104, 0.85, '#fdf6d8', '#1d1b4b'),
      P('cart', 280, 524, 0.95, '#9d0208', '#ffd166'),
      P('sign', 196, 380, 0.85, '#e4572e', '#fdf6d8'),
      P('crate', 366, 526, 0.85, '#8a5a33', '#ef476f'),
      P('kite', 150, 150, 0.8, '#06d6a0', '#ef476f'),
    ],
    scatter: { kinds: ['lantern', 'flower', 'balloon'], colors: ['#f2a03d', '#ef476f', '#118ab2'], yMin: 300, yMax: 520, count: 7 },
  },
  {
    id: 'workshop', name: 'Clockmaker’s Workshop', tier: 3, seed: 113, horizon: 'wall',
    creature: 'owl', perch: { x: 96, y: 220 },
    palette: { skyTop: '#3d348b', skyLow: '#5e548e', far: '#c9a227', ground: '#4a3728' },
    heroes: [
      P('clock', 110, 516, 1.1, '#c9a227', '#ffd166'),
      P('gear', 268, 220, 1.15, '#c9a227', '#8a6242'),
      P('gear', 392, 300, 0.9, '#b08968', '#5d3f28', true),
      P('gear', 180, 330, 0.75, '#e9c46a', '#8a6242'),
      P('table', 330, 516, 1.1, '#6b4a2f', '#c9a227'),
      P('shelf', 492, 470, 0.95, '#6a4c93', '#e9c46a'),
      P('lamp', 452, 516, 0.95, '#ffd166', '#2e3448', true),
      P('chair', 238, 528, 0.9, '#5d3f28', '#c9a227'),
      P('window', 478, 220, 0.95, '#8a5a33', '#ffd166'),
      P('book', 150, 528, 0.85, '#3d348b', '#ffd166'),
      P('bottle', 300, 452, 0.8, '#2a9d8f', '#c9a227'),
      P('plant', 52, 528, 0.85, '#588157', '#bc6c25'),
    ],
    scatter: { kinds: ['gear', 'book', 'bottle'], colors: ['#b08968', '#6a4c93', '#2a9d8f'], yMin: 470, yMax: 528, count: 6 },
  },
  {
    id: 'observatory', name: 'Observatory Hill', tier: 3, seed: 127, horizon: 'hills', stars: true,
    creature: 'owl', perch: { x: 470, y: 300 },
    palette: { skyTop: '#0b1026', skyLow: '#26355e', far: '#1b2a4a', ground: '#1e3a34' },
    heroes: [
      P('telescope', 180, 500, 1.25, '#c9ced6', '#3d405b'),
      P('planet', 420, 170, 1.1, '#b388eb', '#e9c46a'),
      P('moon', 96, 120, 0.95, '#fdf6d8', '#0b1026'),
      P('rocket', 486, 330, 0.9, '#f4f1e6', '#e4572e'),
      P('pine', 330, 500, 1.1, '#14532d', '#ffd166'),
      P('pine', 64, 480, 0.9, '#1b4332', '#e9c46a'),
      P('house', 452, 492, 0.85, '#e8e2d0', '#3d405b'),
      P('lantern', 268, 440, 0.9, '#ffd166', '#e4572e'),
      P('sign', 120, 400, 0.85, '#3d405b', '#fdf6d8'),
      P('bench', 300, 530, 0.85, '#6b4a2f', '#b388eb'),
      P('mushroom', 196, 532, 0.9, '#06d6a0', '#fff6e5'),
      P('kite', 300, 190, 0.8, '#ef476f', '#ffd166'),
    ],
    scatter: { kinds: ['flower', 'mushroom', 'pine'], colors: ['#b388eb', '#06d6a0', '#14532d'], yMin: 496, yMax: 532, count: 8 },
  },
];

export const TIER_NAMES = { 1: 'Tier I · Gentle', 2: 'Tier II · Tricky', 3: 'Tier III · Devilish' };

// Deterministic filler so every scene feels lived-in, identical in
// both panels. Seeded per scene; never a difference target unless a
// hero slot is short (differences.js prefers heroes).
export function buildProps(scene) {
  const props = scene.heroes.map((h, i) => ({ ...h, hero: true, id: `${scene.id}-h${i}` }));
  let seed = scene.seed * 104729 + 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const { kinds, colors, yMin, yMax, count } = scene.scatter;
  for (let i = 0; i < count; i++) {
    const kind = kinds[i % kinds.length];
    const x = 36 + rnd() * 488;
    const y = yMin + rnd() * (yMax - yMin);
    const s = 0.5 + rnd() * 0.35;
    props.push({
      kind, x, y, s,
      c: colors[i % colors.length],
      c2: colors[(i + 1) % colors.length],
      flip: rnd() > 0.5,
      hero: false,
      id: `${scene.id}-s${i}`,
    });
  }
  // Paint back-to-front so nearer (lower) props overlap farther ones.
  props.sort((a, b) => a.y - b.y);
  return props;
}
