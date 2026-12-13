// Deterministic screenshot states (?shot=cover|fight|catch|shop&seed=1): a rich mid-game harbour,
// so every frame shows water, line, a fish, counted catches and the day's worth.
import { SPECIES, VIEW } from './config.js';

const HISTORY = [
  ['koi', 2.61, 34, '17:12'], ['perch', 1.18, 10, '16:48'], ['bream', 2.04, 21, '16:20'],
  ['darter', 0.74, 12, '15:57'], ['minnow', 0.52, 6, '15:31'], ['eel', 3.18, 47, '17:44'],
  ['perch', 1.42, 12, '15:05'],
];
function seedHistory(w) {
  w.day = 3; w.catches = 7; w.dayFish = 7; w.coins = 342; w.dayEarned = 142; w.bestKg = 3.18;
  w.levels = { rod: 1, line: 1, bait: 1, lantern: 0 };
  w.log = HISTORY.map(([id, kg, value, time]) => {
    const sp = SPECIES.find((s) => s.id === id);
    return { name: sp.name, rarity: sp.rarity, kg, value, sp, day: 3, time };
  });
}
export function applyShot(w, name) {
  w.t = 4.2; seedHistory(w);
  if (name === 'cover') {
    w.hour = 17.85; w.showTitle = true; w.panel = 'log';
    w.phase = 'fight'; w.tension = 46; w.distance = 34; w.surge = 0.3; w.surgeDir = 1; w.lean = -1;
    const sp = SPECIES.find((s) => s.id === 'koi');
    w.fish = { sp, kg: 2.9, value: 38, x: 585, y: VIEW.waterY + 92, dir: 1, fightPhase: 1.2 };
    w.message = 'A Lantern Koi is on the line!';
  } else if (name === 'fight') {
    w.hour = 18.55; w.phase = 'fight'; w.tension = 88; w.distance = 57; w.surge = 0.92; w.surgeDir = 1; w.lean = -1; w.reelHeld = true;
    const sp = SPECIES.find((s) => s.id === 'sword');
    w.fish = { sp, kg: 7.4, value: 108, x: 800, y: VIEW.waterY + 112, dir: 1, fightPhase: 2.4 };
    w.message = 'HOOKED! Hold to reel — ease off in the red, lean ←/→ against the pull';
    w.burst(800, VIEW.waterY + 4, '#dff6ff', 16);
  } else if (name === 'catch') {
    w.hour = 19.15; w.phase = 'caught'; w.panel = 'log';
    w.catches = 8; w.dayFish = 8; w.coins = 447; w.dayEarned = 247; w.bestKg = 4.36;
    const sp = SPECIES.find((s) => s.id === 'ghost');
    const entry = { name: sp.name, rarity: sp.rarity, kg: 4.36, value: 105, sp, day: 3, time: '19:09' };
    w.log.unshift(entry); w.lastCatch = entry;
    w.message = 'Ghost Lanternfish landed! +105 coins';
    w.burst(452, VIEW.waterY - 60, '#ffd166', 26);
  } else if (name === 'shop') {
    w.hour = 18.25; w.phase = 'waiting'; w.panel = 'shop';
    w.bobber = { x: 1046, y: VIEW.waterY + 4, vx: 0, vy: 0 };
    w.ripples.push({ x: 1046, y: VIEW.waterY + 6, r: 18, life: 1 });
    w.message = 'The harbour shop — spend today’s haul';
  }
  return w;
}
