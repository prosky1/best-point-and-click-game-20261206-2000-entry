# The Brass Lantern

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/prosky1/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/prosky1/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure. You are the relief keeper at a lonely
lighthouse. The Great Lantern has gone dark, a storm is rising, and the ferry
*Kestrel* is due at dusk. Fit the brass crank handle, pour the oil, light the
lantern, learn the harbour signal code from Mara the Keeper, unlock the
boathouse, and launch the rescue boat to guide the ferry home.

Three connected rooms (Lighthouse Landing, Lamp Room, Boathouse), a story-driven
puzzle chain, branching dialogue with an NPC who remembers your progress, a
working inventory, painted canvas scenes, and synthesized WebAudio sound. No
external assets, no network requests — everything is drawn and sounded in code.

## How to play

- **Mouse:** click to walk; hover a hotspot to see its verb ("Talk to…", "Take…",
  "Use…"); click a hotspot to walk to it and use it. Click an inventory item to
  select it, then click a hotspot to use the item there.
- **Keyboard:** arrow keys or WASD walk; Tab cycles hotspots; Enter/Space
  interacts with the focused hotspot; 1–3 choose dialogue options; I cycles the
  inventory; Esc closes dialogue or clears the selection.

Serve locally with `node serve.ts` and open http://localhost:8080 in desktop
Chrome. The game itself is the static files under `game/`; `main.ts` hands it in
(`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`).

## License

MIT — see LICENSE.
