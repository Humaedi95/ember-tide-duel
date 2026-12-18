// Tiny WebAudio bleeps, generated in code — no audio files.
let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type, gain) {
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}
export function playSound(name, muted) {
  if (muted) return;
  try {
    if (name === "play") { tone(520, 0, 0.12, "triangle", 0.12); tone(780, 0.06, 0.14, "triangle", 0.1); }
    else if (name === "hurt") { tone(160, 0, 0.22, "sawtooth", 0.1); tone(110, 0.05, 0.25, "sawtooth", 0.08); }
    else if (name === "heal") { tone(660, 0, 0.15, "sine", 0.1); tone(880, 0.1, 0.2, "sine", 0.1); }
    else if (name === "chain") { tone(740, 0, 0.1, "square", 0.06); tone(988, 0.08, 0.1, "square", 0.06); tone(1318, 0.16, 0.18, "square", 0.06); }
    else if (name === "deal") tone(340, 0, 0.07, "triangle", 0.07);
    else if (name === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.12));
    else if (name === "loss") [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.32, "triangle", 0.11));
    else if (name === "click") tone(600, 0, 0.05, "sine", 0.06);
  } catch (e) { /* audio is decoration; never break the duel */ }
}
