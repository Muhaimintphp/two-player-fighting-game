// Ember Clash — bootstrap: wire the canvas, the keyboard, the game
// state machine and the renderer together, then run the frame loop.
// The loop reads intents from the keyboard each frame, steps the
// match, draws it, and clears the frame's pressed keys.

import { CFG, KEYS_P1, KEYS_P2 } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { drawGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const game = new Game();

const params = new URLSearchParams(window.location.search);
applyShot(game, params);

function intentFromKeys(keys) {
  return {
    left: input.down(keys.left),
    right: input.down(keys.right),
    jump: input.pressed(keys.jump),
    block: input.down(keys.block),
    punch: input.pressed(keys.punch),
    kick: input.pressed(keys.kick),
  };
}

const FIGHT_BUTTON = { x: 510, y: 510, w: 260, h: 64 };
const REMATCH_BUTTON = { x: 490, y: 420, w: 300, h: 60 };

function handleMenus() {
  if (game.state === 'title') {
    if (input.pressed('Enter') || input.pressed('Space') || input.anyClick()) {
      game.sfx.unlock();
      game.sfx.click();
      game.startMatch();
    }
  } else if (game.state === 'matchEnd') {
    if (input.pressed('KeyR') || input.clickedRect(REMATCH_BUTTON.x, REMATCH_BUTTON.y, REMATCH_BUTTON.w, REMATCH_BUTTON.h)) {
      game.sfx.unlock();
      game.sfx.click();
      game.startMatch();
    }
  } else if (game.state === 'fight' || game.state === 'roundEnd') {
    if (input.pressed('KeyR')) {
      game.startMatch();
    }
    game.sfx.unlock();
  }
}

let last = performance.now();
let frames = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  handleMenus();
  game.update(dt, intentFromKeys(KEYS_P1), intentFromKeys(KEYS_P2));
  ctx.clearRect(0, 0, CFG.width, CFG.height);
  drawGame(ctx, game);
  input.endFrame();
  frames++;
  // The screenshot driver waits for this flag; ten frames is enough
  // for the canvas to have painted the staged scene.
  if (frames >= 10) window.__shotReady = true;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
