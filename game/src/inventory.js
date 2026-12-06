// Inventory strip rendering and item-use selection.
import { CANVAS_W, PALETTE, INVENTORY_BAR_Y, INVENTORY_SLOT_W, INVENTORY_SLOT_H, FONT_LABEL, FONT_SMALL } from './config.js';

export const ITEM_NAMES = {
  'crank-handle': 'Brass Crank Handle',
  'oil-flask': 'Oil Flask',
  'coiled-rope': 'Coiled Rope'
};

export const ITEM_ICONS = {
  'crank-handle': '⚙',
  'oil-flask': '🧴',
  'coiled-rope': '🪢'
};

export function inventorySlotRect(index) {
  return { x: 20 + index * (INVENTORY_SLOT_W + 10), y: INVENTORY_BAR_Y + 4, w: INVENTORY_SLOT_W, h: INVENTORY_SLOT_H };
}

export function inventoryItemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = inventorySlotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

export function selectInventoryItem(state, itemId) {
  state.selectedItemId = state.selectedItemId === itemId ? null : itemId;
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = 'rgba(10,12,20,0.92)';
  ctx.fillRect(0, INVENTORY_BAR_Y, CANVAS_W, 72);
  ctx.strokeStyle = PALETTE.dialogBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_BAR_Y);
  ctx.lineTo(CANVAS_W, INVENTORY_BAR_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONT_LABEL;
  ctx.fillText('INVENTORY', 20, INVENTORY_BAR_Y - 10);
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(242,231,201,0.6)';
    ctx.font = FONT_SMALL;
    ctx.fillText('(empty — pick up objects in the scene)', 20, INVENTORY_BAR_Y + 38);
  }
  state.inventory.forEach((itemId, i) => {
    const r = inventorySlotRect(i);
    const selected = state.selectedItemId === itemId;
    const focused = state.inventoryFocusIndex === i;
    ctx.fillStyle = selected ? 'rgba(217,164,65,0.35)' : 'rgba(42,56,84,0.9)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected || focused ? PALETTE.brassBright : 'rgba(242,231,201,0.4)';
    ctx.lineWidth = selected || focused ? 3 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    drawItemIcon(ctx, itemId, r.x + 16, r.y + 14);
    ctx.fillStyle = PALETTE.paperCream;
    ctx.font = FONT_SMALL;
    ctx.fillText(ITEM_NAMES[itemId] || itemId, r.x + 44, r.y + 26);
    ctx.fillText(selected ? 'SELECTED' : 'click to select', r.x + 44, r.y + 46);
  });
  if (state.selectedItemId) {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = FONT_SMALL;
    ctx.fillText('Using: ' + (ITEM_NAMES[state.selectedItemId] || state.selectedItemId) + ' — now click a hotspot', 620, INVENTORY_BAR_Y + 38);
  }
}

function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'crank-handle') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(2, 22);
    ctx.lineTo(22, 22);
    ctx.lineTo(22, 8);
    ctx.stroke();
  } else if (itemId === 'oil-flask') {
    ctx.fillStyle = '#7a9e7e';
    ctx.fillRect(6, 8, 16, 20);
    ctx.fillRect(11, 2, 6, 6);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(8, 16, 12, 10);
  } else if (itemId === 'coiled-rope') {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(14, 14, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, 14, 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
