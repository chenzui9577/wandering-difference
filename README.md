# wandering-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chenzui9577/wandering-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/chenzui9577/wandering-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

THE WANDERING DIFFERENCE — 12 HAND-DRAWN SCENES, 144 DIFFERENCES, ONE MOVING DIFFERENCE IN EVERY SCENE. Inside: 3 modes, 18 feats, 36 stars, hints, streaks, a brass magnifier and a field journal. Compare two pictures side by side and click what changed; eleven differences are painted mutations (recoloured, hidden, shrunk, grown, shifted, flipped) and the twelfth is a living creature — a gull, a cat, a butterfly, a goldfish, an owl, a firefly — that roams the right-hand picture trailing sparks while its perch sits empty on the left. Catch it mid-wander, or click the empty perch. Campaign hunts earn stars, Timed Rush gives 90 seconds and +4s per find across endless scenes, Zen removes the clock. Hover either picture for a brass magnifier lens, keep a field journal of every difference you have named (J), and mind the clock: wrong clicks cost time and shake the hunt, hints cost points, streaks multiply the score but cool after nine quiet seconds, every tier has a par time to beat, and progress saves between visits.

## Run it

```sh
node serve.ts
# then open http://localhost:8096
```

No build step and no network: `game/index.html` plus its ES modules are the whole game, painted on one canvas with synthesized WebAudio sound.

## Layout

- `game/src/paint.js` — every brushstroke: backdrops, thirty-odd props, the six wandering creatures
- `game/src/scenes.js` — the twelve places, three difficulty tiers, hand-placed casts
- `game/src/differences.js` — mutation planning, the creature's figure-eight, hit testing
- `game/src/progress.js` — save data, star rules, the sixteen feats
- `game/src/audio.js` — synthesized chimes that climb with your streak
- `game/src/main.js` — atlas, hunt screen, results, input, screenshot staging
- `main.ts` — hands the game in: copies `game/` and `screenshots/` out and writes the dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=32mtbevd&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
