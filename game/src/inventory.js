// Emberlight — the satchel: item definitions, pickup, and item-on-hotspot
// use logic. Items are earned from the story (a poker by the fire, a crank
// in a crate, oil under the table, a flint in the logbook), and each one
// has exactly one sensible job.
"use strict";

const ITEMS = {
  poker:  { icon: "🗝️", glyph: "poker",  name: "Iron poker",   blurb: "A heavy iron poker from the cottage hearth. Good for prying." },
  crank:  { icon: "⚙️", glyph: "crank",  name: "Brass crank",  blurb: "The winch crank, brass and salt-green. It fits the lamp winch." },
  oilcan: { icon: "🛢️", glyph: "oilcan", name: "Oil can",      blurb: "A full can of lamp oil, heavy and sloshing." },
  flint:  { icon: "🔥", glyph: "flint",  name: "Flint striker", blurb: "Odette's old flint striker, kept dry between the logbook's pages." }
};

const Inventory = {
  held: [],
  selected: null,

  give(id) { if (!this.held.includes(id)) this.held.push(id); },
  has(id) { return this.held.includes(id); },
  remove(id) { this.held = this.held.filter(x => x !== id); if (this.selected === id) this.selected = null; },
  select(id) { this.selected = (this.selected === id) ? null : id; },

  // Try using the selected item on a hotspot. Returns true when the pair
  // means something; the engine handles walking and narration otherwise.
  useOn(hotspotId) {
    const item = this.selected;
    if (!item) return false;
    const pair = item + "->" + hotspotId;
    const handlers = {
      "poker->crate": () => {
        if (Story.has("crateOpen")) { UI.say("Wren", "The crate is already open and empty."); return true; }
        Story.set("crateOpen");
        this.give("crank");
        AudioFX.play("creak");
        UI.say("Wren", "The poker bites under the rusted latch — crack! Inside, wrapped in oilcloth: the brass winch crank.");
        UI.refreshInventory();
        return true;
      },
      "crank->winch": () => {
        if (Story.has("crankFitted")) { UI.say("Wren", "The crank is already seated on the winch."); return true; }
        Story.set("crankFitted");
        this.remove("crank");
        AudioFX.play("clunk");
        UI.say("Wren", "The crank slides onto the winch shaft with a satisfying clunk. Now turn it.");
        UI.refreshInventory();
        return true;
      },
      "oilcan->lens": () => {
        if (!Story.has("lampRaised")) { UI.say("Wren", "The lamp sits too low in its cradle to fill. Raise it first."); return true; }
        if (Story.has("lampOiled")) { UI.say("Wren", "The reservoir is already full to the brim."); return true; }
        Story.set("lampOiled");
        this.remove("oilcan");
        AudioFX.play("pour");
        UI.say("Wren", "Oil glugs into the reservoir until the wick drinks its fill. The lamp smells ready.");
        UI.refreshInventory();
        return true;
      },
      "flint->lens": () => {
        if (!Story.has("lampRaised")) { UI.say("Wren", "No use striking sparks at a lamp still sunk in its cradle."); return true; }
        if (!Story.has("lampOiled")) { UI.say("Wren", "A dry wick only smoulders. It needs oil first."); return true; }
        Story.set("lampLit");
        this.remove("flint");
        AudioFX.play("flare");
        UI.say("Wren", "One strike — two — the wick catches! Light floods the lens and spills out over the black water…");
        UI.refreshInventory();
        Engine.scheduleEnding();
        return true;
      }
    };
    if (handlers[pair]) { const done = handlers[pair](); this.selected = null; UI.refreshInventory(); return done; }
    UI.say("Wren", "That doesn't belong there.");
    this.selected = null; UI.refreshInventory();
    return true;
  }
};
