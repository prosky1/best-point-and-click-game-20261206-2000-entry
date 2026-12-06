// Emberlight — story state: flags, objectives, and the puzzle chain that
// turns a dead lamp back into a burning one. One clear job: remember
// everything the player has done, so the world (and Odette) can react.
"use strict";

const Story = {
  flags: {},
  startedAt: 0,
  actionsTaken: 0,

  has(flag) { return !!this.flags[flag]; },
  set(flag) { this.flags[flag] = true; this.actionsTaken++; },
  clear(flag) { delete this.flags[flag]; },

  // The objective line shown at the right of the satchel strip. It always
  // points at the next story beat, never at a hidden combination.
  currentObjective() {
    if (this.has("lampLit")) return "The ship is safe. Dawn is coming.";
    if (this.has("lampRaised") && this.has("lampOiled")) return "Strike the flint and light the lamp.";
    if (this.has("lampRaised")) return "Fill the lamp with oil.";
    if (this.has("crankFitted")) return "Turn the winch to raise the lamp.";
    if (this.has("metOdette")) return "Find the winch crank, oil, and a flint.";
    return "The lamp is dark. Find Odette in the cottage.";
  },

  // True once the three preparations are done and the lamp can be lit.
  lampReadyToLight() {
    return this.has("lampRaised") && this.has("lampOiled") && !this.has("lampLit");
  },

  elapsedText() {
    const secs = Math.max(1, Math.round((Date.now() - this.startedAt) / 1000));
    const m = Math.floor(secs / 60), s = secs % 60;
    return m > 0 ? `${m} min ${s} s` : `${s} s`;
  }
};
