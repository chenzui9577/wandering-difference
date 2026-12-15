// progress.js — save data, stars and the eighteen feats.
// Everything lives in one localStorage key; a fresh browser starts
// with an empty atlas and every feat locked.

const KEY = 'wandering-difference-v1';

export const FEATS = [
  { id: 'first-find', name: 'First Glimpse', desc: 'Find your first difference' },
  { id: 'alive', name: 'Caught It Moving', desc: 'Catch a wandering creature' },
  { id: 'scene-clear', name: 'Scene Swept', desc: 'Clear any scene' },
  { id: 'flawless', name: 'Not One Wrong Click', desc: 'Clear a scene with no mistakes' },
  { id: 'no-hint', name: 'Unaided Eye', desc: 'Clear a scene without a hint' },
  { id: 'speedster', name: 'Ninety Seconds', desc: 'Clear a Campaign scene in under 90s' },
  { id: 'streak-5', name: 'Five in a Row', desc: 'Reach a streak of 5' },
  { id: 'streak-10', name: 'Ten in a Row', desc: 'Reach a streak of 10' },
  { id: 'tier1', name: 'Gentle Shores', desc: 'Clear all Tier I scenes' },
  { id: 'tier2', name: 'Tricky Waters', desc: 'Clear all Tier II scenes' },
  { id: 'tier3', name: 'Devilish Depths', desc: 'Clear all Tier III scenes' },
  { id: 'atlas', name: 'The Whole Atlas', desc: 'Clear all 12 scenes' },
  { id: 'stars-18', name: 'Half the Sky', desc: 'Earn 18 stars' },
  { id: 'stars-36', name: 'Every Star Lit', desc: 'Earn all 36 stars' },
  { id: 'rush-3', name: 'Rush Hour', desc: 'Clear 3 scenes in one Timed Rush' },
  { id: 'zen', name: 'Still Water', desc: 'Clear a scene in Zen mode' },
  { id: 'sharp-eye', name: 'Sharp Eye', desc: 'Use the brass magnifier' },
  { id: 'field-notes', name: 'Field Notes', desc: 'Open the difference journal' },
];

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        return {
          stars: data.stars || {},
          bestTime: data.bestTime || {},
          feats: data.feats || {},
          totalFinds: data.totalFinds || 0,
          muted: Boolean(data.muted),
        };
      }
    }
  } catch {
    // A blocked or corrupt store just means a fresh atlas.
  }
  return { stars: {}, bestTime: {}, feats: {}, totalFinds: 0, muted: false };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Private mode: play on without saving.
  }
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, n) => sum + n, 0);
}

export function clearedCount(progress) {
  return Object.keys(progress.stars).filter((id) => progress.stars[id] > 0).length;
}

// Stars reward a clean, quick hunt: time, mistakes and hints all cost.
export function starsFor({ seconds, mistakes, hints, mode }) {
  if (mode === 'zen') return mistakes === 0 && hints === 0 ? 3 : mistakes + hints <= 3 ? 2 : 1;
  let stars = 3;
  if (seconds > 150 || mistakes >= 2 || hints >= 1) stars = 2;
  if (seconds > 270 || mistakes >= 5 || hints >= 3) stars = 1;
  return stars;
}

// Award a feat if new; returns the feat so the UI can toast it.
export function awardFeat(progress, id) {
  if (progress.feats[id]) return null;
  progress.feats[id] = Date.now();
  return FEATS.find((f) => f.id === id) || null;
}

// Check the collection feats after a scene clear; returns new feats.
export function checkCollectionFeats(progress, scenes) {
  const fresh = [];
  const clearedInTier = (tier) =>
    scenes.filter((s) => s.tier === tier).every((s) => (progress.stars[s.id] || 0) > 0);
  const checks = [
    ['tier1', clearedInTier(1)],
    ['tier2', clearedInTier(2)],
    ['tier3', clearedInTier(3)],
    ['atlas', clearedCount(progress) >= scenes.length],
    ['stars-18', totalStars(progress) >= 18],
    ['stars-36', totalStars(progress) >= 36],
  ];
  for (const [id, ok] of checks) {
    if (ok) {
      const feat = awardFeat(progress, id);
      if (feat) fresh.push(feat);
    }
  }
  return fresh;
}
