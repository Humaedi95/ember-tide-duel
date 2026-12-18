# Ember & Tide Duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Humaedi95/ember-tide-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Humaedi95/ember-tide-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A lantern-lit 1v1 card duel in the browser. You are the Lantern-Bearer; across
the table sits the **Keeper of the Ninth Lantern** — and her hand lies **face
up**, with her intent announced, so every turn is a read-and-counter decision.

## How to play

- Both heroes start at **24 life** (Keeper life varies by difficulty). Shield
  absorbs damage first; **pierce** cards ignore shield.
- **Energy** grows each round, 1 → 6. Cards cost 1–3 energy; unspent energy is lost.
- Four suits, told apart by colour *and* shape: **▲ Ember** (red),
  **● Tide** (blue), **◆ Grove** (green), **★ Storm** (gold).
- **Chain:** play the same suit back-to-back in one turn for **+2 power**.
- **Pair:** play the same power value back-to-back for **+2 power and draw 1**.
- Card kinds: Strike, Pierce, Guard (shield), Mend (heal), Surge (draw +
  energy), Drain (damage + heal), Rally (shield + draw).
- The Keeper plays her turn card by card, visibly. Guard when she plans a big
  strike; race her when she plans to mend. Win with life to spare, fast, for 3 stars.

## Controls

- Mouse: click a card to select, then **PLAY CARD** — or double-click to play it.
- Keys: **1–5** select, **Enter/Space** play (or start), **E** end turn,
  **H** help, **M** mute, **R** play again on the end screen.
- Difficulty (Calm / Standard / Fierce) is chosen on the title screen.
- `?seed=<n>` makes the shuffle reproducible; `?shot=title|table|win|loss`
  renders the screenshot states.

## Run it

Static files, no build step, no network. Serve `game/` with any static server
and open it in desktop Chrome, e.g. `npx serve game` — or open
`game/index.html` directly.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/`
and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/src/cards.js` — suits and the 40-card catalogue
- `game/src/state.js` — game state, seeded RNG, difficulties
- `game/src/rules.js` — playing cards, chain/pair bonuses, damage, turns
- `game/src/ai.js` — the Keeper's scoring and readable intent
- `game/src/render.js` — heroes, hands, arena, title and end screens
- `game/src/input.js` — mouse and keyboard
- `game/src/sound.js` — WebAudio bleeps, generated in code
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — boot and turn orchestration
- `game/css/table.css`, `game/css/cards.css` — table and card styling

MIT licensed. Original names, art (CSS shapes) and sounds.
