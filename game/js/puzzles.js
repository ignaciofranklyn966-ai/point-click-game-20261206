// puzzles.js — the two puzzle modals: the grandfather clock and the wall safe.
// Both are plain DOM; the engine owns the state, these own the widgets.

function el(html) {
  const wrap = document.createElement('div');
  wrap.innerHTML = html.trim();
  return wrap.firstElementChild;
}

function clockFace(hour, minute) {
  const ha = ((hour % 12) + minute / 60) * 30 - 90;
  const ma = minute * 6 - 90;
  const hx = 110 + Math.cos((ha * Math.PI) / 180) * 42;
  const hy = 110 + Math.sin((ha * Math.PI) / 180) * 42;
  const mx = 110 + Math.cos((ma * Math.PI) / 180) * 68;
  const my = 110 + Math.sin((ma * Math.PI) / 180) * 68;
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180;
    const x1 = 110 + Math.cos(a) * 88; const y1 = 110 + Math.sin(a) * 88;
    const x2 = 110 + Math.cos(a) * 96; const y2 = 110 + Math.sin(a) * 96;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#eadfc8" stroke-width="3"/>`;
  }).join('');
  const nums = [12, 3, 6, 9].map((n) => {
    const a = ((n % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    return `<text x="${110 + Math.cos(a) * 70}" y="${110 + Math.sin(a) * 70 + 5}" font-family="Georgia, serif" font-size="15" fill="#eadfc8" text-anchor="middle">${n}</text>`;
  }).join('');
  return `<svg viewBox="0 0 220 220" width="220" height="220" aria-label="Clock face">
    <circle cx="110" cy="110" r="104" fill="#16242e" stroke="#f2b04e" stroke-width="4"/>
    ${ticks}${nums}
    <line x1="110" y1="110" x2="${hx}" y2="${hy}" stroke="#eadfc8" stroke-width="6" stroke-linecap="round"/>
    <line x1="110" y1="110" x2="${mx}" y2="${my}" stroke="#f2b04e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="110" cy="110" r="6" fill="#f2b04e"/>
  </svg>`;
}

// Opens the clock modal. Calls engine.clockSolved() on 11:40, engine.clockWrong() otherwise.
export function openClockModal(engine) {
  let hour = 8;
  let minute = 5;
  const modal = el(`<div class="modal" role="dialog" aria-label="Grandfather clock">
    <div class="modal-box">
      <h2>The Grandfather Clock</h2>
      <p class="modal-sub">Its hands are wrong. Set the time Crane wound it to each evening.</p>
      <div class="clock-face"></div>
      <div class="clock-readout" aria-live="polite"></div>
      <div class="clock-btns">
        <button type="button" data-h="-1">Hour &minus;</button>
        <button type="button" data-h="1">Hour +</button>
        <button type="button" data-m="-5">Minute &minus;</button>
        <button type="button" data-m="5">Minute +</button>
      </div>
      <div class="modal-actions">
        <button type="button" class="primary" data-act="try">Try the time</button>
        <button type="button" data-act="close">Step away</button>
      </div>
      <p class="modal-msg" aria-live="polite"></p>
    </div>
  </div>`);
  const face = modal.querySelector('.clock-face');
  const readout = modal.querySelector('.clock-readout');
  const msg = modal.querySelector('.modal-msg');
  const render = () => {
    face.innerHTML = clockFace(hour, minute);
    const h = String(hour).padStart(2, '0');
    const m = String(minute).padStart(2, '0');
    readout.textContent = `${h}:${m}`;
  };
  const set = (h, m) => {
    if (h) hour = ((hour + h - 1 + 12) % 12) + 1;
    if (m) minute = (minute + m + 60) % 60;
    engine.audio.play('tick');
    render();
  };
  modal.querySelectorAll('[data-h]').forEach((b) => b.addEventListener('click', () => set(Number(b.dataset.h), 0)));
  modal.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => set(0, Number(b.dataset.m))));
  modal.querySelector('[data-act="close"]').addEventListener('click', () => {
    engine.audio.play('click');
    modal.remove();
    engine.closeModal();
  });
  modal.querySelector('[data-act="try"]').addEventListener('click', () => {
    if (hour === 11 && minute === 40) {
      engine.audio.play('chime');
      modal.remove();
      engine.closeModal();
      engine.clockSolved();
    } else {
      engine.audio.play('deny');
      msg.textContent = 'Nothing happens. The clock keeps ticking.';
    }
  });
  render();
  document.getElementById('modal-root').appendChild(modal);
  engine.openModal(modal);
}

// Opens the safe modal. Calls engine.safeSolved() on 1947.
export function openSafeModal(engine) {
  const digits = [0, 0, 0, 0];
  const modal = el(`<div class="modal" role="dialog" aria-label="Wall safe">
    <div class="modal-box">
      <h2>The Wall Safe</h2>
      <p class="modal-sub">Four brass dials. A small plate reads: &ldquo;The year it all began.&rdquo;</p>
      <div class="safe-dials"></div>
      <div class="modal-actions">
        <button type="button" class="primary" data-act="open">Open</button>
        <button type="button" data-act="close">Step away</button>
      </div>
      <p class="modal-msg" aria-live="polite"></p>
    </div>
  </div>`);
  const dials = modal.querySelector('.safe-dials');
  const msg = modal.querySelector('.modal-msg');
  const render = () => {
    dials.innerHTML = digits.map((d, i) =>
      `<button type="button" class="dial" data-i="${i}" aria-label="Dial ${i + 1}, ${d}">${d}</button>`).join('');
    dials.querySelectorAll('.dial').forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.i);
      digits[i] = (digits[i] + 1) % 10;
      engine.audio.play('ratchet');
      render();
    }));
  };
  modal.querySelector('[data-act="close"]').addEventListener('click', () => {
    engine.audio.play('click');
    modal.remove();
    engine.closeModal();
  });
  modal.querySelector('[data-act="open"]').addEventListener('click', () => {
    if (digits.join('') === '1947') {
      engine.audio.play('safe');
      modal.remove();
      engine.closeModal();
      engine.safeSolved();
    } else {
      engine.audio.play('thud');
      msg.textContent = 'The safe stays shut.';
    }
  });
  render();
  document.getElementById('modal-root').appendChild(modal);
  engine.openModal(modal);
}
