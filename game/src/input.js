// Mouse and keyboard input: click-to-walk, hover verbs, Tab cycling, dialogue keys.
import { hotspotAt, visibleHotspots, interactWithHotspot, openBoathouse } from './scenes.js';
import { inventoryItemAt, selectInventoryItem } from './inventory.js';
import { openDialogue, closeDialogue, chooseDialogueOption, currentDialogueNode } from './dialogue.js';
import { showMessage } from './state.js';
import { INVENTORY_BAR_Y, CANVAS_W } from './config.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
}

export function handleMouseMove(state, x, y) {
  state.mouseX = x;
  state.mouseY = y;
  const h = hotspotAt(state, x, y);
  state.hoveredHotspotId = h ? h.id : null;
}

export function handleMouseClick(state, x, y, playSound, restartGame) {
  if (state.screen === 'title') {
    state.screen = 'game';
    playSound('click');
    return;
  }
  if (state.screen === 'ending') {
    restartGame();
    return;
  }
  if (state.dialogue) {
    const node = currentDialogueNode(state);
    if (node && node.choices) {
      const idx = Math.floor((y - 574) / 24);
      if (idx >= 0 && idx < node.choices.length && y >= 560) {
        chooseDialogueOption(state, idx, playSound);
        return;
      }
    }
    return;
  }
  if (y >= INVENTORY_BAR_Y) {
    const itemId = inventoryItemAt(state, x, y);
    if (itemId) {
      selectInventoryItem(state, itemId);
      playSound('click');
    }
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    state.targetX = hotspot.walkX;
    state.targetY = hotspot.walkY;
    state.pendingAction = hotspot.id;
    state.walking = true;
    playSound('click');
    return;
  }
  state.targetX = Math.min(Math.max(x, 40), CANVAS_W - 40);
  state.targetY = 545;
  state.pendingAction = null;
  state.walking = true;
  playSound('click');
}

export function handleKeyDown(state, key, playSound, restartGame) {
  if (state.screen === 'title') {
    state.screen = 'game';
    return;
  }
  if (state.screen === 'ending') {
    if (key === 'Enter' || key === ' ') restartGame();
    return;
  }
  if (state.dialogue) {
    if (key === 'Escape') { closeDialogue(state); return; }
    if (key === '1' || key === '2' || key === '3') {
      chooseDialogueOption(state, Number(key) - 1, playSound);
      return;
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const node = currentDialogueNode(state);
      if (node && node.choices) {
        const n = node.choices.length;
        state.dialogue.choiceIndex = (state.dialogue.choiceIndex + (key === 'ArrowDown' ? 1 : -1) + n) % n;
      }
      return;
    }
    if (key === 'Enter' || key === ' ') {
      chooseDialogueOption(state, state.dialogue.choiceIndex, playSound);
      return;
    }
    return;
  }
  const step = 26;
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') { state.targetX = Math.max(40, state.playerX - step * 3); state.targetY = 545; state.walking = true; state.facing = -1; }
  else if (key === 'ArrowRight' || key === 'd' || key === 'D') { state.targetX = Math.min(CANVAS_W - 40, state.playerX + step * 3); state.targetY = 545; state.walking = true; state.facing = 1; }
  else if (key === 'ArrowUp' || key === 'w' || key === 'W') { state.targetY = Math.max(470, state.playerY - step); state.walking = true; }
  else if (key === 'ArrowDown' || key === 's' || key === 'S') { state.targetY = Math.min(560, state.playerY + step); state.walking = true; }
  else if (key === 'Tab') {
    const list = visibleHotspots(state);
    state.focusedHotspotIndex = (state.focusedHotspotIndex + 1) % list.length;
    const h = list[state.focusedHotspotIndex];
    state.hoveredHotspotId = h ? h.id : null;
  }
  else if (key === 'Enter' || key === ' ') {
    const list = visibleHotspots(state);
    const h = list[state.focusedHotspotIndex] || hotspotAt(state, state.mouseX, state.mouseY);
    if (h) {
      state.targetX = h.walkX;
      state.targetY = h.walkY;
      state.pendingAction = h.id;
      state.walking = true;
    }
  }
  else if (key === 'i' || key === 'I') {
    if (state.inventory.length > 0) {
      state.inventoryFocusIndex = (state.inventoryFocusIndex + 1) % state.inventory.length;
      selectInventoryItem(state, state.inventory[state.inventoryFocusIndex]);
    }
  }
  else if (key === 'Escape') {
    state.selectedItemId = null;
    state.focusedHotspotIndex = -1;
  }
}

export function arriveAtPendingAction(state, playSound) {
  if (!state.pendingAction) return;
  const list = visibleHotspots(state);
  const hotspot = list.find((h) => h.id === state.pendingAction);
  state.pendingAction = null;
  if (!hotspot) return;
  if (hotspot.id === 'door-landing' && state.roomId === 'landing') {
    // Landing door leads to Lamp Room; boathouse is reached by walking right off-screen edge.
    interactWithHotspot(state, hotspot, openDialogue, playSound);
    return;
  }
  interactWithHotspot(state, hotspot, openDialogue, playSound);
}

export function tryEnterBoathouse(state, playSound) {
  if (state.roomId === 'landing' && state.playerX >= CANVAS_W - 60 && !state.dialogue) {
    openBoathouse(state, playSound);
  }
}
