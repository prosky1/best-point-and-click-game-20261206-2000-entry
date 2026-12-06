// Deterministic screenshot states selected by ?shot=<name>&seed=1.
import { addItem, showMessage } from './state.js';
import { openDialogue } from './dialogue.js';

export function parseShotRequest() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1');
  return { shot, seed: Number.isFinite(seed) ? seed : 1 };
}

export function applyShotState(state, shotName) {
  state.tick = 120;
  if (shotName === 'cover') {
    state.screen = 'game';
    state.roomId = 'landing';
    state.playerX = 470;
    state.playerY = 545;
    state.facing = 1;
    state.hoveredHotspotId = 'mara';
    addItem(state, 'oil-flask');
    addItem(state, 'coiled-rope');
    state.flags.tookOilFlask = true;
    state.flags.ropeCoiled = true;
    openDialogue(state, 'mara');
    return;
  }
  if (shotName === 'lamproom') {
    state.screen = 'game';
    state.roomId = 'lamproom';
    state.playerX = 560;
    state.playerY = 545;
    state.hoveredHotspotId = 'lantern';
    addItem(state, 'crank-handle');
    addItem(state, 'oil-flask');
    state.flags.tookCrankHandle = true;
    state.flags.tookOilFlask = true;
    state.selectedItemId = 'crank-handle';
    showMessage(state, 'Select the crank handle, then use the Great Lantern to fit it.');
    state.messageTimer = 9999;
    return;
  }
  if (shotName === 'boathouse') {
    state.screen = 'game';
    state.roomId = 'boathouse';
    state.playerX = 600;
    state.playerY = 545;
    state.hoveredHotspotId = 'boat';
    addItem(state, 'coiled-rope');
    state.flags.ropeCoiled = true;
    state.flags.lampLit = true;
    state.flags.crankFitted = true;
    state.flags.lampFilled = true;
    state.flags.signalCodeKnown = true;
    showMessage(state, 'The lantern burns. Launch the rescue boat and signal the Kestrel home.');
    state.messageTimer = 9999;
    return;
  }
  if (shotName === 'ending') {
    state.screen = 'ending';
    state.flags.endingReached = true;
    return;
  }
}
