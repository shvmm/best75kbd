// bestkbd on-screen keyboard: draws the board from layout.js and handles touch, mouse and
// physical-keyboard input. No dependencies.
//
// Modifiers (Shift, Ctrl, Alt, AltGr, Win, Fn) work two ways on touch screens:
//   hold it while tapping other keys, or tap it once and it applies to the next key.
//   Tapping a latched modifier again releases it.
// Fn + ` toggles FnLock, which keeps the Fn layer (numpad, WASD arrows, media keys) on.
// Fn + F12 toggles the numpad lock, which turns on just the numpad keys.

(() => {
  'use strict';

  const { KEYS, LAYOUTS } = window.BestKbdLayout;

  const MODS = ['ctrl', 'gui', 'alt', 'altgr', 'shift', 'fn'];
  const MOD_NAME = { ctrl: 'Ctrl', gui: 'Win', alt: 'Alt', altgr: 'AltGr', shift: 'Shift', fn: 'Fn' };
  const MOD_QMK = { ctrl: 'LCTL', gui: 'LGUI', alt: 'LALT', altgr: 'RALT', shift: 'LSFT' };
  const TYPED = { enter: '\n', tab: '\t', space: ' ' };
  const REPEAT_DELAY = 450;
  const REPEAT_EVERY = 55;
  const MIN_FLASH = 90;

  const board = document.getElementById('keyboard');
  const output = document.getElementById('output');
  const statusKeys = document.getElementById('status-keys');
  const statusQmk = document.getElementById('status-qmk');
  const badges = { caps: document.getElementById('badge-caps'), fnlock: document.getElementById('badge-fnlock'),
    numpad: document.getElementById('badge-numpad') };

  const store = {
    get(name, fallback) {
      try { return localStorage.getItem(`bestkbd.${name}`) ?? fallback; } catch { return fallback; }
    },
    set(name, value) {
      try { localStorage.setItem(`bestkbd.${name}`, value); } catch { /* storage unavailable */ }
    },
  };

  const params = new URLSearchParams(location.search);
  const pick = (value) => (value in LAYOUTS ? value : null);

  const state = {
    layout: pick(params.get('layout')) || pick(store.get('layout')) || 'ansi',
    caps: false,
    fnLock: params.has('fnlock'),
    numpad: params.has('numpad'), // numpad lock (Fn + F12)
    haptics: store.get('haptics', '1') === '1',
    mods: Object.fromEntries(MODS.map((m) => [m, { down: 0, latched: false, used: false, cancel: false }])),
  };

  const isOn = (m) => state.mods[m].down > 0 || state.mods[m].latched;
  const fnLayer = () => isOn('fn') || state.fnLock;

  // ---------------------------------------------------------------- drawing

  function legend(cls, text) {
    const span = document.createElement('span');
    span.className = `lg ${cls}`;
    if (/\p{Emoji_Presentation}/u.test(text)) span.classList.add('lg-emoji');
    span.textContent = text;
    return span;
  }

  function capName(key) {
    if (key.letter) return key.char.toUpperCase();
    if (key.action === 'space') return 'Space';
    return key.label ?? key.char;
  }

  function buildKey({ id, x, y, w, h, shape }) {
    const key = KEYS[id];
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.className = 'key';
    el.dataset.id = id;
    el.style.cssText = `--x:${x};--y:${y};--w:${w};--h:${h}`;
    if (shape) el.classList.add(shape);
    el.classList.add(key.mod ? 'k-mod' : key.char ? 'k-char' : 'k-named');
    if (key.fn) el.classList.add('has-fn');
    if (key.fn?.numpad) el.classList.add('k-numpad');
    if (key.fn?.arrow) el.classList.add('k-arrows');
    if (['caps', 'fn', 'grv', 'f12'].includes(id)) el.classList.add('has-led');

    const cap = document.createElement('span');
    cap.className = 'cap';
    if (key.letter) cap.append(legend('lg-main', key.char.toUpperCase()));
    else if (key.char) cap.append(legend('lg-shift', key.shift), legend('lg-base', key.char));
    else cap.append(legend('lg-name', key.label));
    if (key.altgr) cap.append(legend('lg-altgr', key.altgr));
    if (key.fn && key.fn.label !== capName(key)) cap.append(legend('lg-fn', key.fn.label));
    else if (key.fn) el.classList.add('fn-same'); // numpad 7 8 9: same legend on both layers
    el.append(cap);

    const extra = [key.shift && `Shift ${key.shift}`, key.altgr && `AltGr ${key.altgr}`, key.fn && `Fn ${key.fn.desc ?? key.fn.label}`];
    el.setAttribute('aria-label', [capName(key) || 'Space', ...extra.filter(Boolean)].join(', '));
    return el;
  }

  function render() {
    const layout = LAYOUTS[state.layout];
    board.style.setProperty('--cols', layout.width);
    board.style.setProperty('--rows', layout.height);
    board.replaceChildren(...layout.keys.map(buildKey));
    for (const btn of document.querySelectorAll('[data-layout]')) {
      btn.setAttribute('aria-checked', String(btn.dataset.layout === state.layout));
    }
    sync();
  }

  // Reflect modifier / lock state on the board.
  function sync() {
    board.classList.toggle('layer-fn', fnLayer());
    board.classList.toggle('shift-on', isOn('shift'));
    board.classList.toggle('altgr-on', isOn('altgr'));
    board.classList.toggle('layer-num', state.numpad && !fnLayer());
    for (const el of board.children) {
      const id = el.dataset.id;
      const mod = KEYS[id].mod;
      el.classList.toggle('latched', Boolean(mod && state.mods[mod].latched));
      el.classList.toggle('held', Boolean(mod && state.mods[mod].down > 0));
      el.classList.toggle('locked', (id === 'caps' && state.caps) || ((id === 'fn' || id === 'grv') && state.fnLock)
        || (id === 'f12' && state.numpad));
    }
    badges.caps.hidden = !state.caps;
    badges.fnlock.hidden = !state.fnLock;
    badges.numpad.hidden = !state.numpad;
  }

  const flashes = new WeakMap();
  function flashDown(el) {
    flashes.set(el, (flashes.get(el) || 0) + 1);
    el.classList.add('down');
  }
  function flashUp(el, since = 0) {
    const wait = Math.max(0, MIN_FLASH - (performance.now() - since));
    setTimeout(() => {
      const n = (flashes.get(el) || 1) - 1;
      flashes.set(el, n);
      if (n === 0) el.classList.remove('down');
    }, wait);
  }

  function showStatus(text, qmk = '') {
    statusKeys.textContent = text;
    statusQmk.textContent = qmk;
  }

  // ---------------------------------------------------------------- what a key press means

  // Work out what pressing `id` does with the current modifiers and layer.
  function resolve(id) {
    const key = KEYS[id];
    const fromNumpad = !fnLayer() && state.numpad && Boolean(key.fn?.numpad);
    let fn = (fnLayer() || fromNumpad) && key.fn ? key.fn : null;
    // Only Fn + ` toggles FnLock; with FnLock on and Fn up, ` types a backtick (same as the firmware).
    if (fn?.action === 'fnlock' && !isOn('fn')) fn = null;

    const spec = fn || key;
    const shift = isOn('shift');
    const useAltGr = isOn('altgr') && !fn && Boolean(key.altgr);
    const chord = MODS.filter((m) => m !== 'fn' && m !== 'shift' && isOn(m) && !(m === 'altgr' && useAltGr));

    let text = null;
    if (useAltGr) text = key.altgr;
    else if (fn) text = fn.char ?? null; // the numpad ignores Shift
    else if (key.letter) text = shift !== state.caps ? key.char.toUpperCase() : key.char;
    else if (key.char) text = shift ? key.shift : key.char;
    else if (TYPED[key.action]) text = TYPED[key.action];

    let action = fn ? fn.action : key.action;
    if (chord.length) { text = null; action = null; } // Ctrl/Alt/Win shortcuts only light up

    const prefix = [
      ...MODS.filter((m) => m !== 'fn' && isOn(m)).map((m) => MOD_NAME[m]),
      ...(isOn('fn') ? ['Fn'] : state.fnLock && fn ? ['FnLock'] : fromNumpad ? ['NumPad'] : []),
    ];
    const shown = text && !TYPED[key.action] ? `  →  ${text}` : fn && !fn.char ? `  →  ${fn.desc ?? fn.label}` : '';
    const label = [...prefix, capName(key) || 'Space'].join(' + ') + shown;

    let qmk = useAltGr ? `RALT(${key.qmk})` : spec.qmk;
    const wrap = fn ? chord : [...chord, ...(shift && !useAltGr ? ['shift'] : [])];
    for (const m of wrap.reverse()) qmk = `${MOD_QMK[m]}(${qmk})`;
    if (fn) qmk += fromNumpad ? '  · layer _NUM' : state.fnLock && !isOn('fn') ? '  · layer _FNLK' : '  · layer _FN';

    return { text, action, label, qmk };
  }

  function perform({ text, action }) {
    if (text) return insert(text);
    if (action === 'backspace') return erase(-1);
    if (action === 'delete') return erase(1);
    if (action === 'caps') state.caps = !state.caps;
    if (action === 'fnlock') state.fnLock = !state.fnLock;
    if (action === 'numpad') state.numpad = !state.numpad;
  }

  const LOCKS = { caps: () => state.caps, fnlock: () => state.fnLock, numpad: () => state.numpad };

  const repeats = (r) => Boolean(r.text) || r.action === 'backspace' || r.action === 'delete';

  // ---------------------------------------------------------------- editing the text box

  function focusOutput() {
    if (document.activeElement !== output) output.focus({ preventScroll: true });
  }

  function insert(text) {
    focusOutput();
    const atEnd = output.selectionEnd === output.value.length;
    output.setRangeText(text, output.selectionStart, output.selectionEnd, 'end');
    if (atEnd) output.scrollTop = output.scrollHeight;
  }

  const PAIR = /[\uD800-\uDBFF][\uDC00-\uDFFF]/;
  function erase(direction) {
    focusOutput();
    let { selectionStart: a, selectionEnd: b, value } = output;
    if (a === b) {
      if (direction < 0 && a > 0) a -= PAIR.test(value.slice(a - 2, a)) ? 2 : 1;
      else if (direction > 0 && b < value.length) b += PAIR.test(value.slice(b, b + 2)) ? 2 : 1;
      else return;
    }
    output.setRangeText('', a, b, 'end');
  }

  // ---------------------------------------------------------------- modifiers

  function modDown(m) {
    const s = state.mods[m];
    if (s.latched) { s.latched = false; s.cancel = true; showStatus(`${MOD_NAME[m]} released`); }
    else { s.down += 1; s.used = false; showStatus(`${MOD_NAME[m]} held`); }
    sync();
  }

  function modUp(m) {
    const s = state.mods[m];
    if (s.cancel) s.cancel = false;
    else {
      s.down = Math.max(0, s.down - 1);
      if (s.down === 0 && !s.used) {
        s.latched = true;
        showStatus(`${MOD_NAME[m]} → applies to the next key`);
      }
    }
    sync();
  }

  // A normal key was pressed: held modifiers count as used, one-shot ones are spent.
  function consumeMods() {
    for (const s of Object.values(state.mods)) {
      if (s.down > 0) s.used = true;
      s.latched = false;
    }
  }

  // ---------------------------------------------------------------- pointer input

  const pointers = new Map();

  function keyDown(id, entry) {
    const key = KEYS[id];
    if (key.mod) return modDown(key.mod);
    const result = resolve(id);
    consumeMods();
    perform(result);
    const lock = LOCKS[result.action];
    showStatus(lock ? `${result.label}: ${lock() ? 'on' : 'off'}` : result.label, result.qmk);
    sync();
    if (repeats(result)) {
      entry.delay = setTimeout(() => {
        entry.timer = setInterval(() => perform(result), REPEAT_EVERY);
      }, REPEAT_DELAY);
    }
  }

  function keyUp(entry) {
    clearTimeout(entry.delay);
    clearInterval(entry.timer);
    flashUp(entry.el, entry.t0);
    const { mod } = KEYS[entry.id];
    if (mod) modUp(mod);
  }

  board.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.key');
    if (!el || e.button > 0) return;
    e.preventDefault(); // keep focus (and the caret) in the text box
    try { el.setPointerCapture(e.pointerId); } catch { /* not supported */ }
    if (state.haptics) navigator.vibrate?.(8);
    const entry = { id: el.dataset.id, el, t0: performance.now() };
    pointers.set(e.pointerId, entry);
    flashDown(el);
    keyDown(entry.id, entry);
  });

  function pointerEnd(e) {
    const entry = pointers.get(e.pointerId);
    if (!entry) return;
    pointers.delete(e.pointerId);
    keyUp(entry);
  }
  board.addEventListener('pointerup', pointerEnd);
  board.addEventListener('pointercancel', pointerEnd);
  board.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------------------------------------------------------------- physical keyboard
  // Real key presses light the matching key; the text box handles the typing itself.

  const byCode = new Map();
  for (const [id, key] of Object.entries(KEYS)) for (const c of key.code || []) byCode.set(c, id);
  for (const [id, key] of Object.entries(KEYS)) for (const c of key.fn?.code || []) if (!byCode.has(c)) byCode.set(c, id);

  const physical = new Map();
  const keyEl = (id) => board.querySelector(`[data-id="${id}"]`);

  window.addEventListener('keydown', (e) => {
    const id = byCode.get(e.code);
    if (!id || e.repeat) return;
    const el = keyEl(id);
    if (!el) return;
    if (document.activeElement !== output && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      output.focus({ preventScroll: true });
    }
    physical.set(e.code, { el, t0: performance.now() });
    flashDown(el);
    const fromFnLayer = KEYS[id].fn?.code?.includes(e.code);
    const name = fromFnLayer ? `Fn + ${capName(KEYS[id])}  →  ${KEYS[id].fn.desc ?? KEYS[id].fn.label}` : capName(KEYS[id]) || 'Space';
    showStatus(`${name}  (physical ${e.code})`, fromFnLayer ? KEYS[id].fn.qmk : KEYS[id].qmk);
  });

  window.addEventListener('keyup', (e) => {
    const hit = physical.get(e.code);
    if (!hit) return;
    physical.delete(e.code);
    flashUp(hit.el, hit.t0);
  });

  window.addEventListener('blur', () => {
    for (const hit of physical.values()) flashUp(hit.el, hit.t0);
    physical.clear();
  });

  // ---------------------------------------------------------------- toolbar

  for (const btn of document.querySelectorAll('[data-layout]')) {
    btn.addEventListener('click', () => {
      state.layout = btn.dataset.layout;
      store.set('layout', state.layout);
      const url = new URL(location.href);
      url.searchParams.set('layout', state.layout);
      history.replaceState(null, '', url);
      render();
      showStatus(`${LAYOUTS[state.layout].name} layout`);
    });
  }

  const hapticsBtn = document.getElementById('haptics');
  hapticsBtn.hidden = !('vibrate' in navigator);
  hapticsBtn.setAttribute('aria-pressed', String(state.haptics));
  hapticsBtn.addEventListener('click', () => {
    state.haptics = !state.haptics;
    store.set('haptics', state.haptics ? '1' : '0');
    hapticsBtn.setAttribute('aria-pressed', String(state.haptics));
  });

  const fullscreenBtn = document.getElementById('fullscreen');
  fullscreenBtn.hidden = !document.documentElement.requestFullscreen;
  fullscreenBtn.addEventListener('click', async () => {
    if (document.fullscreenElement) return document.exitFullscreen();
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      await screen.orientation?.lock?.('landscape');
    } catch { /* orientation lock is only allowed on some phones */ }
  });

  document.getElementById('clear').addEventListener('click', () => {
    output.value = '';
    showStatus('Cleared');
  });

  render();
})();
