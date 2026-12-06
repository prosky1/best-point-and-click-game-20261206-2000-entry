// Emberlight — the engine: rendering, walking, input, room changes, and
// the ending. Painted backgrounds are drawn full-frame; Wren walks the
// floor band; rain, lantern glow and hotspot sparkles are live effects.
"use strict";

const Engine = {
  canvas: null, ctx: null,
  room: "lamproom",
  images: {},
  player: { x: 700, y: 640, targetX: null, targetY: null, facing: 1, walkPhase: 0, moving: false },
  pendingAction: null,
  hover: null,
  fade: 0, fadingTo: null,
  rain: [],
  endingTimer: null,
  shotMode: null,

  async boot() {
    this.canvas = document.getElementById("scene");
    this.ctx = this.canvas.getContext("2d");
    const names = { lamproom: "assets/lamproom.jpg", cottage: "assets/cottage.jpg", boathouse: "assets/boathouse.jpg", ending: "assets/ending.jpg" };
    await Promise.all(Object.entries(names).map(([k, src]) => new Promise(res => {
      const img = new Image(); img.onload = () => { this.images[k] = img; res(); }; img.onerror = res; img.src = src;
    })));
    for (let i = 0; i < 130; i++) this.rain.push({ x: Math.random() * 1280, y: Math.random() * 720, v: 9 + Math.random() * 8, l: 10 + Math.random() * 16 });
    this.bindInput();
    Story.startedAt = Date.now();
    UI.refreshInventory();
    this.enterRoom("lamproom", true);
    requestAnimationFrame(() => this.frame());
    const hash = location.hash || "";
    if (hash.startsWith("#shot=")) this.setupShot(hash.slice(6));
    document.getElementById("beginBtn").onclick = () => {
      AudioFX.start(); AudioFX.play("chime");
      document.getElementById("titleScreen").style.display = "none";
      UI.say("Wren", "The lamp's out and a ship is out there in the dark. Odette will know what to do — she's in the cottage, down the stairs.");
    };
  },

  // Staged moments for the game's own screenshots: real renders of the
  // real game, arranged so each room shows its best face.
  setupShot(which) {
    this.shotMode = which;
    UI.instant = true;
    document.getElementById("titleScreen").style.display = "none";
    if (which === "cover") {
      Story.set("metOdette");
      Inventory.give("poker"); Inventory.give("oilcan");
      this.enterRoom("lamproom", true);
      this.player.x = 470; this.player.y = 655; this.player.facing = -1;
      UI.refreshInventory();
      UI.say("Wren", "Cold glass, a dead wick — and a ship feeling for the shore. Raise her, oil her, light her. In that order.");
    } else if (which === "cottage") {
      this.enterRoom("cottage", true);
      this.player.x = 690; this.player.y = 655; this.player.facing = 1;
      UI.say("Odette", "Three things, in order: raise the lamp on its winch, fill her with oil, then strike her alight. The crank sleeps in the boathouse crate, child.", [
        { text: "\"Raise, oil, light. I'm on it.\"", then: () => {} },
        { text: "\"What if the ship reaches the rocks first?\"", then: () => {} }
      ]);
    } else if (which === "shore") {
      Story.set("metOdette");
      Inventory.give("poker");
      this.enterRoom("boathouse", true);
      this.player.x = 660; this.player.y = 670; this.player.facing = 1;
      UI.refreshInventory();
      UI.say("Wren", "The supply crate — latch rusted shut, something heavy inside. Good thing I brought leverage.");
    } else if (which === "ending") {
      Story.set("lampLit");
      Story.actionsTaken = 9;
      Story.startedAt = Date.now() - 246000;
      this.room = "ending";
      UI.setRoomTitle("");
      UI.refreshInventory();
      UI.showEnding();
    }
  },

  enterRoom(id, instant) {
    this.room = id;
    const r = Rooms[id];
    this.player.x = r.spawn.x; this.player.y = r.spawn.y;
    this.player.targetX = null; this.pendingAction = null;
    UI.setRoomTitle(r.title);
    UI.hideLabel(); UI.setVerb("");
    if (!instant) this.fade = 1;
  },

  goRoom(id) {
    if (this.fadingTo) return;
    this.fadingTo = id;
    AudioFX.play("click");
  },

  scheduleEnding() {
    this.endingTimer = setTimeout(() => {
      this.room = "ending";
      UI.setRoomTitle("");
      UI.showEnding();
    }, 2600);
  },

  hotspotAt(x, y) {
    const r = Rooms[this.room];
    if (!r) return null;
    for (const h of r.hotspots) {
      const [x1, y1, x2, y2] = h.rect;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return h;
    }
    return null;
  },

  bindInput() {
    const c = this.canvas;
    c.addEventListener("mousemove", (e) => {
      const rect = c.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (1280 / rect.width);
      const y = (e.clientY - rect.top) * (720 / rect.height);
      this.hover = this.hotspotAt(x, y);
      if (this.hover && !UI.dialogOpen) {
        c.style.cursor = "pointer";
        UI.showLabel(this.hover.name, x, y);
        const sel = Inventory.selected;
        UI.setVerb(sel ? `Use ${ITEMS[sel].name} on ${this.hover.name}` : `Examine ${this.hover.name}`);
      } else {
        c.style.cursor = "default";
        UI.hideLabel(); UI.setVerb("");
      }
    });
    c.addEventListener("click", (e) => {
      AudioFX.start();
      if (document.getElementById("titleScreen").style.display !== "none" && !this.shotMode) return;
      if (UI.advanceDialog()) return;
      const rect = c.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (1280 / rect.width);
      const y = (e.clientY - rect.top) * (720 / rect.height);
      const h = this.hotspotAt(x, y);
      if (h) {
        this.player.targetX = h.walkTo.x; this.player.targetY = h.walkTo.y;
        this.pendingAction = h;
      } else {
        const r = Rooms[this.room];
        this.player.targetX = Math.max(60, Math.min(1220, x));
        this.player.targetY = r ? Math.max(r.floorY - 60, Math.min(r.floorY + 30, y)) : y;
        this.pendingAction = null;
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") { if (UI.advanceDialog()) e.preventDefault(); }
      if (e.code === "Escape") { Inventory.selected = null; UI.refreshInventory(); }
      const step = 26;
      if (e.code === "ArrowLeft" || e.code === "KeyA") { this.player.targetX = Math.max(60, this.player.x - step); this.pendingAction = null; }
      if (e.code === "ArrowRight" || e.code === "KeyD") { this.player.targetX = Math.min(1220, this.player.x + step); this.pendingAction = null; }
    });
  },

  updatePlayer() {
    const p = this.player;
    if (p.targetX === null) { p.moving = false; return; }
    const dx = p.targetX - p.x, dy = (p.targetY ?? p.y) - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 6) {
      p.x = p.targetX; if (p.targetY !== null) p.y = p.targetY;
      p.targetX = null; p.moving = false;
      if (this.pendingAction) {
        const h = this.pendingAction; this.pendingAction = null;
        if (Inventory.selected) Inventory.useOn(h.id);
        else h.act();
        UI.refreshInventory();
      }
      return;
    }
    const speed = 3.4;
    p.x += (dx / dist) * speed; p.y += (dy / dist) * speed * 0.6;
    p.facing = dx >= 0 ? 1 : -1;
    p.walkPhase += 0.32;
    p.moving = true;
    if (Math.random() < 0.06) AudioFX.play("step");
  },

  drawRain(ctx) {
    if (this.room === "cottage" || this.room === "ending") return;
    ctx.strokeStyle = "rgba(190,215,240,0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of this.rain) {
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 3, d.y + d.l);
      d.y += d.v; d.x -= 1.2;
      if (d.y > 720) { d.y = -20; d.x = Math.random() * 1340; }
    }
    ctx.stroke();
  },

  drawHotspotHints(ctx) {
    const r = Rooms[this.room];
    if (!r) return;
    const t = Date.now() / 600;
    for (const h of r.hotspots) {
      const [x1, y1, x2, y2] = h.rect;
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
      const isHover = this.hover === h;
      const alpha = isHover ? 0.95 : (this.shotMode ? 0.8 : 0.34 + Math.sin(t + cx) * 0.12);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = isHover ? 2.4 : 1.6;
      const rr = 9 + Math.sin(t * 1.6 + cx * 0.01) * 2;
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffe9b0";
      ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill();
      if (isHover) { ctx.strokeStyle = "rgba(255,217,122,0.5)"; ctx.strokeRect(x1, y1, x2 - x1, y2 - y1); }
      ctx.restore();
    }
  },

  drawLampGlow(ctx) {
    if (this.room !== "lamproom" || !Story.has("lampLit")) return;
    const flicker = 0.85 + Math.sin(Date.now() / 90) * 0.06 + Math.sin(Date.now() / 37) * 0.04;
    const g = ctx.createRadialGradient(410, 330, 20, 410, 330, 420 * flicker);
    g.addColorStop(0, "rgba(255,230,160,0.85)");
    g.addColorStop(0.35, "rgba(255,190,90,0.38)");
    g.addColorStop(1, "rgba(255,160,60,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "rgba(255,244,200,0.9)";
    ctx.beginPath(); ctx.arc(410, 330, 46 * flicker, 0, Math.PI * 2); ctx.fill();
  },

  frame() {
    const ctx = this.ctx;
    const bg = this.images[this.room];
    if (bg) ctx.drawImage(bg, 0, 0, 1280, 720);
    else { ctx.fillStyle = "#0a1220"; ctx.fillRect(0, 0, 1280, 720); }

    this.drawLampGlow(ctx);
    this.drawRain(ctx);

    if (this.room === "cottage") Characters.drawOdette(ctx, 838, 648);
    if (this.room !== "ending") {
      this.updatePlayer();
      Characters.drawWren(ctx, this.player.x, this.player.y, this.player.facing, this.player.walkPhase, this.player.moving);
    }

    this.drawHotspotHints(ctx);

    // room-change fade
    if (this.fadingTo) {
      this.fade = Math.min(1, this.fade + 0.09);
      if (this.fade >= 1) { const id = this.fadingTo; this.fadingTo = null; this.enterRoom(id, true); }
    } else if (this.fade > 0) this.fade = Math.max(0, this.fade - 0.09);
    if (this.fade > 0) { ctx.fillStyle = `rgba(2,4,10,${this.fade})`; ctx.fillRect(0, 0, 1280, 720); }

    requestAnimationFrame(() => this.frame());
  }
};

window.addEventListener("DOMContentLoaded", () => Engine.boot());
