// engine.js — GameEngine: state, scene switching, the walk tween,
// inventory, hotspots, dialogue, hints, objectives, win/reset.

import { drawScene, noraArt, itemIcon } from './art.js';
import {
  SCENES, ITEMS, EXAMINE, REFUSALS, BELL, OBJECTIVES, HINTS,
  NARRATION_INTRO, EPILOGUE, GAME_TITLE,
} from './story.js';
import { openClockModal, openSafeModal } from './puzzles.js';

const GROUND_Y = 620;

export class GameEngine {
  constructor(audio) {
    this.audio = audio;
    this.reset();
  }

  reset() {
    this.scene = 'study';
    this.flags = {};
    this.inventory = [];
    this.selected = null;
    this.noraX = 640;
    this.noraDir = 'right';
    this.walking = false;
    this.modalOpen = false;
    this.dialogueOpen = false;
    this.ended = false;
    this.started = false;
    this.startTime = null;
    this.endTime = null;
    this.hintsUsed = 0;
    this.clicks = 0;
    this.log = [];
    this.narration = '';
  }

  // ------------------------------------------------------------ rendering

  mount() {
    this.stage = document.getElementById('stage');
    this.sceneBox = document.getElementById('scene-box');
    this.noraBox = document.getElementById('nora-layer');
    this.tooltip = document.getElementById('tooltip');
    this.narrationEl = document.getElementById('narration-line');
    this.logEl = document.getElementById('narration-log');
    this.objectiveEl = document.getElementById('objective');
    this.inventoryEl = document.getElementById('inventory');
    this.dialogueEl = document.getElementById('dialogue');
    this.renderScene();
    this.renderNora();
    this.renderInventory();
    this.setObjective(1);
    this.bindStage();
    this.bindHud();
  }

  renderScene() {
    this.sceneBox.innerHTML = drawScene(this.scene);
    this.sceneBox.querySelectorAll('.hotspot').forEach((g) => {
      const h = this.hotspot(g.dataset.hs);
      g.setAttribute('data-label', h ? h.label : '');
    });
    this.updateSafeDoor();
  }

  updateSafeDoor() {
    if (this.scene !== 'cellar') return;
    const dials = this.sceneBox.querySelector('.safe-dials-art');
    const contents = this.sceneBox.querySelector('.safe-contents');
    if (dials) dials.setAttribute('opacity', this.flags.safeOpened ? '0' : '1');
    if (contents) contents.setAttribute('opacity', this.flags.safeOpened ? '1' : '0');
  }

  renderNora() {
    const flip = this.noraDir === 'left' ? 'scale(-1, 1)' : 'scale(1, 1)';
    this.noraBox.innerHTML = `<svg viewBox="-40 -200 80 205" width="90" height="205">${noraArt()}</svg>`;
    this.noraBox.style.left = `${this.noraX - 45}px`;
    this.noraBox.style.top = `${GROUND_Y - 200}px`;
    this.noraBox.style.transform = flip;
    this.noraBox.classList.toggle('walking', this.walking);
  }

  // ------------------------------------------------------------ narration

  say(text) {
    this.narration = text;
    if (this.log.length === 0 || this.log[this.log.length - 1] !== text) {
      this.log.push(text);
      if (this.log.length > 3) this.log.shift();
    }
    this.narrationEl.textContent = text;
    this.logEl.innerHTML = this.log.slice(0, -1).map((l) => `<div>${l}</div>`).join('');
  }

  setObjective(n) {
    this.objectiveEl.textContent = `Objective: ${OBJECTIVES[n - 1]}`;
  }

  currentObjective() {
    if (this.ended) return 8;
    if (this.flags.confession) return 7;
    if (this.flags.willFound) return 6;
    if (this.flags.enteredCellar) return 5;
    if (this.flags.drawerOpened) return 4;
    if (this.flags.drawerExamined) return 2;
    if (this.flags.letterFound) return 3;
    return 1;
  }

  refreshObjective() {
    this.setObjective(this.currentObjective());
  }

  // ------------------------------------------------------------ inventory

  addItem(id) {
    if (!this.inventory.includes(id)) {
      this.inventory.push(id);
      this.audio.play('pickup');
      this.renderInventory();
    }
  }

