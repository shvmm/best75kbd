# bestkbd
The best 75% virtual keyboard, period!

This is a keyboard layout that combines both the NUMPAD and the benefits of a compact layout
in one keyboard. The numpad lives on the Fn layer of the right-hand letter keys, the arrows on WASD,
so you get a full number pad without the extra width.
I can't wait for this keyboard to become a physical reality.

**Try it:** https://shvmm.github.io/bestkbd/ (works best on a phone held sideways, or full screen)

![bestkbd, ANSI layout](docs/screenshot-ansi.png)

## The layout

84 keys, 16 × 6 units, in ANSI or ISO (switch at the top right of the demo).

| Hold **Fn** and press | You get |
|---|---|
| `7 8 9` · `U I O` · `J K L` | numpad 7 8 9 · 4 5 6 · 1 2 3 |
| `M` · `,` · `.` | 00 · 0 · . |
| `0` · `P` · `;` · `/` | + · − · × · ÷ |
| `W A S D` | ↑ ← ↓ → |
| `F1`–`F3` | mute, volume down, volume up |
| `F5`–`F8` | previous, next, play/pause, stop |
| `F9` | mute |
| `F10` `F11` | brightness down, up |
| `PrtSc` · `Pause` · `Delete` | Num Lock · Scroll Lock · Insert |
| `` ` `` | **FnLock**: keeps the Fn layer on until you press Fn + `` ` `` again |
| `F12` | **Numpad lock**: turns on just the numpad keys, no Fn needed (WASD stays WASD), until you press Fn + `F12` again |

**AltGr + 4** types **₹** (Shift + 4 is still `$`).

![The Fn layer, locked on, ISO layout](docs/screenshot-iso-fnlock.png)

## Using the demo

* Tap keys to type into the box. Backspace, Delete, Enter, Tab and Space edit the text at the cursor.
* Modifiers (Shift, Ctrl, Alt, AltGr, Win, Fn) work two ways: hold one while tapping another key, or tap it
  once and it applies to the next key. Tap it again to cancel.
* Keys that don't type anything (Esc, arrows, Home/End, media keys, Ctrl shortcuts) light up, and the
  status line shows what the key would send, including its [QMK](https://qmk.fm) keycode.
* On a computer, pressing keys on your real keyboard lights up the matching on-screen keys.
* **Full screen** hides the browser bars on phones and turns the screen sideways where the phone allows it.
* `?layout=iso` in the address opens the ISO layout; `?fnlock` opens with FnLock on, `?numpad` with the numpad lock on.

No build step and no dependencies: open `index.html` in a browser, or serve the folder with any static
server (for example `python -m http.server`).

## Building a real one

[`firmware/qmk/bestkbd`](firmware/qmk/bestkbd) is a sample [QMK](https://qmk.fm) keyboard with ANSI and ISO
keymaps that do the same thing as the demo. The pins and matrix are placeholders until a PCB exists;
see its readme.

The layout was designed in [keyboard-layout-editor](http://www.keyboard-layout-editor.com). The design
files are in [`layouts/kle`](layouts/kle): paste one into the editor's **Raw data** tab to view or edit it.
`reference-iso-105-uk.json` is a standard full-size UK ISO board, kept for comparison.

## Project files

| Path | What it is |
|---|---|
| `index.html`, `css/style.css` | the page |
| `js/layout.js` | every key: legends, what it types, its Fn function, its QMK keycode, and the ANSI/ISO positions |
| `js/keyboard.js` | drawing the board and handling touch, mouse and keyboard input |
| `firmware/qmk/bestkbd` | sample QMK firmware |
| `layouts/kle` | keyboard-layout-editor design files |

If you change a key, change it in `js/layout.js` and in both QMK keymaps.

## Resources
Layout:
http://www.keyboard-layout-editor.com

The first version of this page was tweaked from:
https://code.tutsplus.com/tutorials/creating-a-keyboard-with-css-and-jquery--net-5774

Initial choice:
https://codepen.io/attilahajzer/pen/kydqJ

The current page is a from-scratch rewrite in plain HTML, CSS and JavaScript, with no code from those sources.

## License
[MIT](LICENSE)
