// Emberlight — the interface: dialog box, satchel strip, hotspot labels,
// and the verb line. Everything the player reads lives here, styled to sit
// over the paintings without covering the people in them.
"use strict";

const UI = {
  dialogOpen: false,
  pendingChoices: null,
  typeTimer: null,

  el(id) { return document.getElementById(id); },

  // Show a line of dialog. With choices, they appear as buttons; without,
  // a click (or Space) dismisses it.
  say(name, text, choices) {
    this.dialogOpen = true;
    this.pendingChoices = choices || null;
    const box = this.el("dialogBox");
    box.style.display = "block";
    if (!box.dataset.bound) { box.dataset.bound = "1"; box.addEventListener("click", () => this.advanceDialog()); }
    this.el("dialogName").textContent = name || "";
    const textEl = this.el("dialogText");
    const choiceBox = this.el("dialogChoices");
    choiceBox.innerHTML = "";
    this.el("dialogHint").style.display = choices ? "none" : "block";
    // typewriter reveal (instant in screenshot mode)
    textEl.textContent = "";
    if (this.instant) {
      textEl.textContent = text;
      this.fullText = text;
      if (choices) this.showChoices(choices);
      return;
    }
    let i = 0;
    clearInterval(this.typeTimer);
    this.typeTimer = setInterval(() => {
      i += 2;
      textEl.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(this.typeTimer);
        if (choices) this.showChoices(choices);
      }
    }, 14);
    this.fullText = text;
  },

  showChoices(choices) {
    const choiceBox = this.el("dialogChoices");
    choiceBox.innerHTML = "";
    choices.forEach(c => {
      const b = document.createElement("button");
      b.className = "choiceBtn";
      b.textContent = c.text;
      b.onclick = (e) => { e.stopPropagation(); AudioFX.play("click"); this.hideDialog(); c.then(); };
      choiceBox.appendChild(b);
    });
  },

  // A click while dialog is open: finish typing first, then dismiss.
  advanceDialog() {
    if (!this.dialogOpen) return false;
    const textEl = this.el("dialogText");
    if (textEl.textContent.length < (this.fullText || "").length) {
      clearInterval(this.typeTimer);
      textEl.textContent = this.fullText;
      if (this.pendingChoices) this.showChoices(this.pendingChoices);
      return true;
    }
    if (this.pendingChoices) return true; // wait for a choice
    this.hideDialog();
    return true;
  },

  hideDialog() {
    this.dialogOpen = false;
    this.pendingChoices = null;
    clearInterval(this.typeTimer);
    this.el("dialogBox").style.display = "none";
  },

  setRoomTitle(t) { this.el("roomTitle").textContent = t; },
  setVerb(t) { this.el("verbBar").textContent = t || ""; },

  showLabel(text, x, y) {
    const l = this.el("hotspotLabel");
    l.textContent = text;
    l.style.left = x + "px";
    l.style.top = y + "px";
    l.style.display = "block";
  },
  hideLabel() { this.el("hotspotLabel").style.display = "none"; },

  refreshInventory() {
    const wrap = this.el("invSlots");
    wrap.innerHTML = "";
    const slots = Math.max(4, Inventory.held.length);
    for (let i = 0; i < slots; i++) {
      const id = Inventory.held[i];
      const d = document.createElement("div");
      d.className = "invSlot" + (id ? "" : " empty") + (id && Inventory.selected === id ? " selected" : "");
      if (id) {
        d.innerHTML = ITEMS[id].icon + `<span class="invName">${ITEMS[id].name}</span>`;
        d.title = ITEMS[id].blurb;
        d.onclick = (e) => {
          e.stopPropagation();
          AudioFX.play("click");
          if (Inventory.selected === id) { UI.say("Wren", ITEMS[id].blurb); Inventory.selected = null; }
          else Inventory.select(id);
          this.refreshInventory();
        };
      }
      wrap.appendChild(d);
    }
    this.el("objectiveLine").textContent = "✦ " + Story.currentObjective();
  },

  showEnding() {
    this.hideDialog();
    const s = this.el("endingScreen");
    s.style.display = "flex";
    this.el("endingText").textContent =
      "The beam turns over a calming sea, and the ship answers with her lantern — safe passage, earned. " +
      "Odette watches from the cottage door as the first grey light touches the rocks. \"Keeper,\" she says. Just that.";
    this.el("endingStats").textContent =
      `The night was won in ${Story.elapsedText()} · ${Story.actionsTaken} deeds done · Thank you for playing Emberlight`;
    AudioFX.play("chime");
  }
};
