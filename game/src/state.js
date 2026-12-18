// Game state and the seedable random generator.
import { buildDeck } from "./cards.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s |= 0; s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function hero(name, title, rng) {
  return {
    name, title,
    life: 24, maxLife: 24, shield: 0,
    energy: 1, maxEnergy: 1,
    hand: [], deck: shuffle(buildDeck(), rng), discard: [],
    damageDealt: 0, cardsPlayed: 0, chains: 0,
  };
}

export function drawCards(h, n, rng) {
  for (let i = 0; i < n; i++) {
    if (h.hand.length >= 7) return;
    if (h.deck.length === 0) {
      if (h.discard.length === 0) return;
      h.deck = shuffle(h.discard.splice(0), rng);
    }
    h.hand.push(h.deck.pop());
  }
}

export const DIFFICULTIES = {
  calm:     { id: "calm", label: "Calm", aiLife: 20, aiBonus: 0, blunder: 0.35 },
  standard: { id: "standard", label: "Standard", aiLife: 24, aiBonus: 0, blunder: 0.12 },
  fierce:   { id: "fierce", label: "Fierce", aiLife: 27, aiBonus: 1, blunder: 0.0 },
};

export function newGame(seed, difficultyId) {
  const rng = makeRng(seed);
  const diff = DIFFICULTIES[difficultyId] || DIFFICULTIES.standard;
  const player = hero("You, the Lantern-Bearer", "Bearer of the First Lantern", rng);
  const keeper = hero("Keeper of the Ninth Lantern", "Warden of the Sunken Stair", rng);
  keeper.life = keeper.maxLife = diff.aiLife;
  drawCards(player, 5, rng);
  drawCards(keeper, 5, rng);
  return {
    seed, rng, difficulty: diff,
    screen: "title", // title | table | win | loss
    player, keeper,
    round: 1, turn: "player", busy: false,
    selected: -1,
    chainSuit: null, chainCount: 0, lastPower: null,
    playedThisTurn: [], history: [],
    log: ["The duel begins. Chain same-suit cards for +2 power."],
    fx: [], muted: false, help: false,
    intent: "", winner: null,
  };
}

export function starsFor(state) {
  if (state.winner !== "player") return 0;
  let stars = 1;
  if (state.player.life >= 10) stars++;
  if (state.round <= 8) stars++;
  return stars;
}
