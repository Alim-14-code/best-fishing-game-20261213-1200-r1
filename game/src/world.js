// Game state + simulation: cast, wait, bite window, tension fight, catch, day cycle, shop.
import { SPECIES, UPGRADES, WEATHERS, QUESTS, VIEW } from './config.js';
import { makeRng, clamp } from './random.js';

export class World {
  constructor(seed = 1) {
    this.rng = makeRng(seed);
    this.t = 0; this.phase = 'aim'; // aim|charging|casting|waiting|bite|fight|caught|escaped
    this.day = 1; this.hour = 17.35; this.weather = WEATHERS[0];
    this.coins = 40; this.catches = 0; this.dayEarned = 0; this.dayFish = 0; this.bestKg = 0;
    this.log = []; this.quest = QUESTS[0]; this.questDone = false;
    this.levels = { rod: 0, line: 0, bait: 0, lantern: 0 };
    this.power = 0; this.powerDir = 1; this.aimX = 880;
    this.bobber = { x: 880, y: VIEW.waterY + 6, vx: 0, vy: 0 };
    this.waitTimer = 0; this.biteTimer = 0; this.message = 'Hold SPACE / mouse to charge your cast';
    this.fish = null; this.tension = 0; this.distance = 0; this.surge = 0; this.surgeDir = 1; this.slack = 0;
    this.lastCatch = null; this.panel = null; // null|'log'|'shop'
    this.particles = []; this.ripples = []; this.reelHeld = false; this.lean = 0; this.shake = 0;
    this.ambient = Array.from({ length: 14 }, (_, i) => this.spawnAmbient(i));
    this.events = [];
  }
  spawnAmbient(i = 0) {
    const sp = SPECIES[this.rng.int(0, 7)];
    return { sp, x: this.rng.range(330, 1240), y: VIEW.waterY + 46 + sp.depth * 230 + this.rng.range(-16, 16),
      dir: this.rng.chance(0.5) ? 1 : -1, speed: this.rng.range(9, 30), size: this.rng.range(0.45, 0.95), phase: this.rng.range(0, 6.28) };
  }
  emit(name) { this.events.push(name); }
  tensionLimit() { return 100 + this.levels.line * 14; }
  upgradeCost(u) { return Math.round(u.base * Math.pow(1.75, this.levels[u.id])); }
  startCharge() { if (this.phase === 'aim' && !this.panel) { this.phase = 'charging'; this.power = 0; this.powerDir = 1; } }
  releaseCast() {
    if (this.phase !== 'charging') return;
    const p = 0.25 + this.power * 0.75;
    this.phase = 'casting';
    this.bobber = { x: 300, y: 300, vx: 260 + p * 620, vy: -(260 + p * 300) };
    this.message = 'Cast away…'; this.emit('cast');
  }
  pickSpecies() {
    const h = this.hour + this.levels.lantern * 0.7;
    const pool = SPECIES.map((sp, i) => {
      let w = [26, 22, 18, 12, 9, 5, 4, 2.2, 1.4, 0.45][i];
      if (h < sp.hour[0] - 1 || h > sp.hour[1] + 0.5) w *= 0.06;
      if (i >= 5) w *= 1 + this.levels.bait * 0.85;
      if (this.weather === 'Silver drizzle' && i >= 3) w *= 1.5;
      return { sp, w };
    });
    let total = pool.reduce((a, b) => a + b.w, 0), roll = this.rng.next() * total;
    for (const e of pool) { roll -= e.w; if (roll <= 0) return e.sp; }
    return pool[0].sp;
  }
  makeFish(sp) {
    const kg = this.rng.range(sp.kg[0], sp.kg[1]);
    const value = Math.max(2, Math.round(sp.coins * (0.55 + kg / sp.kg[1])));
    return { sp, kg, value, x: this.bobber.x, y: VIEW.waterY + 40 + sp.depth * 220, dir: -1, fightPhase: this.rng.range(0, 6.28) };
  }
  hook() {
    if (this.phase !== 'bite') return;
    this.phase = 'fight'; this.tension = 34; this.distance = clamp((this.bobber.x - 330) / 7.2, 38, 118); this.slack = 0;
    this.message = 'HOOKED! Hold to reel — ease off in the red, lean ←/→ against the pull';
    this.emit('hook'); this.burst(this.fish.x, VIEW.waterY, '#dff6ff', 22);
  }
  landFish() {
    const f = this.fish;
    this.catches++; this.dayFish++; this.coins += f.value; this.dayEarned += f.value;
    this.bestKg = Math.max(this.bestKg, f.kg);
    const entry = { name: f.sp.name, rarity: f.sp.rarity, kg: f.kg, value: f.value, sp: f.sp, day: this.day,
      time: this.clockText() };
    this.log.unshift(entry); this.lastCatch = entry;
    this.phase = 'caught'; this.message = `${f.sp.name} landed! +${f.value} coins`;
    this.emit(['Rare','Epic','Legendary'].includes(f.sp.rarity) ? 'rareCatch' : 'catch');
    this.burst(430, VIEW.waterY - 30, '#ffd166', 34);
    this.checkQuest();
  }
  loseFish(why) {
    this.phase = 'escaped'; this.message = why; this.emit('snap'); this.shake = 8;
    this.fish = null;
  }
  checkQuest() {
    if (this.questDone) return;
    const q = this.quest;
    const done = q.kind === 'coins' ? this.dayEarned >= q.goal
      : q.kind === 'fish' ? this.dayFish >= q.goal
      : this.log.some((e) => e.day === this.day && ['Rare','Epic','Legendary'].includes(e.rarity));
    if (done) { this.questDone = true; this.coins += 50; this.message += '  •  Quest complete +50!'; this.emit('coin'); }
  }
  buy(index) {
    const u = UPGRADES[index]; if (!u || this.levels[u.id] >= 4) return false;
    const cost = this.upgradeCost(u);
    if (this.coins < cost) { this.message = `Need ${cost} coins for ${u.name}`; return false; }
    this.coins -= cost; this.levels[u.id]++; this.message = `${u.name} upgraded to Lv ${this.levels[u.id]}`;
    this.emit('buy'); return true;
  }
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) this.particles.push({ x, y, vx: this.rng.range(-130, 130), vy: this.rng.range(-190, -30),
      life: this.rng.range(0.4, 1.0), color, r: this.rng.range(1.5, 4) });
  }
  clockText() {
    const h = Math.floor(this.hour), m = Math.floor((this.hour - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  update(dt) {
    this.t += dt;
    this.hour += dt / 95; // a harbour day in ~25 minutes of play
    if (this.hour >= 22) { this.day++; this.hour = 6; this.dayEarned = 0; this.dayFish = 0;
      this.weather = this.rng.pick(WEATHERS); this.quest = this.rng.pick(QUESTS); this.questDone = false;
      this.message = `Day ${this.day} — ${this.weather}. ${this.quest.text}`; }
    for (const a of this.ambient) {
      a.x += a.dir * a.speed * dt; a.phase += dt * 3;
      if (a.x > 1270) a.dir = -1; if (a.x < 320) a.dir = 1;
    }
    this.particles = this.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
    this.ripples = this.ripples.filter((r) => (r.life -= dt) > 0);
    for (const r of this.ripples) r.r += dt * 46;
    this.shake = Math.max(0, this.shake - dt * 22);

    if (this.phase === 'charging') {
      this.power += this.powerDir * dt * 0.85;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.phase === 'casting') {
      const b = this.bobber; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 780 * dt;
      if (b.y >= VIEW.waterY + 4 && b.vy > 0) {
        b.y = VIEW.waterY + 4; this.phase = 'waiting';
        this.waitTimer = Math.max(1.1, this.rng.range(2.2, 5.2) - this.levels.bait * 0.55);
        this.message = 'Waiting… watch the bobber. Press SPACE / click the instant it dips!';
        this.ripples.push({ x: b.x, y: VIEW.waterY + 6, r: 6, life: 1.4 }); this.emit('splash');
      }
    } else if (this.phase === 'waiting') {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        this.fish = this.makeFish(this.pickSpecies());
        this.phase = 'bite'; this.biteTimer = 0.85;
        this.message = '!! BITE !!  SPACE / CLICK NOW';
        this.ripples.push({ x: this.bobber.x, y: VIEW.waterY + 6, r: 10, life: 1.2 }); this.emit('bite');
      }
    } else if (this.phase === 'bite') {
      this.biteTimer -= dt;
      if (this.biteTimer <= 0) { this.phase = 'aim'; this.fish = null; this.message = 'Too slow — it stole the bait. Cast again.'; }
    } else if (this.phase === 'fight' && this.fish) {
      const f = this.fish; f.fightPhase += dt * (1.6 + f.sp.strength);
      this.surge = Math.max(0, Math.sin(f.fightPhase)) ** 2;
      this.surgeDir = Math.sin(f.fightPhase * 0.5) >= 0 ? 1 : -1;
      const counter = this.lean === -this.surgeDir ? 0.55 : this.lean === this.surgeDir ? 1.35 : 1;
      if (this.reelHeld) {
        this.tension += dt * (26 + f.sp.strength * 15 + this.surge * 34) * counter;
        this.distance -= dt * (7.5 + this.levels.rod * 1.6) * (this.tension > this.tensionLimit() * 0.82 ? 0.45 : 1);
        this.slack = 0; if (this.rng.chance(dt * 9)) this.emit('reel');
      } else {
        this.tension -= dt * 34; this.distance += dt * (1.2 + this.surge * 3.4); this.slack += dt;
      }
      this.tension = clamp(this.tension, 0, this.tensionLimit() + 24);
      f.x = 340 + this.distance * 7.2 + Math.sin(f.fightPhase * 1.7) * 26;
      f.y = VIEW.waterY + 34 + f.sp.depth * 205 + Math.sin(f.fightPhase * 2.3) * 22;
      f.dir = this.surgeDir;
      if (this.tension >= this.tensionLimit()) this.loseFish('SNAP! The line broke under the strain.');
      else if (this.slack > 4.5) this.loseFish('It shook the hook loose while the line was slack.');
      else if (this.distance <= 4) this.landFish();
    }
  }
  dismissResult() {
    if (this.phase === 'caught' || this.phase === 'escaped') {
      this.phase = 'aim'; this.fish = null; this.power = 0;
      this.message = 'Hold SPACE / mouse to charge your cast';
    }
  }
}
