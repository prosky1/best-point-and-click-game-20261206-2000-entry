// Emberlight — conversation. Odette, the retired keeper, is the heart of
// the game: she explains the lamp's needs, and she REMEMBERS what Wren has
// done — every milestone changes what she says next.
"use strict";

const Dialogue = {
  // Entry point when Wren clicks Odette. Picks the right conversation for
  // the current story state, then offers branching choices.
  talkToOdette() {
    if (!Story.has("metOdette")) {
      Story.set("metOdette");
      UI.say("Odette", "Wren! There you are. The lamp's gone dark, child — and there's a ship feeling for this shore. Listen well, and do exactly as I say.", [
        { text: "\"Tell me what the lamp needs.\"", then: () => this.explainLamp() },
        { text: "\"Why did it go out?\"", then: () => this.whyDark() }
      ]);
      return;
    }
    if (Story.has("lampLit")) { UI.say("Odette", "You did it, keeper. Forty years I tended that light, and tonight it was yours. I'm proud of you, Wren."); return; }
    if (Story.has("lampRaised") && Story.has("lampOiled")) { UI.say("Odette", "Raised and oiled — I can smell it from here. Now strike the flint, child. Light her up."); return; }
    if (Story.has("lampRaised")) { UI.say("Odette", "The lamp's up in the lens, good. Now she wants oil — there's a full can on the lamp-room shelf."); return; }
    if (Story.has("crankFitted")) { UI.say("Odette", "Crank's on the winch? Then turn it, Wren — raise the lamp into the lens, notch by notch."); return; }
    if (Inventory.has("crank")) { UI.say("Odette", "That's my crank! I knew the crate would keep it safe. Fit it to the winch in the lamp room, quick now."); return; }
    if (Story.has("crateOpen")) { UI.say("Odette", "You opened the crate? Then the crank is yours. Up the tower with it, child."); return; }
    if (Inventory.has("flint")) { UI.say("Odette", "You found my flint in the logbook — good eyes. The crank's in the boathouse crate. It'll want prying; take the poker by my fire."); return; }
    this.explainLamp();
  },

  explainLamp() {
    UI.say("Odette", "Three things, in order. Raise the lamp on its winch — but the crank snapped off years ago; the spare sleeps in the boathouse crate. Fill her with oil from the shelf can. Then strike her alight with my flint — it's tucked in the logbook, where it stays dry.", [
      { text: "\"Raise, oil, light. I'm on it.\"", then: () => UI.say("Odette", "That's my keeper. Mind the shore path — the sea's in a temper tonight.") },
      { text: "\"What if the ship reaches the rocks first?\"", then: () => UI.say("Odette", "Then we do what keepers have always done: we work faster, and we don't stop to be afraid. Go.") }
    ]);
  },

  whyDark() {
    UI.say("Odette", "Age, child. The winch crank snapped a decade back and I never had it mended — my shame, that. The lamp sank low, the wick drowned in its own oil, and tonight the storm finished the job.", [
      { text: "\"Then we raise her again. Tell me how.\"", then: () => this.explainLamp() }
    ]);
  }
};
