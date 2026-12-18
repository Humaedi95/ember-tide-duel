// DOM rendering: heroes, hands, arena, title and end screens.
import { SUITS, effectText, kindLabel } from "./cards.js";
import { previewBonus } from "./rules.js";
import { starsFor } from "./state.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(state, side, card, index, small) {
  const suit = SUITS[card.suit];
  const me = side === "player" ? state.player : state.keeper;
  const affordable = card.cost <= me.energy;
  const bonus = previewBonus(state, side, card);
  const bonusTotal = bonus.chain + bonus.pair;
  const selected = side === "player" && state.selected === index;
  const chainable = side === "player" && state.turn === "player" && state.chainSuit === card.suit;
  const cls = ["card", `suit-${card.suit}`, small ? "small" : "big",
    selected ? "selected" : "", chainable ? "chainable" : "",
    side === "player" && !affordable ? "unaffordable" : ""].join(" ");
  return `<div class="${cls}" data-side="${side}" data-index="${index}" style="--suit:${suit.color};--deep:${suit.deep};--glow:${suit.glow};animation-delay:${index * 70}ms" title="${esc(card.name)} — ${esc(effectText(card))}">
    <div class="card-top"><span class="cost" title="Energy cost">${card.cost}</span><span class="suit-shape">${suit.shape}</span><span class="power" title="Power">${card.power}${bonusTotal ? `<em>+${bonusTotal}</em>` : ""}</span></div>
    <div class="card-art art-${card.kind}"><span class="art-shape">${suit.shape}</span><span class="art-kind">${kindLabel(card.kind)}</span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-suit">${suit.shape} ${suit.name} · cost ${card.cost}</div>
    <div class="card-text">${esc(effectText(card))}${bonus.chain ? `<b class="bonus">CHAIN +2</b>` : ""}${bonus.pair ? `<b class="bonus">PAIR +2</b>` : ""}</div>
    ${side === "player" ? `<div class="card-key">${index + 1}</div>` : ""}
  </div>`;
}

function heroHtml(state, side) {
  const h = side === "player" ? state.player : state.keeper;
  const lifePct = Math.max(0, Math.round((h.life / h.maxLife) * 100));
  const pips = Array.from({ length: 6 }, (_, i) =>
    `<span class="pip ${i < h.energy ? "on" : i < h.maxEnergy ? "spent" : "locked"}"></span>`).join("");
  const fx = state.fx.filter((f) => f.side === side)
    .map((f, i) => `<span class="floater ${f.kind}" style="left:${38 + i * 16}%">${esc(f.text)}</span>`).join("");
  return `<div class="hero hero-${side}">
    <div class="portrait portrait-${side}"><span>${side === "player" ? "☀" : "☾"}</span></div>
    <div class="hero-main">
      <div class="hero-name">${esc(h.name)}</div>
      <div class="life-row"><span class="life-num">❤ ${Math.max(0, h.life)}<small>/${h.maxLife}</small></span>
        <span class="life-bar"><i style="width:${lifePct}%"></i></span>
        <span class="shield-num">🛡 ${h.shield}</span></div>
      <div class="hero-sub"><span class="energy" title="Energy">⚡ ${h.energy}/${h.maxEnergy} ${pips}</span>
        <span>🂠 deck ${h.deck.length}</span><span>discard ${h.discard.length}</span>
        <span>damage dealt ${h.damageDealt}</span></div>
    </div>${fx}</div>`;
}

function arenaHtml(state) {
  const recent = state.history.slice(-6);
  const played = recent.length
    ? recent.map(({ side, card }) => {
        const suit = SUITS[card.suit];
        return `<div class="played-chip ${side}" style="--suit:${suit.color}" title="${esc(card.name)}">
          <b>${suit.shape} ${card.power}</b><span>${esc(card.name)}</span><small>${side === "player" ? "you" : "Keeper"}</small></div>`;
      }).join("")
    : `<div class="played-empty">Played cards land here — chain the same suit for +2, pair the same power for +2 and a draw.</div>`;
  const chain = state.chainSuit
    ? `<div class="chain-banner" style="--suit:${SUITS[state.chainSuit].color}">${SUITS[state.chainSuit].shape} CHAIN ×${state.chainCount} — next ${SUITS[state.chainSuit].name} card gets +2</div>`
    : `<div class="chain-banner idle">No chain yet — play two ${"▲●◆★"} of one suit in a row</div>`;
  const log = state.log.slice(0, 3).map((l) => `<div>${esc(l)}</div>`).join("");
  return `<div class="arena">
    <div class="arena-left">${chain}<div class="played-row">${played}</div></div>
    <div class="arena-log">${log}</div>
  </div>`;
}

