# bestkbd (sample QMK firmware)

A starting point for a physical bestkbd: 84 keys, 75% layout, numpad and arrows on the Fn layer.
It matches the web demo key for key (`js/layout.js`).

**This is a sample, not a finished keyboard.** No PCB exists yet, so the controller, the switch matrix
and the pins are placeholders. It has not been compiled. Check it with `qmk lint -kb bestkbd` and
`qmk compile` before you build anything from it.

| | |
|---|---|
| Controller | RP2040 (Raspberry Pi Pico or similar) – placeholder |
| Matrix | 6 rows × 16 columns, diodes COL2ROW |
| Pins | columns GP0–GP15, rows GP16–GP21 – placeholders |
| USB IDs | `0xFEED` / `0xB575` – placeholders, get your own before you share a build |
| Layouts | `LAYOUT_ansi`, `LAYOUT_iso` (same matrix: ISO Enter uses the ANSI `\` position, ISO `\` uses the ANSI Enter position) |

## Keymaps

* `default` – ANSI
* `iso` – ISO (Enter and `\` swapped into ISO positions)

Layers:

| Layer | How you get it | What it does |
|---|---|---|
| `_BASE` | always | normal typing |
| `_NUM` | **Fn + F12** toggles it | just the numpad keys (the same ones as on `_FN`); everything else, WASD included, types normally |
| `_FN` | hold **Fn** | numpad: `7 8 9` / `U I O` = 4 5 6 / `J K L` = 1 2 3 / `M` = 00 / `,` = 0 / `.` = . ; `0` = +, `P` = −, `;` = ×, `/` = ÷ <br> arrows: `W A S D` <br> F1 and F9 mute, F2/F3 volume, F5–F8 media, F10/F11 brightness, F12 numpad lock, PrtSc → NumLk, Pause → ScrLk, Delete → Insert |
| `_FNLK` | **Fn + \`** toggles it | the same as `_FN`, but stays on (FnLock). Press Fn + \` again to turn it off |

FnLock uses its own layer because a `TG()` on the layer that `MO(_FN)` holds would be switched off again
as soon as Fn is released.

The numpad keycodes (`KC_P1` …) type digits only while the computer's Num Lock is on. If they move the
cursor instead, press Fn + PrtSc (Num Lock).

## ₹ on AltGr + 4

The keyboard sends `Right Alt + 4`; the operating system turns that into ₹. Use a keyboard layout that maps it:

* Windows: **English (India)** keyboard
* Linux: `setxkbmap in -variant eng`
* Any OS without such a layout (macOS, for example): use QMK's Unicode feature (`UC(0x20B9)`) on an AltGr layer instead.

## Building

Copy this folder into `qmk_firmware/keyboards/bestkbd`, then:

```sh
qmk lint -kb bestkbd
qmk compile -kb bestkbd -km default   # or -km iso
```

To flash an RP2040: hold BOOTSEL (or the Esc key, via Bootmagic) while plugging in, then copy the `.uf2` file to the drive that appears.
