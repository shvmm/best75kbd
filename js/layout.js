// bestkbd layout data: what every key does, and where it sits on the ANSI and ISO boards.
// The QMK keymaps in firmware/qmk/bestkbd mirror this file; keep them in sync.
//
// Key fields
//   label   legend for keys that do not type a character ("Esc", "Tab")
//   char    character typed;  shift / altgr: character typed with that modifier
//   letter  true for a–z (Caps Lock applies)
//   mod     modifier name (shift, ctrl, alt, altgr, gui, fn)
//   action  editing action (backspace, delete, enter, tab, space, caps)
//   qmk     QMK keycode on the base layer
//   code    KeyboardEvent.code values that light this key from a physical keyboard
//   fn      what the key does on the Fn layer: { label, desc, char, qmk, action, code }
//           Keys without `fn` fall through to the base layer (QMK: _______).
//           Keys marked `numpad` also switch to their Fn function while the numpad lock
//           (Fn + F12, QMK layer _NUM) is on.

(() => {
  'use strict';

  const k = (qmk, extra = {}) => ({ qmk, ...extra });

  const media = (label, qmk, code) => ({ label, qmk, code: code ? [code] : [] });
  const pad = (char, qmk, code, label = char) => ({ label, char, qmk, code: [code], numpad: true });
  const arrow = (label, qmk, code) => ({ label, qmk, code: [code], arrow: true });

  const KEYS = {
    esc:   k('KC_ESC',  { label: 'Esc', code: ['Escape'] }),
    f1:    k('KC_F1',   { label: 'F1',  fn: media('Mute', 'KC_MUTE', 'AudioVolumeMute') }),
    f2:    k('KC_F2',   { label: 'F2',  fn: { ...media('−🔉', 'KC_VOLD', 'AudioVolumeDown'), desc: 'Volume down' } }),
    f3:    k('KC_F3',   { label: 'F3',  fn: { ...media('+🔊', 'KC_VOLU', 'AudioVolumeUp'), desc: 'Volume up' } }),
    f4:    k('KC_F4',   { label: 'F4' }),
    f5:    k('KC_F5',   { label: 'F5',  fn: media('Prev', 'KC_MPRV', 'MediaTrackPrevious') }),
    f6:    k('KC_F6',   { label: 'F6',  fn: media('Next', 'KC_MNXT', 'MediaTrackNext') }),
    f7:    k('KC_F7',   { label: 'F7',  fn: media('Play', 'KC_MPLY', 'MediaPlayPause') }),
    f8:    k('KC_F8',   { label: 'F8',  fn: media('Stop', 'KC_MSTP', 'MediaStop') }),
    f9:    k('KC_F9',   { label: 'F9',  fn: { ...media('M', 'KC_MUTE'), desc: 'Mute' } }),
    f10:   k('KC_F10',  { label: 'F10', fn: { ...media('−🔅', 'KC_BRID'), desc: 'Brightness down' } }),
    f11:   k('KC_F11',  { label: 'F11', fn: { ...media('+🔆', 'KC_BRIU'), desc: 'Brightness up' } }),
    // Fn + F12 turns the numpad keys on or off by themselves (no Fn needed, WASD stays WASD).
    f12:   k('KC_F12',  { label: 'F12', fn: { label: 'Toggle', desc: 'Numpad lock', qmk: 'TG(_NUM)', action: 'numpad' } }),
    prtsc: k('KC_PSCR', { label: 'PrtSc', code: ['PrintScreen'], fn: media('NumLk', 'KC_NUM', 'NumLock') }),
    pause: k('KC_PAUS', { label: 'Pause', code: ['Pause'], fn: media('ScrLk', 'KC_SCRL', 'ScrollLock') }),
    del:   k('KC_DEL',  { label: 'Delete', action: 'delete', code: ['Delete'], fn: media('Insert', 'KC_INS', 'Insert') }),

    grv:  k('KC_GRV',  { char: '`', shift: '~', code: ['Backquote'], fn: { label: 'FnLk', qmk: 'TG(_FNLK)', action: 'fnlock' } }),
    n1:   k('KC_1',    { char: '1', shift: '!' }),
    n2:   k('KC_2',    { char: '2', shift: '@' }),
    n3:   k('KC_3',    { char: '3', shift: '#' }),
    n4:   k('KC_4',    { char: '4', shift: '$', altgr: '₹' }),
    n5:   k('KC_5',    { char: '5', shift: '%' }),
    n6:   k('KC_6',    { char: '6', shift: '^' }),
    n7:   k('KC_7',    { char: '7', shift: '&', fn: pad('7', 'KC_P7', 'Numpad7') }),
    n8:   k('KC_8',    { char: '8', shift: '*', fn: pad('8', 'KC_P8', 'Numpad8') }),
    n9:   k('KC_9',    { char: '9', shift: '(', fn: pad('9', 'KC_P9', 'Numpad9') }),
    n0:   k('KC_0',    { char: '0', shift: ')', fn: pad('+', 'KC_PPLS', 'NumpadAdd') }),
    mins: k('KC_MINS', { char: '-', shift: '_', code: ['Minus'] }),
    eql:  k('KC_EQL',  { char: '=', shift: '+', code: ['Equal'] }),
    bspc: k('KC_BSPC', { label: 'Backspace', action: 'backspace', code: ['Backspace'] }),
    home: k('KC_HOME', { label: 'Home', code: ['Home'] }),

    tab:  k('KC_TAB',  { label: 'Tab', action: 'tab', code: ['Tab'] }),
    w:    k('KC_W',    { fn: arrow('↑', 'KC_UP', 'ArrowUp') }),
    u:    k('KC_U',    { fn: pad('4', 'KC_P4', 'Numpad4') }),
    i:    k('KC_I',    { fn: pad('5', 'KC_P5', 'Numpad5') }),
    o:    k('KC_O',    { fn: pad('6', 'KC_P6', 'Numpad6') }),
    p:    k('KC_P',    { fn: pad('-', 'KC_PMNS', 'NumpadSubtract') }),
    lbrc: k('KC_LBRC', { char: '[', shift: '{', code: ['BracketLeft'] }),
    rbrc: k('KC_RBRC', { char: ']', shift: '}', code: ['BracketRight'] }),
    bsls: k('KC_BSLS', { char: '\\', shift: '|', code: ['Backslash'] }),
    pgup: k('KC_PGUP', { label: 'PgUp', code: ['PageUp'] }),

    caps: k('KC_CAPS', { label: 'Caps Lock', action: 'caps', code: ['CapsLock'] }),
    a:    k('KC_A',    { fn: arrow('←', 'KC_LEFT', 'ArrowLeft') }),
    s:    k('KC_S',    { fn: arrow('↓', 'KC_DOWN', 'ArrowDown') }),
    d:    k('KC_D',    { fn: arrow('→', 'KC_RGHT', 'ArrowRight') }),
    j:    k('KC_J',    { fn: pad('1', 'KC_P1', 'Numpad1') }),
    k:    k('KC_K',    { fn: pad('2', 'KC_P2', 'Numpad2') }),
    l:    k('KC_L',    { fn: pad('3', 'KC_P3', 'Numpad3') }),
    scln: k('KC_SCLN', { char: ';', shift: ':', code: ['Semicolon'], fn: pad('*', 'KC_PAST', 'NumpadMultiply', '×') }),
    quot: k('KC_QUOT', { char: "'", shift: '"', code: ['Quote'] }),
    ent:  k('KC_ENT',  { label: 'Enter', action: 'enter', code: ['Enter', 'NumpadEnter'] }),
    pgdn: k('KC_PGDN', { label: 'PgDn', code: ['PageDown'] }),

    lsft: k('KC_LSFT', { label: 'Shift', mod: 'shift', code: ['ShiftLeft'] }),
    m:    k('KC_M',    { fn: { ...pad('00', 'NUM_00'), code: [] } }),
    comm: k('KC_COMM', { char: ',', shift: '<', code: ['Comma'], fn: pad('0', 'KC_P0', 'Numpad0') }),
    dot:  k('KC_DOT',  { char: '.', shift: '>', code: ['Period'], fn: pad('.', 'KC_PDOT', 'NumpadDecimal') }),
    slsh: k('KC_SLSH', { char: '/', shift: '?', code: ['Slash'], fn: pad('/', 'KC_PSLS', 'NumpadDivide', '÷') }),
    rsft: k('KC_RSFT', { label: 'Shift', mod: 'shift', code: ['ShiftRight'] }),
    up:   k('KC_UP',   { label: '↑', code: ['ArrowUp'] }),
    end:  k('KC_END',  { label: 'End', code: ['End'] }),

    lctl: k('KC_LCTL', { label: 'Ctrl', mod: 'ctrl', code: ['ControlLeft'] }),
    lgui: k('KC_LGUI', { label: 'Win', mod: 'gui', code: ['MetaLeft', 'OSLeft'] }),
    lalt: k('KC_LALT', { label: 'Alt', mod: 'alt', code: ['AltLeft'] }),
    spc:  k('KC_SPC',  { label: '', action: 'space', code: ['Space'] }),
    ralt: k('KC_RALT', { label: 'AltGr', mod: 'altgr', code: ['AltRight'] }),
    fn:   k('MO(_FN)', { label: 'Fn', mod: 'fn' }),
    rctl: k('KC_RCTL', { label: 'Ctrl', mod: 'ctrl', code: ['ControlRight'] }),
    left: k('KC_LEFT', { label: '←', code: ['ArrowLeft'] }),
    down: k('KC_DOWN', { label: '↓', code: ['ArrowDown'] }),
    rght: k('KC_RGHT', { label: '→', code: ['ArrowRight'] }),
  };

  // Fill in the regular letter and digit keys.
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
    KEYS[ch] = { qmk: `KC_${ch.toUpperCase()}`, ...KEYS[ch], char: ch, letter: true, code: [`Key${ch.toUpperCase()}`] };
  }
  for (const d of '1234567890') KEYS[`n${d}`].code = [`Digit${d}`];
  for (let n = 1; n <= 12; n++) KEYS[`f${n}`].code = [`F${n}`];

  // Geometry, in key units (1u = one standard key). Each row is a list of
  // key ids, [id, width], or { gap: width } for empty space.
  const row0 = ['esc', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'prtsc', 'pause', 'del'];
  const row1 = [['grv', 1.5], 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n0', 'mins', 'eql', ['bspc', 1.5], 'home'];
  const qwerty = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'lbrc', 'rbrc'];
  const home = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'scln', 'quot'];
  const row4 = [['lsft', 1.5], 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'comm', 'dot', 'slsh', ['rsft', 2.5], 'up', 'end'];
  const row5 = [['lctl', 1.25], ['lgui', 1.25], ['lalt', 1.25], ['spc', 5.5], ['ralt', 1.25], ['fn', 1.25], ['rctl', 1.25], 'left', 'down', 'rght'];

  const ROWS = {
    ansi: [
      row0,
      row1,
      [['tab', 1.5], ...qwerty, ['bsls', 1.5], 'pgup'],
      [['caps', 1.5], ...home, ['ent', 2.5], 'pgdn'],
      row4,
      row5,
    ],
    iso: [
      row0,
      row1,
      // ISO Enter: 1.5u wide on top, 1.25u wide underneath, two rows tall.
      [['tab', 1.5], ...qwerty, ['ent', 1.5, 2, 'iso-enter'], 'pgup'],
      [['caps', 1.5], ...home, ['bsls', 1.25], { gap: 1.25 }, 'pgdn'],
      row4,
      row5,
    ],
  };

  function place(rows) {
    const keys = [];
    rows.forEach((row, y) => {
      let x = 0;
      for (const item of row) {
        if (item.gap) { x += item.gap; continue; }
        const [id, w = 1, h = 1, shape] = Array.isArray(item) ? item : [item];
        keys.push({ id, x, y, w, h, shape });
        x += w;
      }
    });
    return keys;
  }

  const LAYOUTS = {
    ansi: { name: 'ANSI', width: 16, height: 6, keys: place(ROWS.ansi) },
    iso: { name: 'ISO', width: 16, height: 6, keys: place(ROWS.iso) },
  };

  window.BestKbdLayout = { KEYS, LAYOUTS };
})();
