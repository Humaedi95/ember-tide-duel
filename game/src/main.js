// Boot and turn orchestration for Ember & Tide Duel.
import { newGame, DIFFICULTIES } from "./state.js";
import { playCard, beginTurn } from "./rules.js";
import { bestCardIndex, planIntent } from "./ai.js";
import { render } from "./render.js";
import { bindInput } from "./input.js";
import { playSound } from "./sound.js";
import { arrangeTableShot, arrangeEndShot } from "./shots.js";

const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261218;
let difficultyId = "standard";
let state = newGame(seed, difficultyId);

function refresh() {
  // Intent is the Keeper's next-turn plan, shown while the player decides.
  if (!state.winner && state.turn === "player") state.intent = planIntent(state);
  render(state, root);
  if (state.fx.length) {
    const fx = state.fx;
    setTimeout(() => { state.fx = state.fx.filter((f) => !fx.includes(f)); render(state, root); }, 1300);
  }
}

function soundFor(card, wasChain) {
  if (state.winner === "player") return "win";
  if (state.winner === "keeper") return "loss";
  if (wasChain) return "chain";
  if (card.kind === "mend" || card.kind === "drain") return "heal";
  if (card.kind === "strike" || card.kind === "pierce") return "hurt";
  return "play";
}

function doPlay(side, index) {
  const card = (side === "player" ? state.player : state.keeper).hand[index];
  if (!card) return false;
  const wasChain = state.chainSuit === card.suit;
  const note = playCard(state, side, index);
  if (!note) return false;
  playSound(soundFor(card, wasChain), state.muted);
  if (side === "player") state.selected = -1;
  refresh();
  return true;
}

// The Keeper plays one card at a time so the player can watch and learn.
function keeperTurn() {
  state.busy = true;
  refresh();
  const step = () => {
    if (state.winner) { state.busy = false; refresh(); return; }
    let idx = bestCardIndex(state);
    if (idx >= 0 && state.rng() < state.difficulty.blunder) {
      const affordable = state.keeper.hand.map((c, i) => i).filter((i) => state.keeper.hand[i].cost <= state.keeper.energy);
      if (affordable.length) idx = affordable[Math.floor(state.rng() * affordable.length)];
    }
    if (idx < 0) {
      state.busy = false;
      state.round++;
      beginTurn(state, "player");
      playSound("deal", state.muted);
      state.log.unshift(`— Round ${state.round}: energy ${state.player.maxEnergy} —`);
      refresh();
      return;
    }
    doPlay("keeper", idx);
    setTimeout(step, 850);
  };
  setTimeout(step, 700);
}

const actions = {
  select(i) {
    if (state.screen !== "table" || state.turn !== "player" || state.busy) return;
    if (i < 0 || i >= state.player.hand.length) return;
    state.selected = state.selected === i ? -1 : i;
    playSound("click", state.muted);
    refresh();
  },
  playIndex(i) {
    if (state.screen !== "table" || state.turn !== "player" || state.busy) return;
    doPlay("player", i);
  },
  playSelected() {
    if (state.selected >= 0) actions.playIndex(state.selected);
  },
  confirm() {
    if (state.screen === "title") actions.start();
    else if (state.screen === "win" || state.screen === "loss") actions.restart();
    else actions.playSelected();
  },
  endTurn() {
    if (state.screen !== "table" || state.turn !== "player" || state.busy || state.winner) return;
    state.selected = -1;
    beginTurn(state, "keeper");
    playSound("deal", state.muted);
    keeperTurn();
  },
  start() {
    state = newGame(seed + Math.floor(Math.random() * 100000), difficultyId);
    state.screen = "table";
    state.muted = actions._muted || false;
    playSound("deal", state.muted);
    refresh();
  },
  restart() {
    if (state.screen === "win" || state.screen === "loss") actions.start();
  },
  setDifficulty(id) {
    if (!DIFFICULTIES[id]) return;
    difficultyId = id;
    state.difficulty = DIFFICULTIES[id];
    playSound("click", state.muted);
    refresh();
  },
  toggleHelp() { state.help = !state.help; refresh(); },
  toggleMute() {
    state.muted = !state.muted;
    actions._muted = state.muted;
    refresh();
  },
};

bindInput(root, actions);

// Screenshot states (?shot=title|table|win|loss) render arranged real states.
const shot = params.get("shot");
if (shot === "table") arrangeTableShot(state);
else if (shot === "win") arrangeEndShot(state, true);
else if (shot === "loss") arrangeEndShot(state, false);
else if (shot === "title") { arrangeTableShot(state); state.screen = "title"; state.selected = -1; }
refresh();
