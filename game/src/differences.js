// differences.js — how a scene becomes a puzzle.
// Eleven props are mutated on the right-hand panel (recoloured, hidden,
// shrunk, grown, shifted or flipped); the twelfth difference is the
// living creature, which wanders the right panel while its perch sits
// empty on the left. Every scene therefore holds exactly 12
// differences, and 12 scenes make 144.

export const DIFFS_PER_SCENE = 12;
export const STATIC_DIFFS = 11;

const RECOLOURS = [
  '#e4572e', '#2a9d8f', '#6a4c93', '#ef476f', '#118ab2',
  '#e9c46a', '#588157', '#bc6c25', '#b388eb', '#06d6a0',
];

const MUTATION_CYCLE = [
  'recolour', 'hide', 'shrink', 'shift', 'recolour', 'grow',
  'flip', 'hide', 'recolour', 'shift', 'shrink',
];

// Pick eleven well-spread hero props to mutate. Spreading matters:
// clustered differences feel unfair, and the cover screenshot should
// show markers across the whole picture.
export function planDifferences(scene, props) {
  const heroes = props.filter((p) => p.hero);
  let seed = scene.seed * 31337 + 101;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  // Shuffle a copy, then greedily accept props far from accepted ones.
  const pool = heroes.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const chosen = [];
  for (const minDist of [150, 118, 92, 64, 0]) {
    for (const prop of pool) {
      if (chosen.length >= STATIC_DIFFS) break;
      if (chosen.includes(prop)) continue;
      const clear = chosen.every(
        (c) => Math.hypot(c.x - prop.x, (c.y - 40) - (prop.y - 40)) >= minDist,
      );
      if (clear) chosen.push(prop);
    }
    if (chosen.length >= STATIC_DIFFS) break;
  }

  const diffs = chosen.map((prop, i) => {
    const kind = MUTATION_CYCLE[i % MUTATION_CYCLE.length];
    const mutated = { ...prop };
    let note = '';
    if (kind === 'recolour') {
      const next = RECOLOURS.find((c) => c !== prop.c && c !== prop.c2) || '#e4572e';
      mutated.c = RECOLOURS[(RECOLOURS.indexOf(next) + i * 3) % RECOLOURS.length];
      if (mutated.c === prop.c) mutated.c = '#ef476f';
      note = `the ${prop.kind} changed colour`;
    } else if (kind === 'hide') {
      mutated.hidden = true;
      note = `the ${prop.kind} vanished`;
    } else if (kind === 'shrink') {
      mutated.s = prop.s * 0.58;
      note = `the ${prop.kind} shrank`;
    } else if (kind === 'grow') {
      mutated.s = prop.s * 1.42;
      note = `the ${prop.kind} grew`;
    } else if (kind === 'shift') {
      mutated.x = prop.x + (prop.x < 280 ? 44 : -44);
      note = `the ${prop.kind} moved`;
    } else if (kind === 'flip') {
      mutated.flip = !prop.flip;
      note = `the ${prop.kind} turned around`;
    }
    return {
      index: i,
      propId: prop.id,
      kind,
      note,
      // Marker anchor: the middle of the prop, roughly.
      x: prop.x,
      y: prop.y - 44 * prop.s,
      radius: Math.max(30, 44 * prop.s),
      mutated,
    };
  });

  // The living twelfth.
  diffs.push({
    index: STATIC_DIFFS,
    propId: 'creature',
    kind: 'alive',
    note: `the ${scene.creature} left its perch and wanders`,
    x: scene.perch.x,
    y: scene.perch.y,
    radius: 42,
    mutated: null,
  });
  return diffs;
}

// The right panel's prop list: same props, with mutations applied.
export function mutatedProps(props, diffs) {
  const byId = new Map(diffs.filter((d) => d.mutated).map((d) => [d.propId, d.mutated]));
  return props
    .map((p) => byId.get(p.id) || p)
    .filter((p) => !p.hidden);
}

// Where the creature is right now: a lazy figure-eight around its
// perch, wide enough to cross the panel, slow enough to click.
// Returns position plus horizontal heading for facing.
export function creatureAt(scene, t) {
  const cx = 280;
  const cy = Math.min(330, Math.max(150, scene.perch.y));
  const a = t * 0.00042;
  const x = cx + Math.sin(a) * 196;
  const y = cy + Math.sin(a * 2) * 74 + Math.sin(t * 0.0011) * 8;
  const heading = Math.cos(a);
  return { x, y, heading };
}

// Hit test a panel-local click against the unfound differences.
// The creature can be caught on either panel: on the right where it
// wanders, on the left at its empty perch.
export function hitDifference(diffs, found, scene, t, panel, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of diffs) {
    if (found.has(diff.index)) continue;
    let tx = diff.x;
    let ty = diff.y;
    if (diff.kind === 'alive' && panel === 'right') {
      const c = creatureAt(scene, t);
      tx = c.x;
      ty = c.y;
    }
    if (diff.kind === 'shift' && panel === 'right') {
      tx = diff.mutated.x;
    }
    const dist = Math.hypot(x - tx, y - ty);
    if (dist <= diff.radius && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}
