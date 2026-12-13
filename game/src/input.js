// Keyboard + mouse: hold to charge/reel, release to cast, lean against the fish, panels and shop.
import { VIEW } from './config.js';
export function attachInput(canvas, world, audio, toGame) {
  const press = () => {
    audio.ensure();
    if (world.panel) return;
    if (world.phase === 'aim') world.startCharge();
    else if (world.phase === 'bite') world.hook();
    else if (world.phase === 'fight') world.reelHeld = true;
    else if (world.phase === 'caught' || world.phase === 'escaped') world.dismissResult();
  };
  const release = () => {
    if (world.phase === 'charging') world.releaseCast();
    world.reelHeld = false;
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    if (world.panel === 'shop') {
      // shop rows: x 300..980, first row y 230, each 82 tall
      if (p.x > 324 && p.x < 956 && p.y > 230 && p.y < 230 + 4 * 82) {
        world.buy(Math.floor((p.y - 230) / 82)); return;
      }
      world.panel = null; return;
    }
    if (world.panel === 'log') { world.panel = null; return; }
    press();
  });
  window.addEventListener('pointerup', release);
  canvas.addEventListener('pointermove', (e) => { world.aimX = toGame(e).x; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
    else if (k === 'arrowleft' || k === 'a') world.lean = -1;
    else if (k === 'arrowright' || k === 'd') world.lean = 1;
    else if (k === 'l' || k === 'tab') { e.preventDefault(); world.panel = world.panel === 'log' ? null : 'log'; }
    else if (k === 'b') world.panel = world.panel === 'shop' ? null : 'shop';
    else if (k === 'escape') world.panel = null;
    else if (k === 'm') { audio.muted = !audio.muted; world.message = audio.muted ? 'Sound off' : 'Sound on'; }
    else if (['1', '2', '3', '4'].includes(k) && world.panel === 'shop') world.buy(Number(k) - 1);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'enter') release();
    if (k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') world.lean = 0;
  });
  return { press, release };
}
export { VIEW };
