// Canvas painting: layered gradients, noise texture, lighting and focal-point composition.
import { CANVAS_W, CANVAS_H, PALETTE, INVENTORY_BAR_Y, FONT_TITLE, FONT_HEADING, FONT_BODY, FONT_SMALL, FONT_LABEL, FONT_HOTSPOT } from './config.js';
import { ROOMS, visibleHotspots } from './scenes.js';
import { drawPlayerCharacter, drawMaraCharacter } from './characters.js';
import { drawInventoryStrip, ITEM_NAMES } from './inventory.js';
import { currentDialogueNode } from './dialogue.js';
import { seededRandom } from './state.js';

function paintSky(ctx, room) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, room.skyTop);
  g.addColorStop(0.6, room.skyBottom);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function paintNoiseTexture(ctx, seed) {
  const rng = seededRandom(seed);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 260; i++) {
    ctx.fillRect(rng() * CANVAS_W, rng() * CANVAS_H, 2, 2);
  }
}

function paintSea(ctx, tick) {
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(0, 560, CANVAS_W, 88);
  ctx.strokeStyle = PALETTE.seaFoam;
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 16) {
      const y = 580 + row * 22 + Math.sin((x + tick * 2) * 0.03 + row) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.35;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function paintStoneFloor(ctx, floorY) {
  ctx.fillStyle = PALETTE.stoneWall;
  ctx.fillRect(0, floorY, CANVAS_W, CANVAS_H - floorY - 72);
  ctx.fillStyle = PALETTE.stoneShadow;
  for (let x = 0; x < CANVAS_W; x += 90) ctx.fillRect(x, floorY + 30, 84, 4);
  for (let x = 45; x < CANVAS_W; x += 90) ctx.fillRect(x, floorY + 62, 84, 4);
}

function paintLighthouseTower(ctx, lampLit, tick) {
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(150, 560);
  ctx.lineTo(185, 190);
  ctx.lineTo(285, 190);
  ctx.lineTo(320, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b84a3c';
  ctx.fillRect(172, 300, 126, 46);
  ctx.fillRect(182, 420, 106, 46);
  ctx.fillStyle = PALETTE.stoneShadow;
  ctx.fillRect(205, 470, 60, 90);
  if (lampLit) {
    const pulse = 0.55 + Math.sin(tick * 0.08) * 0.12;
    const glow = ctx.createRadialGradient(235, 160, 8, 235, 160, 260);
    glow.addColorStop(0, 'rgba(255,202,106,' + pulse + ')');
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(235, 160, 20, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#2c3242';
    ctx.beginPath();
    ctx.arc(235, 160, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(215, 120, 40, 14);
}

function paintLanternCloseup(ctx, flags, tick) {
  const cx = 640, cy = 300;
  if (flags.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 340);
    glow.addColorStop(0, 'rgba(255,202,106,0.75)');
    glow.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 90, cy - 110, 180, 220);
  ctx.fillStyle = flags.lampLit ? PALETTE.brassBright : '#3a4152';
  ctx.fillRect(cx - 66, cy - 86, 132, 172);
  ctx.fillStyle = PALETTE.inkDark;
  ctx.fillRect(cx - 100, cy - 126, 200, 18);
  ctx.fillRect(cx - 100, cy + 108, 200, 18);
  if (flags.crankFitted) {
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + 90, cy + 60);
    ctx.lineTo(cx + 150, cy + 60);
    ctx.lineTo(cx + 150, cy + 100);
    ctx.stroke();
  }
  if (flags.lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 22, 44 + Math.sin(tick * 0.2) * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBoat(ctx, tick) {
  const bob = Math.sin(tick * 0.05) * 4;
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.moveTo(500, 500 + bob);
  ctx.lineTo(840, 500 + bob);
  ctx.lineTo(790, 545 + bob);
  ctx.lineTo(550, 545 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(500, 492 + bob, 340, 12);
  ctx.fillStyle = PALETTE.paperCream;
  ctx.beginPath();
  ctx.moveTo(660, 492 + bob);
  ctx.lineTo(660, 400 + bob);
  ctx.lineTo(730, 492 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(655, 395 + bob, 8, 100);
}

function paintHotspotObject(ctx, hotspot, state) {
  if (hotspot.id === 'crank') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(hotspot.x + 20, hotspot.y + 45);
    ctx.lineTo(hotspot.x + 100, hotspot.y + 45);
    ctx.lineTo(hotspot.x + 100, hotspot.y + 20);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(hotspot.x + 20, hotspot.y + 45, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hotspot.id === 'flask') {
    ctx.fillStyle = '#7a9e7e';
    ctx.fillRect(hotspot.x + 35, hotspot.y + 25, 50, 55);
    ctx.fillRect(hotspot.x + 50, hotspot.y + 8, 20, 18);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(hotspot.x + 40, hotspot.y + 45, 40, 28);
  }
  if (hotspot.id === 'rope') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 7;
    for (let r = 12; r <= 34; r += 11) {
      ctx.beginPath();
      ctx.arc(hotspot.x + 70, hotspot.y + 38, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (hotspot.id === 'door-landing' || hotspot.id === 'door-lamp' || hotspot.id === 'door-boat') {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(hotspot.x + 18, hotspot.y, hotspot.w - 36, hotspot.h);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(hotspot.x + 30, hotspot.y + 14, hotspot.w - 60, hotspot.h - 28);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(hotspot.x + hotspot.w - 52, hotspot.y + hotspot.h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHotspotHighlights(ctx, state) {
  const list = visibleHotspots(state);
  list.forEach((h, index) => {
    const active = state.hoveredHotspotId === h.id || state.focusedHotspotIndex === index;
    ctx.strokeStyle = active ? PALETTE.brassBright : 'rgba(255,215,122,0.55)';
    ctx.lineWidth = active ? 4 : 2;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(h.x, h.y, h.w, h.h);
    ctx.setLineDash([]);
    if (active) {
      ctx.fillStyle = PALETTE.hotspotGlow;
      ctx.fillRect(h.x, h.y, h.w, h.h);
    }
    const label = h.verb + ' ' + h.name;
    ctx.font = FONT_HOTSPOT;
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(Math.max(h.x, 8), CANVAS_W - w - 8);
    const ly = Math.max(h.y - 36, 8);
    ctx.fillStyle = PALETTE.labelBg;
    ctx.fillRect(lx, ly, w, 30);
    ctx.strokeStyle = PALETTE.dialogBorder;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx, ly, w, 30);
    ctx.fillStyle = PALETTE.paperCream;
    ctx.fillText(label, lx + 10, ly + 21);
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : line + ' ' + word;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawDialogueBox(ctx, state) {
  const node = currentDialogueNode(state);
  if (!node) return;
  const line = typeof node.line === 'function' ? node.line(state) : node.line;
  ctx.fillStyle = PALETTE.dialogBg;
  ctx.fillRect(60, 452, CANVAS_W - 120, 188);
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 452, CANVAS_W - 120, 188);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONT_HEADING;
  ctx.fillText(node.speaker, 86, 488);
  ctx.fillStyle = PALETTE.paperCream;
  ctx.font = FONT_BODY;
  const lines = wrapText(ctx, line, CANVAS_W - 220).slice(0, 2);
  lines.forEach((l, i) => ctx.fillText(l, 86, 520 + i * 26));
  if (node.choices) {
    ctx.font = FONT_BODY;
    node.choices.forEach((choice, i) => {
      const selected = state.dialogue.choiceIndex === i;
      ctx.fillStyle = selected ? PALETTE.brassBright : PALETTE.paperCream;
      ctx.fillText((selected ? '> ' : '  ') + (i + 1) + '. ' + choice.text, 86, 574 + i * 24);
    });
  }
}

function drawMessageBanner(ctx, state) {
  if (!state.message || state.messageTimer <= 0) return;
  ctx.font = FONT_BODY;
  const lines = wrapText(ctx, state.message, CANVAS_W - 260);
  const h = lines.length * 28 + 20;
  ctx.fillStyle = PALETTE.dialogBg;
  ctx.fillRect(110, 60, CANVAS_W - 220, h);
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 60, CANVAS_W - 220, h);
  ctx.fillStyle = PALETTE.paperCream;
  lines.forEach((l, i) => ctx.fillText(l, 130, 92 + i * 28));
}

function drawTitleScreen(ctx, state) {
  paintSky(ctx, ROOMS.landing);
  paintLighthouseTower(ctx, true, state.tick);
  paintSea(ctx, state.tick);
  paintNoiseTexture(ctx, state.seed);
  ctx.fillStyle = PALETTE.paperCream;
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText('THE BRASS LANTERN', CANVAS_W / 2, 210);
  ctx.font = FONT_HEADING;
  ctx.fillText('A point and click adventure', CANVAS_W / 2, 262);
  ctx.font = FONT_BODY;
  ctx.fillText('Light the Great Lantern. Guide the Kestrel home.', CANVAS_W / 2, 320);
  ctx.fillText('Click anywhere to begin — keyboard and mouse both work.', CANVAS_W / 2, 560);
  ctx.textAlign = 'left';
}

function drawEndingScreen(ctx, state) {
  paintSky(ctx, ROOMS.boathouse);
  paintLighthouseTower(ctx, true, state.tick);
  paintSea(ctx, state.tick);
  paintBoat(ctx, state.tick);
  paintNoiseTexture(ctx, state.seed);
  ctx.fillStyle = PALETTE.dialogBg;
  ctx.fillRect(190, 120, CANVAS_W - 380, 300);
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(190, 120, CANVAS_W - 380, 300);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONT_TITLE;
  ctx.textAlign = 'center';
  ctx.fillText('THE KESTREL IS HOME', CANVAS_W / 2, 210);
  ctx.fillStyle = PALETTE.paperCream;
  ctx.font = FONT_BODY;
  ctx.fillText('Two short flashes, one long — and the ferry slides', CANVAS_W / 2, 272);
  ctx.fillText('safely through the channel, guided by your light.', CANVAS_W / 2, 304);
  ctx.fillText('Mara rings the harbour bell. The storm passes.', CANVAS_W / 2, 344);
  ctx.font = FONT_HEADING;
  ctx.fillText('THE END — click to play again', CANVAS_W / 2, 392);
  ctx.textAlign = 'left';
}

export function renderGame(ctx, state) {
  if (state.screen === 'title') { drawTitleScreen(ctx, state); return; }
  if (state.screen === 'ending') { drawEndingScreen(ctx, state); return; }
  const room = ROOMS[state.roomId];
  paintSky(ctx, room);
  if (state.roomId === 'landing') paintLighthouseTower(ctx, state.flags.lampLit, state.tick);
  if (state.roomId === 'lamproom') paintLanternCloseup(ctx, state.flags, state.tick);
  if (state.roomId === 'boathouse') paintBoat(ctx, state.tick);
  paintStoneFloor(ctx, room.floorY);
  if (state.roomId !== 'lamproom') paintSea(ctx, state.tick);
  paintNoiseTexture(ctx, state.seed);
  ctx.fillStyle = PALETTE.paperCream;
  ctx.font = FONT_HEADING;
  ctx.fillText(room.name, 28, 42);
  ctx.font = FONT_SMALL;
  ctx.fillText(room.subtitle, 28, 68);
  const list = visibleHotspots(state);
  for (const h of list) paintHotspotObject(ctx, h, state);
  if (state.roomId === 'landing') drawMaraCharacter(ctx, 640, 545, state.tick, state.flags.metMara);
  drawPlayerCharacter(ctx, state.playerX, state.playerY, state.facing, state.walking, state.tick);
  drawHotspotHighlights(ctx, state);
  drawDialogueBox(ctx, state);
  drawMessageBanner(ctx, state);
  drawInventoryStrip(ctx, state);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = 'rgba(242,231,201,0.8)';
  ctx.fillText('Click: walk / use   Arrows: walk   Tab: hotspot   Enter: interact   1-3: dialogue   I: inventory', 28, CANVAS_H - 8);
}

export { ITEM_NAMES };
