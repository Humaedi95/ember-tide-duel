// Card catalogue for Ember & Tide Duel: four suits, told apart by colour AND shape.
export const SUITS = {
  ember: { id: "ember", name: "Ember", shape: "▲", color: "#ff5a3c", deep: "#7a1e10", glow: "#ffb199" },
  tide:  { id: "tide",  name: "Tide",  shape: "●", color: "#2ea8ff", deep: "#0d3d63", glow: "#a8dcff" },
  grove: { id: "grove", name: "Grove", shape: "◆", color: "#3ddc74", deep: "#14532a", glow: "#b2f2c6" },
  storm: { id: "storm", name: "Storm", shape: "★", color: "#ffc93c", deep: "#6b4d05", glow: "#ffe9a8" },
};
export const SUIT_IDS = Object.keys(SUITS);

// One template per kind of play; each suit gives it its own name and flavour.
const TEMPLATES = [
  { kind: "strike", cost: 1, power: 3, names: { ember: "Cinder Jab", tide: "Foam Slap", grove: "Thorn Flick", storm: "Static Snap" } },
  { kind: "strike", cost: 2, power: 5, names: { ember: "Ember Arc", tide: "Wave Breaker", grove: "Briar Lash", storm: "Volt Lance" } },
  { kind: "strike", cost: 3, power: 8, names: { ember: "Pyre Fall", tide: "Deep Current", grove: "Rootquake", storm: "Sky Rend" } },
  { kind: "pierce", cost: 2, power: 4, names: { ember: "Glass Spark", tide: "Needle Rain", grove: "Seed Dart", storm: "Ion Needle" } },
  { kind: "guard",  cost: 1, power: 4, names: { ember: "Ash Veil", tide: "Shell Wall", grove: "Bark Aegis", storm: "Static Field" } },
  { kind: "guard",  cost: 2, power: 7, names: { ember: "Kiln Door", tide: "Tide Bastion", grove: "Elder Canopy", storm: "Storm Dome" } },
  { kind: "mend",   cost: 2, power: 5, names: { ember: "Warm Hearth", tide: "Clear Spring", grove: "Sap Blessing", storm: "Second Wind" } },
  { kind: "surge",  cost: 1, power: 2, names: { ember: "Kindled Thought", tide: "Incoming Tide", grove: "New Shoots", storm: "Tailwind" } },
  { kind: "drain",  cost: 3, power: 6, names: { ember: "Soul Ember", tide: "Leech Current", grove: "Hungry Roots", storm: "Charge Theft" } },
  { kind: "rally",  cost: 2, power: 3, names: { ember: "Banner of Coals", tide: "Harbour Bell", grove: "Grove Chorus", storm: "Thunder Call" } },
];

export function effectText(card) {
  switch (card.kind) {
    case "strike": return `Deal ${card.power} damage`;
    case "pierce": return `Deal ${card.power}, ignores shield`;
    case "guard":  return `Gain ${card.power} shield`;
    case "mend":   return `Restore ${card.power} life`;
    case "surge":  return `Draw ${card.power}, gain 1 energy`;
    case "drain":  return `Deal ${card.power}, heal half`;
    case "rally":  return `Gain ${card.power} shield, draw 1`;
    default: return "";
  }
}

export function kindLabel(kind) {
  return { strike: "STRIKE", pierce: "PIERCE", guard: "GUARD", mend: "MEND", surge: "SURGE", drain: "DRAIN", rally: "RALLY" }[kind] || kind.toUpperCase();
}

let uid = 1;
// A full 40-card deck: every template in every suit, shuffled by the caller.
export function buildDeck() {
  const deck = [];
  for (const t of TEMPLATES) {
    for (const suit of SUIT_IDS) {
      deck.push({ uid: uid++, suit, kind: t.kind, cost: t.cost, power: t.power, name: t.names[suit] });
    }
  }
  return deck;
}

export function makeCard(suit, kind, cost, power, name) {
  return { uid: uid++, suit, kind, cost, power, name };
}
