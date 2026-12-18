// Rules: playing a card, chain and pair bonuses, damage, turn flow.
import { SUITS } from "./cards.js";
import { drawCards } from "./state.js";

export function other(state, side) {
  return side === "player" ? state.keeper : state.player;
}
export function heroOf(state, side) {
  return side === "player" ? state.player : state.keeper;
}

// Bonuses a card would get if played right now by `side`.
export function previewBonus(state, side, card) {
  if (state.turn !== side) return { chain: 0, pair: 0 };
  const chain = state.chainSuit === card.suit ? 2 : 0;
  const pair = state.lastPower === card.power ? 2 : 0;
  return { chain, pair };
}

function addFx(state, side, text, kind) {
  state.fx.push({ side, text, kind, id: Math.random().toString(36).slice(2) });
}

function dealDamage(state, fromSide, amount, ignoreShield) {
  const target = other(state, fromSide);
  const targetSide = fromSide === "player" ? "keeper" : "player";
  let left = amount;
  if (!ignoreShield && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed;
    left -= absorbed;
    if (absorbed > 0) addFx(state, targetSide, `🛡 −${absorbed}`, "shield");
  }
  target.life -= left;
  heroOf(state, fromSide).damageDealt += amount;
  addFx(state, targetSide, `−${left} ❤`, "hurt");
  return left;
}

function heal(state, side, amount) {
  const h = heroOf(state, side);
  const healed = Math.min(h.maxLife - h.life, amount);
  h.life += healed;
  if (healed > 0) addFx(state, side, `+${healed} ❤`, "heal");
  return healed;
}

// Play hand[index] for `side`. Returns a short narration string, or null if illegal.
export function playCard(state, side, index) {
  const me = heroOf(state, side);
  const card = me.hand[index];
  if (!card || card.cost > me.energy || state.winner) return null;
  const bonus = previewBonus(state, side, card);
  const power = card.power + bonus.chain + bonus.pair;
  me.energy -= card.cost;
  me.hand.splice(index, 1);
  me.discard.push(card);
  me.cardsPlayed++;
  if (bonus.chain > 0) { me.chains++; state.chainCount++; }
  else state.chainCount = 1;
  state.chainSuit = card.suit;
  state.lastPower = card.power;
  state.playedThisTurn.push({ side, card });
  state.history.push({ side, card });

  const suit = SUITS[card.suit];
  let note = `${suit.shape} ${card.name}`;
  if (bonus.chain) note += ` — CHAIN +${bonus.chain}`;
  if (bonus.pair) note += ` — PAIR +${bonus.pair}`;

  switch (card.kind) {
    case "strike": dealDamage(state, side, power, false); note += `: ${power} damage`; break;
    case "pierce": dealDamage(state, side, power, true); note += `: ${power} through shield`; break;
    case "guard": me.shield += power; addFx(state, side, `🛡 +${power}`, "shield"); note += `: +${power} shield`; break;
    case "mend": note += `: healed ${heal(state, side, power)}`; break;
    case "surge": drawCards(me, card.power, state.rng); me.energy += 1; addFx(state, side, "✦ +1 energy", "energy"); note += `: drew ${card.power}, +1 energy`; break;
    case "drain": { const dealt = dealDamage(state, side, power, false); note += `: ${power} damage, healed ${heal(state, side, Math.floor(dealt / 2))}`; break; }
    case "rally": me.shield += power; drawCards(me, 1, state.rng); addFx(state, side, `🛡 +${power}`, "shield"); note += `: +${power} shield, drew 1`; break;
  }
  if (bonus.pair > 0) { drawCards(me, 1, state.rng); note += ", pair drew 1"; }
  state.log.unshift(note);
  state.log = state.log.slice(0, 6);
  checkWinner(state);
  return note;
}

export function checkWinner(state) {
  if (state.keeper.life <= 0 && state.player.life > 0) state.winner = "player";
  else if (state.player.life <= 0) state.winner = "keeper";
  if (state.winner) state.screen = state.winner === "player" ? "win" : "loss";
  return state.winner;
}

// Start `side`'s turn: energy grows by round (1..6), draw up to a fresh hand.
export function beginTurn(state, side) {
  const h = heroOf(state, side);
  state.turn = side;
  state.chainSuit = null;
  state.chainCount = 0;
  state.lastPower = null;
  state.playedThisTurn = [];
  state.selected = -1;
  h.maxEnergy = Math.min(6, state.round);
  h.energy = h.maxEnergy;
  drawCards(h, Math.max(0, 5 - h.hand.length) + (state.round > 1 ? 1 : 0), state.rng);
}
