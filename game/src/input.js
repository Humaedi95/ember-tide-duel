// Mouse and keyboard input, wired to the actions main.js provides.
export function bindInput(root, actions) {
  root.addEventListener("click", (ev) => {
    const card = ev.target.closest(".card[data-side='player']");
    if (card) { actions.select(Number(card.dataset.index)); return; }
    const diff = ev.target.closest("[data-diff]");
    if (diff) { actions.setDifficulty(diff.dataset.diff); return; }
    switch (ev.target.id) {
      case "btn-start": actions.start(); break;
      case "btn-again": actions.restart(); break;
      case "btn-play": actions.playSelected(); break;
      case "btn-end": actions.endTurn(); break;
      case "btn-help": actions.toggleHelp(); break;
      case "btn-close-help": actions.toggleHelp(); break;
      case "btn-mute": actions.toggleMute(); break;
    }
  });
  root.addEventListener("dblclick", (ev) => {
    const card = ev.target.closest(".card[data-side='player']");
    if (card) actions.playIndex(Number(card.dataset.index));
  });
  window.addEventListener("keydown", (ev) => {
    const key = ev.key.toLowerCase();
    if (key >= "1" && key <= "7") actions.select(Number(key) - 1);
    else if (key === "enter" || key === " ") { ev.preventDefault(); actions.confirm(); }
    else if (key === "e") actions.endTurn();
    else if (key === "h") actions.toggleHelp();
    else if (key === "m") actions.toggleMute();
    else if (key === "r") actions.restart();
  });
}
