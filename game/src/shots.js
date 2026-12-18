// Deterministic screenshot states: real game states, arranged for the camera.
import { makeCard } from "./cards.js";
import { planIntent } from "./ai.js";

// A rich mid-game table: both hands full, chain live, a card selected.
export function arrangeTableShot(state) {
  state.screen = "table";
  state.round = 5;
  state.turn = "player";
  const p = state.player, k = state.keeper;
  p.life = 17; p.shield = 4; p.energy = 3; p.maxEnergy = 5; p.damageDealt = 19; p.cardsPlayed = 11; p.chains = 3;
  k.life = 13; k.shield = 2; k.energy = 5; k.maxEnergy = 5; k.damageDealt = 15; k.cardsPlayed = 10;
  p.hand = [
    makeCard("ember", "strike", 2, 5, "Ember Arc"),
    makeCard("ember", "pierce", 2, 4, "Glass Spark"),
    makeCard("tide", "guard", 2, 7, "Tide Bastion"),
    makeCard("grove", "mend", 2, 5, "Sap Blessing"),
    makeCard("storm", "surge", 1, 2, "Tailwind"),
  ];
  k.hand = [
    makeCard("storm", "strike", 3, 8, "Sky Rend"),
    makeCard("tide", "strike", 2, 5, "Wave Breaker"),
    makeCard("grove", "guard", 1, 4, "Bark Aegis"),
    makeCard("ember", "drain", 3, 6, "Soul Ember"),
    makeCard("storm", "rally", 2, 3, "Thunder Call"),
  ];
  const played1 = makeCard("ember", "strike", 1, 3, "Cinder Jab");
  const played2 = makeCard("storm", "guard", 2, 7, "Storm Dome");
  const played3 = makeCard("ember", "guard", 1, 4, "Ash Veil");
  state.history = [
    { side: "keeper", card: played2 },
    { side: "player", card: played1 },
    { side: "player", card: played3 },
  ];
  state.chainSuit = "ember";
  state.chainCount = 2;
  state.lastPower = 4;
  state.selected = 0;
  state.log = [
    "▲ Ash Veil — CHAIN +2: +4 shield",
    "▲ Cinder Jab: 3 damage",
    "★ Storm Dome: +7 shield",
  ];
  state.intent = planIntent(state);
  return state;
}

export function arrangeEndShot(state, won) {
  arrangeTableShot(state);
  state.round = won ? 7 : 8;
  state.player.damageDealt = won ? 31 : 18;
  state.player.cardsPlayed = won ? 16 : 14;
  state.player.chains = won ? 5 : 2;
  if (won) { state.keeper.life = 0; state.player.life = 12; state.winner = "player"; state.screen = "win"; }
  else { state.player.life = 0; state.keeper.life = 9; state.winner = "keeper"; state.screen = "loss"; }
  return state;
}
