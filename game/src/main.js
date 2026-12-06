// Entry point: game loop, movement update and event wiring for The Brass Lantern.
import { createGameState } from './state.js';
import { renderGame } from './render.js';
import { canvasPoint, handleMouseMove, handleMouseClick, handleKeyDown, arriveAtPendingAction, tryEnterBoathouse } from './input.js';
import { playSound, startAmbience } from './audio.js';
import { parseShotRequest, applyShotState } from './shots.js';
import { PLAYER_WALK_SPEED } from './config.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let state = createGameState();
const shotRequest = parseShotRequest();
state.seed = shotRequest.seed;
if (shotRequest.shot) {
  state.shotMode = shotRequest.shot;
  applyShotState(state, shotRequest.shot);
} else {
  state.screen = 'title';
}

let lastTimestamp = 0;
let ambienceStarted = false;

function restartGame() {
  state = createGameState();
  state.screen = 'title';
}

function updateMovement(dt) {
  if (state.targetX === null || state.targetY === null) {
    state.walking = false;
    return;
  }
  const dx = state.targetX - state.playerX;
  const dy = state.targetY - state.playerY;
  const distance = Math.hypot(dx, dy);
  if (distance < 6) {
    state.playerX = state.targetX;
    state.playerY = state.targetY;
    state.targetX = null;
    state.targetY = null;
    state.walking = false;
    arriveAtPendingAction(state, playSound);
    tryEnterBoathouse(state, playSound);
    return;
  }
  const step = Math.min(distance, PLAYER_WALK_SPEED * dt);
  state.playerX += (dx / distance) * step;
  state.playerY += (dy / distance) * step;
  state.facing = dx >= 0 ? 1 : -1;
  state.walking = true;
  if (state.tick % 18 === 0) playSound('step');
}

function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  if (!state.shotMode) {
    state.tick++;
    if (state.messageTimer > 0) state.messageTimer--;
    updateMovement(dt);
  }
  renderGame(ctx, state);
  canvas.style.cursor = state.hoveredHotspotId ? 'pointer' : 'default';
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(canvas, event);
  handleMouseMove(state, p.x, p.y);
});

canvas.addEventListener('click', (event) => {
  if (!ambienceStarted) { startAmbience(); ambienceStarted = true; }
  const p = canvasPoint(canvas, event);
  handleMouseClick(state, p.x, p.y, playSound, restartGame);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab' || event.key === ' ') event.preventDefault();
  handleKeyDown(state, event.key, playSound, restartGame);
});

requestAnimationFrame(frame);
