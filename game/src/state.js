// Game state factory and seeded random generator used by deterministic screenshot mode.
export function createGameState() {
  return {
    roomId: 'landing',
    playerX: 240,
    playerY: 540,
    targetX: null,
    targetY: null,
    pendingAction: null,
    facing: 1,
    walking: false,
    tick: 0,
    mouseX: 0,
    mouseY: 0,
    hoveredHotspotId: null,
    focusedHotspotIndex: -1,
    inventoryFocusIndex: -1,
    selectedItemId: null,
    dialogue: null,
    flags: {
      metMara: false,
      heardStormWarning: false,
      tookCrankHandle: false,
      tookOilFlask: false,
      crankFitted: false,
      lampFilled: false,
      lampLit: false,
      signalCodeKnown: false,
      boathouseUnlocked: false,
      ropeCoiled: false,
      endingReached: false,
      maraTrust: 0
    },
    inventory: [],
    message: '',
    messageTimer: 0,
    screen: 'game',
    shotMode: null,
    seed: 1
  };
}

export function seededRandom(seed) {
  let value = seed >>> 0;
  return function nextSeededValue() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItemId === itemId) state.selectedItemId = null;
}

export function showMessage(state, text) {
  state.message = text;
  state.messageTimer = 240;
}
