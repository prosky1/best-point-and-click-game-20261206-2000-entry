// Room definitions: painted-scene layout data and hotspot tables for the three connected rooms.
import { hasItem, addItem, removeItem, showMessage } from './state.js';

export const ROOMS = {
  landing: {
    id: 'landing',
    name: 'Lighthouse Landing',
    subtitle: 'The stone stair meets the sea.',
    skyTop: '#131c2e',
    skyBottom: '#2a3854',
    floorY: 560,
    exits: [{ to: 'lamproom', label: 'Climb to the Lamp Room', x: 1080, y: 300, w: 160, h: 260 }],
    hotspots: [
      { id: 'mara', verb: 'Talk to', name: 'Mara the Keeper', x: 620, y: 360, w: 130, h: 210, walkX: 560, walkY: 545 },
      { id: 'crank', verb: 'Take', name: 'Brass Crank Handle', x: 300, y: 470, w: 150, h: 70, walkX: 340, walkY: 545 },
      { id: 'door-landing', verb: 'Go through', name: 'Lamp Room Door', x: 1080, y: 300, w: 160, h: 260, walkX: 1040, walkY: 545 }
    ]
  },
  lamproom: {
    id: 'lamproom',
    name: 'Lamp Room',
    subtitle: 'The great lantern waits in the dark.',
    skyTop: '#1a1f33',
    skyBottom: '#33304a',
    floorY: 560,
    exits: [{ to: 'landing', label: 'Descend to the Landing', x: 40, y: 300, w: 160, h: 260 }],
    hotspots: [
      { id: 'lantern', verb: 'Use', name: 'Great Lantern', x: 520, y: 200, w: 240, h: 260, walkX: 560, walkY: 545 },
      { id: 'flask', verb: 'Take', name: 'Oil Flask', x: 880, y: 470, w: 120, h: 80, walkX: 860, walkY: 545 },
      { id: 'door-lamp', verb: 'Go through', name: 'Landing Door', x: 40, y: 300, w: 160, h: 260, walkX: 230, walkY: 545 }
    ]
  },
  boathouse: {
    id: 'boathouse',
    name: 'Boathouse',
    subtitle: 'A small boat rocks against the piles.',
    skyTop: '#16202f',
    skyBottom: '#2c3d55',
    floorY: 560,
    exits: [{ to: 'landing', label: 'Return to the Landing', x: 40, y: 300, w: 160, h: 260 }],
    hotspots: [
      { id: 'boat', verb: 'Use', name: 'Rescue Boat', x: 480, y: 430, w: 380, h: 140, walkX: 600, walkY: 545 },
      { id: 'rope', verb: 'Take', name: 'Coiled Rope', x: 920, y: 470, w: 140, h: 70, walkX: 880, walkY: 545 },
      { id: 'door-boat', verb: 'Go through', name: 'Landing Door', x: 40, y: 300, w: 160, h: 260, walkX: 230, walkY: 545 }
    ]
  }
};

export function visibleHotspots(state) {
  const room = ROOMS[state.roomId];
  return room.hotspots.filter((h) => {
    if (h.id === 'crank' && state.flags.tookCrankHandle) return false;
    if (h.id === 'flask' && state.flags.tookOilFlask) return false;
    if (h.id === 'rope' && state.flags.ropeCoiled) return false;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function interactWithHotspot(state, hotspot, openDialogue, playSound) {
  const f = state.flags;
  if (hotspot.id === 'crank') {
    f.tookCrankHandle = true;
    addItem(state, 'crank-handle');
    showMessage(state, 'You take the brass crank handle. It is heavy and warm from the sun.');
    playSound('pickup');
    return;
  }
  if (hotspot.id === 'flask') {
    f.tookOilFlask = true;
    addItem(state, 'oil-flask');
    showMessage(state, 'You take the oil flask. Half full — just enough for one lighting.');
    playSound('pickup');
    return;
  }
  if (hotspot.id === 'rope') {
    f.ropeCoiled = true;
    addItem(state, 'coiled-rope');
    showMessage(state, 'You coil the rope neatly over your shoulder.');
    playSound('pickup');
    return;
  }
  if (hotspot.id === 'mara') {
    openDialogue(state, 'mara');
    playSound('talk');
    return;
  }
  if (hotspot.id === 'door-landing') {
    state.roomId = 'lamproom';
    state.playerX = 260;
    state.playerY = 540;
    showMessage(state, 'You climb the iron stair into the Lamp Room.');
    playSound('door');
    return;
  }
  if (hotspot.id === 'door-lamp' || hotspot.id === 'door-boat') {
    state.roomId = 'landing';
    state.playerX = 1010;
    state.playerY = 540;
    showMessage(state, 'You return to the Lighthouse Landing.');
    playSound('door');
    return;
  }
  if (hotspot.id === 'lantern') {
    useLantern(state, playSound);
    return;
  }
  if (hotspot.id === 'boat') {
    useBoat(state, playSound);
    return;
  }
}

function useLantern(state, playSound) {
  const f = state.flags;
  if (f.lampLit) {
    showMessage(state, 'The lantern burns bright. Its beam sweeps the harbour mouth.');
    return;
  }
  if (state.selectedItemId === 'crank-handle' && !f.crankFitted) {
    f.crankFitted = true;
    removeItem(state, 'crank-handle');
    showMessage(state, 'The crank handle slots onto the lantern winch with a solid clunk.');
    playSound('success');
    return;
  }
  if (state.selectedItemId === 'oil-flask' && !f.lampFilled) {
    f.lampFilled = true;
    removeItem(state, 'oil-flask');
    showMessage(state, 'You pour the oil into the lantern reservoir. The wick drinks it in.');
    playSound('success');
    return;
  }
  if (!f.crankFitted) {
    showMessage(state, 'The lantern winch is bare — its crank handle is missing. Select the handle, then use the lantern.');
    return;
  }
  if (!f.lampFilled) {
    showMessage(state, 'The lantern is dry. It needs oil before it can burn.');
    return;
  }
  f.lampLit = true;
  showMessage(state, 'You crank the winch and strike the wick. The Great Lantern blazes to life!');
  playSound('success');
}

function useBoat(state, playSound) {
  const f = state.flags;
  if (!f.lampLit) {
    showMessage(state, 'You cannot launch in the dark. Light the Great Lantern first so the channel is visible.');
    return;
  }
  if (!hasItem(state, 'coiled-rope')) {
    showMessage(state, 'The boat needs a mooring rope before it can be launched safely.');
    return;
  }
  if (!f.signalCodeKnown) {
    showMessage(state, 'You do not know the harbour signal code. Mara can teach it to you.');
    return;
  }
  f.endingReached = true;
  state.screen = 'ending';
  playSound('success');
}

export function openBoathouse(state, playSound) {
  if (state.flags.boathouseUnlocked) {
    state.roomId = 'boathouse';
    state.playerX = 260;
    state.playerY = 540;
    showMessage(state, 'You enter the Boathouse.');
    playSound('door');
    return true;
  }
  showMessage(state, 'The boathouse door is padlocked. Mara holds the key.');
  return false;
}
