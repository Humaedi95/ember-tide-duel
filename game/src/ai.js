// The Keeper's brain: readable intent, greedy sequencing, difficulty blunders.
import { SUITS, effectText } from "./cards.js";
import { previewBonus } from "./rules.js";

// How much the Keeper values playing this card right now.
export function scoreCard(state, card) {
  const k = state.keeper, p = state.player;
  const bonus = previewBonus(state, "keeper", card);
  const power = card.power + bonus.chain + bonus.pair + state.difficulty.aiBonus;
  let score = bonus.chain * 1.6 + bonus.pair * 1.6 - card.cost * 0.4;
  switch (card.kind) {
    case "strike": score += power * 1.5 + (power >= p.life + p.shield ? 100 : 0); break;
    case "pierce": score += power * 1.5 + (p.shield > 2 ? 3 : 0) + (power >= p.life ? 100 : 0); break;
    case "drain": score += power * 1.7; break;
    case "guard": score += power * (k.life < 12 ? 1.1 : 0.55); break;
    case "mend": score += Math.min(power, k.maxLife - k.life) * (k.life < 14 ? 1.4 : 0.25); break;
    case "surge": score += 4.5; break;
    case "rally": score += power * 0.7 + 2.5; break;
  }
  return score;
}

export function bestCardIndex(state) {
  const k = state.keeper;
  let best = -1, bestScore = 1.2; // holds back weak plays
  k.hand.forEach((card, i) => {
    if (card.cost > k.energy) return;
    const s = scoreCard(state, card);
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
}

// The intent line the player reads to plan a counter.
export function planIntent(state) {
  const k = state.keeper;
  if (state.winner) return "";
  const idx = bestCardIndex({ ...state, turn: "keeper", chainSuit: null, lastPower: null });
  if (idx < 0) return "Keeper plans: hold and watch…";
  const card = k.hand[idx];
  const suit = SUITS[card.suit];
  const danger = (card.kind === "strike" || card.kind === "pierce" || card.kind === "drain")
    ? ` — guard up or race ${card.power + state.difficulty.aiBonus} damage`
    : "";
  return `Keeper plans: ${suit.shape} ${card.name} (${effectText(card).toLowerCase()})${danger}`;
}
