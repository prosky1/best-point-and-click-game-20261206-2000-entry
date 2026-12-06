// Emberlight — the three rooms of Gullrock and everything in them you can
// touch. Each hotspot knows its name, where Wren should stand to use it,
// and what happens. Painted backgrounds live in game/assets/.
"use strict";

const Rooms = {
  lamproom: {
    title: "The Lamp Room",
    background: "assets/lamproom.jpg",
    floorY: 660,
    spawn: { x: 700, y: 640 },
    hotspots: [
      { id: "lens", name: "Great Lens", rect: [255, 55, 565, 655], walkTo: { x: 430, y: 655 },
        act() {
          if (Story.has("lampLit")) UI.say("Wren", "The lens turns, throwing its beam across the water. Beautiful.");
          else if (Story.lampReadyToLight()) UI.say("Wren", "Raised, oiled, waiting. One spark is all it needs.");
          else if (Story.has("lampRaised")) UI.say("Wren", "The lamp is raised in its cradle, but the reservoir is dry.");
          else UI.say("Wren", "Cold glass and a dead wick. The lamp has sunk into its cradle — the winch must raise it before anything else.");
        } },
      { id: "shelf", name: "Oil Shelf", rect: [0, 180, 205, 560], walkTo: { x: 240, y: 640 },
        act() {
          if (!Inventory.has("oilcan") && !Story.has("lampOiled")) {
            Inventory.give("oilcan"); UI.refreshInventory(); AudioFX.play("pickup");
            UI.say("Wren", "One full can of lamp oil left on the shelf. That will do nicely.");
          } else UI.say("Wren", "Bottles, tins, and a rag that has seen better decades.");
        } },
      { id: "winch", name: "Lamp Winch", rect: [1035, 225, 1280, 425], walkTo: { x: 1010, y: 640 },
        act() {
          if (Story.has("lampRaised")) UI.say("Wren", "The winch holds the lamp high and steady.");
          else if (Story.has("crankFitted")) {
            Story.set("lampRaised"); AudioFX.play("ratchet");
            UI.say("Wren", "Turn… turn… the ratchet sings and the great lamp rises into the lens, notch by notch.");
          } else UI.say("Wren", "The winch that raises the lamp — but its crank snapped off years ago. The bare shaft just stares at me.");
        } },
      { id: "lantern", name: "Hanging Lantern", rect: [978, 85, 1078, 265], walkTo: { x: 1010, y: 640 },
        act() { UI.say("Wren", "A hand lantern, still warm. Too small to save a ship, but it keeps the dark polite."); } },
      { id: "window", name: "Storm Window", rect: [635, 75, 1040, 680], walkTo: { x: 830, y: 650 },
        act() {
          if (Story.has("lampLit")) UI.say("Wren", "Out there, a ship's lights turn toward our beam. She'll make the harbour.");
          else UI.say("Wren", "Rain, black water — and there, a ship's lantern, pitching closer to the rocks. No time to waste.");
        } },
      { id: "stairs", name: "Stairs Down", rect: [1085, 430, 1280, 720], walkTo: { x: 1140, y: 660 },
        act() { Engine.goRoom("cottage"); } }
    ]
  },

  cottage: {
    title: "Keeper's Cottage",
    background: "assets/cottage.jpg",
    floorY: 670,
    spawn: { x: 1050, y: 650 },
    hotspots: [
      { id: "fireplace", name: "Fireplace", rect: [55, 370, 345, 705], walkTo: { x: 330, y: 660 },
        act() {
          if (!Inventory.has("poker") && !Story.has("crateOpen")) {
            Inventory.give("poker"); UI.refreshInventory(); AudioFX.play("pickup");
            UI.say("Wren", "I'll borrow the iron poker. Odette won't mind — probably.");
          } else UI.say("Wren", "Embers, ash, and the smell of peat. The cottage's small, stubborn sun.");
        } },
      { id: "logbook", name: "Keeper's Logbook", rect: [340, 415, 795, 705], walkTo: { x: 560, y: 665 },
        act() {
          if (!Story.has("flintFound")) {
            Story.set("flintFound"); Inventory.give("flint"); UI.refreshInventory(); AudioFX.play("pickup");
            UI.say("Wren", "Between the pages, where Odette always kept it dry — her flint striker. And the last entry: 'Lamp crank stored in boathouse crate.'");
          } else UI.say("Wren", "Forty years of storms in Odette's hand. Tonight's page is still blank. Let's keep it that way.");
        } },
      { id: "toolwall", name: "Tool Wall", rect: [395, 265, 805, 430], walkTo: { x: 600, y: 665 },
        act() { UI.say("Wren", "Hammers, hooks, rope, and a kettle with strong opinions. Everything except a winch crank."); } },
      { id: "odette", name: "Odette, the Old Keeper", rect: [765, 285, 905, 650], walkTo: { x: 730, y: 655 },
        act() { Dialogue.talkToOdette(); } },
      { id: "porthole", name: "Porthole", rect: [785, 95, 965, 295], walkTo: { x: 870, y: 655 },
        act() { UI.say("Wren", "Rain needling the glass. The sea is doing its worst impression of the sky."); } },
      { id: "door", name: "Door to the Shore", rect: [1040, 85, 1280, 705], walkTo: { x: 1130, y: 660 },
        act() { Engine.goRoom("boathouse"); } }
    ]
  },

  boathouse: {
    title: "The Shore & Boathouse",
    background: "assets/boathouse.jpg",
    floorY: 675,
    spawn: { x: 900, y: 660 },
    hotspots: [
      { id: "boat", name: "Rowboat", rect: [245, 455, 585, 655], walkTo: { x: 420, y: 670 },
        act() { UI.say("Wren", "The old rowboat, hauled above the tide line. Tonight the sea would eat her — and me with her."); } },
      { id: "crate", name: "Supply Crate", rect: [612, 492, 802, 632], walkTo: { x: 700, y: 670 },
        act() {
          if (Story.has("crateOpen")) UI.say("Wren", "Empty now, smelling of tar and oilcloth.");
          else UI.say("Wren", "A supply crate, its latch rusted shut. Something heavy shifts inside when I knock. I need leverage.");
        } },
      { id: "rope", name: "Coiled Rope", rect: [522, 562, 642, 648], walkTo: { x: 580, y: 672 },
        act() { UI.say("Wren", "Good rope, coiled the way Odette taught me. Some habits survive any storm."); } },
      { id: "boathousedoor", name: "Boathouse Door", rect: [442, 250, 608, 415], walkTo: { x: 520, y: 665 },
        act() { Engine.goRoom("cottage"); } },
      { id: "lighthouse", name: "Climb to the Lamp Room", rect: [1042, 82, 1135, 328], walkTo: { x: 1085, y: 660 },
        act() { Engine.goRoom("lamproom"); } },
      { id: "sea", name: "The Storm Sea", rect: [800, 335, 1280, 565], walkTo: { x: 1020, y: 665 },
        act() {
          if (Story.has("lampLit")) UI.say("Wren", "The beam sweeps the water, and the ship answers with her lantern. Safe.");
          else UI.say("Wren", "White water over black rock. And a ship's light, closer than it should be. The lamp, Wren. The lamp.");
        } }
    ]
  }
};