  renderInventory() {
    this.inventoryEl.innerHTML = this.inventory.map((id) => {
      const item = ITEMS[id];
      const sel = this.selected === id ? ' selected' : '';
      return `<button type="button" class="slot${sel}" data-item="${id}" title="${item.name}">${itemIcon(id)}<span>${item.name}</span></button>`;
    }).join('') || '<div class="inv-empty">Inventory is empty.</div>';
    this.inventoryEl.querySelectorAll('.slot').forEach((b) => {
      b.addEventListener('click', () => this.clickInventory(b.dataset.item));
    });
  }

  clickInventory(id) {
    this.audio.play('click');
    this.clicks++;
    if (this.selected === id) {
      this.selected = null;
    } else {
      this.selected = id;
      if (ITEMS[id].text) this.say(`${ITEMS[id].name}: ${ITEMS[id].text}`);
    }
    this.renderInventory();
  }

  // ------------------------------------------------------------ walking

  hotspot(id) {
    return SCENES[this.scene].hotspots.find((h) => h.id === id) || null;
  }

  walkTo(x, done) {
    const start = this.noraX;
    const dx = x - start;
    if (Math.abs(dx) < 4) { done(); return; }
    this.noraDir = dx > 0 ? 'right' : 'left';
    this.walking = true;
    this.renderNora();
    const dur = Math.min(600, Math.abs(dx) * 1.4);
    const t0 = performance.now();
    let lastStep = t0;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      this.noraX = start + dx * p;
      if (now - lastStep > 180) {
        this.audio.play('footstep');
        lastStep = now;
      }
      this.renderNora();
      if (p < 1) requestAnimationFrame(step);
      else {
        this.walking = false;
        this.renderNora();
        done();
      }
    };
    requestAnimationFrame(step);
  }

  // ------------------------------------------------------------ hotspots

  bindStage() {
    this.stage.addEventListener('click', (e) => {
      const g = e.target.closest('.hotspot');
      if (!g || this.modalOpen || this.dialogueOpen || this.walking || this.ended) return;
      this.clickHotspot(g.dataset.hs);
    });
    this.stage.addEventListener('mousemove', (e) => {
      const g = e.target.closest('.hotspot');
      if (!g || this.modalOpen || this.dialogueOpen) { this.hideTooltip(); return; }
      const label = g.dataset.label || '';
      const text = this.selected ? `Use ${ITEMS[this.selected].name} on ${label}` : label;
      this.showTooltip(text, e.clientX, e.clientY);
    });
    this.stage.addEventListener('mouseleave', () => this.hideTooltip());
  }

  showTooltip(text, x, y) {
    const r = this.stage.getBoundingClientRect();
    this.tooltip.textContent = text;
    this.tooltip.style.display = 'block';
    this.tooltip.style.left = `${x - r.left + 14}px`;
    this.tooltip.style.top = `${y - r.top + 10}px`;
  }

  pinTooltip(text) {
    const r = this.stage.getBoundingClientRect();
    this.tooltip.textContent = text;
    this.tooltip.style.display = 'block';
    this.tooltip.style.left = `${r.width * 0.82}px`;
    this.tooltip.style.top = `${r.height * 0.09}px`;
  }

  hideTooltip() {
    this.tooltip.style.display = 'none';
  }

  clickHotspot(id) {
    const h = this.hotspot(id);
    if (!h) return;
    this.clicks++;
    this.audio.play('click');
    this.hideTooltip();
    const used = this.selected;
    this.selected = null;
    this.renderInventory();
    this.walkTo(h.walkX, () => this.runHotspot(h, used));
  }

  runHotspot(h, used) {
    if (h.exit) {
      this.changeScene(h.exit);
      return;
    }
    switch (h.id) {
      case 'desk-drawer': this.doDrawer(used); break;
      case 'fireplace': this.doFireplace(); break;
      case 'portrait': this.say(EXAMINE.portrait); break;
      case 'bookshelf': this.say(EXAMINE.bookshelf); break;
      case 'mrs-bell': this.doBell(used); break;
      case 'coat-stand': this.doCoat(); break;
      case 'grandfather-clock': this.doClock(used); break;
      case 'telephone': this.doTelephone(); break;
      case 'cellar-door': this.doCellarDoor(used); break;
      case 'wall-safe': this.doSafe(used); break;
      case 'wine-rack': this.say(EXAMINE['wine-rack']); break;
      case 'old-trunk': this.say(EXAMINE['old-trunk']); break;
      default: this.say('Nothing of interest here.');
    }
  }

  refuse(itemId) {
    this.audio.play('deny');
    this.say(REFUSALS[itemId] || REFUSALS.generic);
  }

  doDrawer(used) {
    if (used) {
      if (used === 'brass-key') {
        if (this.flags.drawerOpened) { this.say(EXAMINE['desk-drawer-open']); return; }
        this.flags.drawerOpened = true;
        this.audio.play('unlock');
        this.addItem('cellar-key');
        this.say('The drawer opens. Inside: a heavy iron key, tagged \u201Ccellar\u201D \u2014 and a letter in Crane\u2019s hand: \u201CIf anything happens to me, the truth is below.\u201D');
        this.refreshObjective();
      } else this.refuse(used);
      return;
    }
    if (this.flags.drawerOpened) { this.say(EXAMINE['desk-drawer-open']); return; }
    this.flags.drawerExamined = true;
    this.say(EXAMINE['desk-drawer-locked']);
    this.refreshObjective();
  }

  doFireplace() {
    if (this.flags.letterFound) { this.say(EXAMINE['fireplace-empty']); return; }
    this.flags.letterFound = true;
    this.audio.play('paper');
    this.addItem('burnt-letter');
    this.say(EXAMINE.fireplace);
    this.refreshObjective();
  }

  doCoat() {
    if (this.flags.brassKey) { this.say(EXAMINE['coat-stand-empty']); return; }
    this.flags.brassKey = true;
    this.addItem('brass-key');
    this.say(EXAMINE['coat-stand']);
  }

  doClock(used) {
    if (used) { this.refuse(used); return; }
    this.audio.play('click');
    openClockModal(this);
  }

  doTelephone() {
    if (this.flags.confession) {
      this.flags.policeCalled = true;
      this.audio.play('success');
      this.endGame();
      return;
    }
    this.say(EXAMINE['telephone-early']);
  }

  doCellarDoor(used) {
    if (this.flags.cellarUnlocked) {
      this.flags.enteredCellar = true;
      this.changeScene('cellar');
      return;
    }
    if (used) {
      if (used === 'cellar-key') {
        this.flags.cellarUnlocked = true;
        this.audio.play('unlock');
        this.say('The old key turns with a groan. Cold air rises from below.');
        this.flags.enteredCellar = true;
        this.changeScene('cellar');
        this.refreshObjective();
      } else this.refuse(used);
      return;
    }
    this.say(EXAMINE['cellar-door-locked']);
  }

  doSafe(used) {
    if (used) { this.refuse(used); return; }
    if (this.flags.safeOpened) { this.say(EXAMINE['wall-safe-open']); return; }
    this.audio.play('click');
    openSafeModal(this);
  }

  // ------------------------------------------------------------ puzzles

  clockSolved() {
    this.flags.clockSolved = true;
    this.addItem('combo-note');
    this.say('The clock chimes \u2014 and a hidden drawer springs open. Inside: a slip of paper. \u201CThe year it all began \u2014 1947.\u201D');
    this.refreshObjective();
  }

  safeSolved() {
    this.flags.safeOpened = true;
    this.audio.play('success');
    this.addItem('last-will');
    this.addItem('silver-locket');
    this.flags.willFound = true;
    this.updateSafeDoor();
    this.say('The safe swings open. Inside: a sealed envelope \u2014 Crane\u2019s will \u2014 and a silver locket.');
    this.refreshObjective();
  }

  // ------------------------------------------------------------ dialogue

  doBell(used) {
    if (used === 'last-will') { this.showWill(); return; }
    if (used === 'silver-locket') {
      this.showDialogue('Mrs. Bell', BELL.locket, null);
      return;
    }
    if (used) { this.refuse(used); return; }
    this.openBellDialogue();
  }

  openBellDialogue() {
    const f = this.flags;
    if (f.confession) {
      this.showDialogue('Mrs. Bell', BELL.afterConfession, null);
      return;
    }
    if (f.willFound) {
      this.showDialogue('Mrs. Bell', BELL.afterWill, BELL.willChoices, (choice) => {
        if (choice === 'show') this.showWill();
        else this.closeDialogue();
      });
      return;
    }
    let lead = BELL.intro;
    if (f.drawerOpened) lead = BELL.afterDrawer;
    else if (f.letterFound) lead = BELL.afterLetter;
    const first = !f.bellMet;
    f.bellMet = true;
    // First talk always delivers the case intro; her memory lines show
    // on later talks, once she knows what Nora has already found.
    const text = first ? `${BELL.intro} ${BELL.intro2}` : lead;
    this.showDialogue('Mrs. Bell', text, BELL.choices, (choice) => {
      const c = BELL.choices.find((x) => x.id === choice);
      if (c) {
        this.flags[`bell_${choice}`] = true;
        this.showDialogue('Mrs. Bell', c.reply, null);
      }
    });
  }

  showWill() {
    this.flags.confession = true;
    this.audio.play('success');
    this.showDialogue('Mrs. Bell', `${BELL.confession} ${BELL.confession2}`, null);
    this.say('Mrs. Bell breaks down. \u201CMr. Marsh paid me to hide it.\u201D The will is real \u2014 and Marsh was here that night.');
    this.refreshObjective();
  }

  showDialogue(speaker, text, choices, onChoice) {
    this.dialogueOpen = true;
    this.dialogueEl.innerHTML = `
      <div class="dlg-speaker">${speaker}</div>
      <div class="dlg-text">${text}</div>
      <div class="dlg-choices"></div>`;
    const box = this.dialogueEl.querySelector('.dlg-choices');
    const addBtn = (label, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dlg-btn';
      b.textContent = label;
      b.addEventListener('click', () => { this.audio.play('click'); fn(); });
      box.appendChild(b);
    };
    if (choices) choices.forEach((c) => addBtn(c.label, () => onChoice(c.id)));
    addBtn(choices ? 'Leave' : 'Close', () => this.closeDialogue());
    this.dialogueEl.style.display = 'block';
  }

  closeDialogue() {
    this.dialogueOpen = false;
    this.dialogueEl.style.display = 'none';
    this.dialogueEl.innerHTML = '';
  }

  // ------------------------------------------------------------ modals / HUD

  openModal() { this.modalOpen = true; }
  closeModal() { this.modalOpen = false; }

  bindHud() {
    document.getElementById('btn-hint').addEventListener('click', () => {
      this.hintsUsed++;
      this.clicks++;
      this.audio.play('click');
      this.say(`Hint: ${this.currentHint()}`);
    });
    document.getElementById('btn-sound').addEventListener('click', (e) => {
      this.audio.ensure();
      this.audio.setMuted(!this.audio.muted);
      e.currentTarget.textContent = this.audio.muted ? 'Sound: Off' : 'Sound: On';
      this.audio.play('click');
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.play('click');
      this.restartToTitle();
    });
    document.getElementById('btn-help').addEventListener('click', () => {
      this.audio.play('click');
      this.say('Click a glowing spot to walk there and look. Click an item to pick it up, then click a spot to use it on. The Hint button always knows the next step.');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.dialogueOpen) this.closeDialogue();
      } else if (e.key === 'h' || e.key === 'H') {
        document.getElementById('btn-hint').click();
      } else if (e.key === 'm' || e.key === 'M') {
        document.getElementById('btn-sound').click();
      }
    });
  }

  currentHint() {
    if (this.ended) return HINTS.done;
    if (this.flags.confession) return HINTS.police;
    if (this.flags.willFound) return HINTS.will;
    if (this.flags.enteredCellar) return HINTS.safe;
    if (this.flags.drawerOpened) return HINTS.cellar;
    if (this.flags.clockSolved) return HINTS.cellar;
    if (this.flags.letterFound) return HINTS.clock;
    if (this.flags.drawerExamined) return HINTS.drawer;
    return HINTS.start;
  }

  // ------------------------------------------------------------ scenes / flow

  changeScene(sceneId) {
    this.stage.classList.add('fading');
    window.setTimeout(() => {
      this.scene = sceneId;
      this.noraX = sceneId === 'cellar' ? 1120 : 640;
      this.noraDir = sceneId === 'cellar' ? 'left' : 'right';
      this.renderScene();
      this.renderNora();
      this.stage.classList.remove('fading');
      if (sceneId === 'cellar' && !this.flags.enteredCellar) this.flags.enteredCellar = true;
      this.refreshObjective();
    }, 260);
  }

  begin() {
    this.audio.ensure();
    this.audio.startRain();
    this.started = true;
    this.startTime = Date.now();
    document.getElementById('title-screen').style.display = 'none';
    document.getElementById('hud').style.display = 'flex';
    this.say(NARRATION_INTRO);
    this.refreshObjective();
  }

  endGame() {
    this.ended = true;
    this.endTime = Date.now();
    const secs = Math.max(1, Math.round((this.endTime - this.startTime) / 1000));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    document.getElementById('ending-time').textContent = mm + ':' + ss;
    document.getElementById('ending-hints').textContent = String(this.hintsUsed);
    document.getElementById('ending-clicks').textContent = String(this.clicks);
    document.getElementById('ending-screen').style.display = 'flex';
    this.setObjective(8);
  }

  restartToTitle() {
    const audio = this.audio;
    this.reset();
    this.audio = audio;
    document.getElementById('ending-screen').style.display = 'none';
    document.getElementById('title-screen').style.display = 'flex';
    document.getElementById('hud').style.display = 'none';
    this.closeDialogue();
    this.scene = 'study';
    this.renderScene();
    this.renderNora();
    this.renderInventory();
    this.setObjective(1);
    this.narrationEl.textContent = '';
    this.logEl.innerHTML = '';
  }

  // ------------------------------------------------------------ ?shot= states

  applyShot(name) {
    this.begin();
    if (name === 'cover') {
      this.addItem('brass-key');
      this.addItem('burnt-letter');
      this.flags.letterFound = true;
      this.flags.brassKey = true;
      this.flags.drawerExamined = true;
      this.noraX = 1000;
      this.renderNora();
      this.say('The desk drawer is locked. The key must be somewhere in the house.');
      this.refreshObjective();
      this.showDialogue('Mrs. Bell', `${BELL.intro} ${BELL.intro2}`, BELL.choices, (choice) => {
        const c = BELL.choices.find((x) => x.id === choice);
        if (c) this.showDialogue('Mrs. Bell', c.reply, null);
      });
    } else if (name === 'hallway') {
      this.addItem('brass-key');
      this.addItem('burnt-letter');
      this.addItem('combo-note');
      this.flags.letterFound = true;
      this.flags.brassKey = true;
      this.flags.clockSolved = true;
      this.scene = 'hallway';
      this.noraX = 830;
      this.renderScene();
      this.renderNora();
      this.say('The clock chimes \u2014 and a hidden drawer springs open. Inside: a slip of paper. \u201CThe year it all began \u2014 1947.\u201D');
      this.refreshObjective();
      this.pinTooltip('Grandfather Clock');
      openClockModal(this);
      // Set the modal clock to 11:40 for the shot.
      const setBtn = (sel, times) => {
        const b = document.querySelector(sel);
        for (let i = 0; i < times; i++) b.click();
      };
      setBtn('[data-h="1"]', 3);
      setBtn('[data-m="5"]', 7);
    } else if (name === 'cellar') {
      ['brass-key', 'burnt-letter', 'cellar-key', 'combo-note', 'last-will', 'silver-locket']
        .forEach((id) => this.addItem(id));
      this.flags.letterFound = true;
      this.flags.brassKey = true;
      this.flags.drawerOpened = true;
      this.flags.clockSolved = true;
      this.flags.cellarUnlocked = true;
      this.flags.safeOpened = true;
      this.flags.willFound = true;
      this.flags.enteredCellar = true;
      this.scene = 'cellar';
      this.noraX = 780;
      this.renderScene();
      this.renderNora();
      this.say('The safe swings open. Inside: a sealed envelope \u2014 Crane\u2019s will \u2014 and a silver locket.');
      this.refreshObjective();
    } else if (name === 'ending') {
      this.ended = true;
      this.startTime = Date.now() - 1000 * 60 * 14 - 1000 * 37;
      this.hintsUsed = 2;
      this.clicks = 47;
      this.endGame();
    }
  }
}
