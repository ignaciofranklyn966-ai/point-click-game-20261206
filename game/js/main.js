// main.js — bootstrap: build the engine, wire the title/ending buttons,
// and apply ?shot= states for screenshots (states reachable by real play too).

import { GameEngine } from './engine.js';
import { AudioEngine } from './audio.js';
import { EPILOGUE } from './story.js';

// Fit the fixed 1280x800 stage into the browser window.
function fitStage() {
  const wrap = document.getElementById('stage-wrap');
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  wrap.style.transform = `scale(${s})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const audio = new AudioEngine();
const engine = new GameEngine(audio);
engine.mount();

document.getElementById('ending-epilogue').textContent = EPILOGUE;

document.getElementById('btn-begin').addEventListener('click', () => {
  audio.play('click');
  engine.begin();
});
document.getElementById('btn-again').addEventListener('click', () => {
  audio.play('click');
  engine.restartToTitle();
});
document.getElementById('btn-help-title').addEventListener('click', () => {
  const help = document.getElementById('title-help');
  help.style.display = help.style.display === 'none' ? 'block' : 'none';
});

// Screenshot states: ?shot=cover|hallway|cellar|ending
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) {
  engine.applyShot(shot);
}

// Handle for automated tests (and for the ?shot= states above).
window.__game = engine;
