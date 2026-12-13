// LANTERN TIDE — boot, fixed-step loop, canvas scaling, sound event routing.
import { VIEW } from './config.js';
import { World } from './world.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { HarbourAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
const world = new World(seed);
if (shot) applyShot(world, shot);
const audio = new HarbourAudio();

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize); resize();
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW.w, r.height / VIEW.h);
  return { x: (e.clientX - r.left - (r.width - VIEW.w * scale) / 2) / scale,
           y: (e.clientY - r.top - (r.height - VIEW.h * scale) / 2) / scale };
}
attachInput(canvas, world, audio, toGame);

const SOUNDS = { cast: 'cast', splash: 'splash', bite: 'bite', hook: 'hook', reel: 'reelTick',
  snap: 'snap', coin: 'coin', buy: 'buy' };
let last = performance.now(), acc = 0, lastMessage = '';
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!shot) { // screenshot states stay frozen and deterministic
    acc += dt;
    while (acc >= 1 / 60) { world.update(1 / 60); acc -= 1 / 60; }
    for (const ev of world.events.splice(0)) {
      if (ev === 'catch') audio.catchJingle(false);
      else if (ev === 'rareCatch') audio.catchJingle(true);
      else if (SOUNDS[ev]) audio[SOUNDS[ev]]();
    }
    if (world.message !== lastMessage) { lastMessage = world.message; status.textContent = world.message; }
  }
  const scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a1424'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - VIEW.w * scale) / 2, (canvas.height - VIEW.h * scale) / 2);
  drawGame(ctx, world);
}
requestAnimationFrame(frame);