function tableHtml(state) {
  const sel = state.selected >= 0 ? state.player.hand[state.selected] : null;
  const turnLabel = state.winner ? "Duel over"
    : state.turn !== "player" ? "☾ Keeper is playing…"
    : sel ? `▶ ${sel.name}: ${effectText(sel)} for ${sel.cost} ⚡ — PLAY or double-click`
    : "▶ YOUR TURN — click a card, then PLAY (or double-click)";
  return `<div class="table">
    <header class="topbar">
      ${heroHtml(state, "keeper")}
      <div class="intent">🔮 ${esc(state.intent || "Keeper plans: …")}</div>
      <div class="score-box"><div>ROUND <b>${state.round}</b></div><div>SCORE <b>${state.player.damageDealt}</b> dmg</div><div>${state.difficulty.label}</div></div>
    </header>
    <section class="hand hand-keeper"><div class="hand-label">Keeper's hand — face up, read it and counter</div>
      <div class="cards">${state.keeper.hand.map((c, i) => cardHtml(state, "keeper", c, i, true)).join("") || '<div class="empty-hand">hand empty</div>'}</div></section>
    ${arenaHtml(state)}
    <section class="hand hand-player"><div class="cards">${state.player.hand.map((c, i) => cardHtml(state, "player", c, i, false)).join("") || '<div class="empty-hand">hand empty — end your turn</div>'}</div></section>
    <footer class="bottombar">
      ${heroHtml(state, "player")}
      <div class="turn-label">${turnLabel}</div>
      <div class="controls">
        <button id="btn-play" ${state.selected < 0 || state.turn !== "player" || state.busy ? "disabled" : ""}>▶ PLAY CARD</button>
        <button id="btn-end" class="primary" ${state.turn !== "player" || state.busy || state.winner ? "disabled" : ""}>END TURN ⏭</button>
        <button id="btn-help">? HELP</button>
        <button id="btn-mute">${state.muted ? "🔇" : "🔊"}</button>
      </div>
    </footer>
    ${state.help ? helpHtml() : ""}
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay help-overlay"><div class="panel help-panel">
    <h2>How to play</h2>
    <p>Reduce the <b>Keeper of the Ninth Lantern</b> from 24 life to 0 before she does the same to you.
    Energy grows each round (1 → 6). Shield absorbs damage first; pierce ignores shield.</p>
    <p><b>▲ Ember ● Tide ◆ Grove ★ Storm</b> — suits differ by colour <i>and</i> shape.
    <b>Chain:</b> play the same suit twice in a row for <b>+2 power</b>.
    <b>Pair:</b> play the same power value twice for <b>+2 and draw 1</b>.</p>
    <p>The Keeper's hand is <b>face up</b> and her intent is shown — guard when she plans a big strike,
    race her when she plans to mend. Keys: <b>1–5</b> select, <b>Enter</b> play, <b>E</b> end turn, <b>H</b> help, <b>M</b> mute.</p>
    <button id="btn-close-help" class="primary big-btn">BACK TO THE DUEL</button>
  </div></div>`;
}

function titleHtml(state) {
  const diffs = ["calm", "standard", "fierce"].map((id) =>
    `<button class="diff ${state.difficulty.id === id ? "chosen" : ""}" data-diff="${id}">${id.toUpperCase()}</button>`).join("");
  return `<div class="overlay title-overlay"><div class="title-card">
    <div class="title-suits"><span class="s-ember">▲</span><span class="s-tide">●</span><span class="s-grove">◆</span><span class="s-storm">★</span></div>
    <h1>EMBER <em>&amp;</em> TIDE<br>DUEL</h1>
    <p class="tagline">A lantern-lit card duel against the Keeper of the Ninth Lantern.<br>
    Her hand lies face up. Chain suits, pair powers, and read her intent to counter her.</p>
    <div class="title-rules">
      <div><b>❤ 24 life</b><span>shield absorbs first</span></div>
      <div><b>⚡ Energy 1→6</b><span>grows every round</span></div>
      <div><b>▲●◆★ Chain +2</b><span>same suit, back to back</span></div>
      <div><b>Pair +2</b><span>same power, draw 1</span></div>
    </div>
    <div class="diff-row"><span>Difficulty</span>${diffs}</div>
    <button id="btn-start" class="primary big-btn">⚔ START DUEL</button>
    <button id="btn-help" class="ghost-btn">How to play (H)</button>
    <p class="keys-line">Mouse: click card → PLAY, or double-click · Keys 1–5, Enter, E, H, M</p>
  </div>${state.help ? helpHtml() : ""}</div>`;
}

function endHtml(state, won) {
  const stars = starsFor(state);
  const starRow = won ? `<div class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>` : `<div class="stars dim">☾</div>`;
  return `<div class="overlay end-overlay ${won ? "won" : "lost"}"><div class="panel end-panel">
    ${won ? '<div class="flourish">✦ ✧ ✦ ✧ ✦</div>' : ""}
    <h1>${won ? "🏆 VICTORY" : "☾ DEFEAT"}</h1>
    <p class="tagline">${won
      ? "The Ninth Lantern bows to you. The sunken stair is yours to climb."
      : "The Keeper keeps her lantern — this time. Shuffle up and read her hand again."}</p>
    ${starRow}
    <div class="stats">
      <div><b>${state.round}</b><span>rounds</span></div>
      <div><b>${state.player.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${state.player.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${state.player.chains}</b><span>chains landed</span></div>
      <div><b>${Math.max(0, state.player.life)} ❤</b><span>your life left</span></div>
      <div><b>${Math.max(0, state.keeper.life)} ❤</b><span>Keeper life left</span></div>
    </div>
    <button id="btn-again" class="primary big-btn">${won ? "▶ PLAY AGAIN" : "↻ TRY AGAIN"} (R)</button>
  </div></div>`;
}

export function render(state, root) {
  let html = tableHtml(state);
  if (state.screen === "title") html += titleHtml(state);
  if (state.screen === "win") html += endHtml(state, true);
  if (state.screen === "loss") html += endHtml(state, false);
  root.innerHTML = html;
}
