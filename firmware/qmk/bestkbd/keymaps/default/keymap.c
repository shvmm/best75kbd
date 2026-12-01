// Copyright 2026 shvmm
// SPDX-License-Identifier: MIT
//
// bestkbd default keymap (ANSI). Mirrors js/layout.js in the web demo.
//
//   Fn (hold)   numpad on 7 8 9 / U I O / J K L / M , . and ; P 0 /,
//               arrows on W A S D, media keys on F1-F12, NumLk / ScrLk / Insert
//   Fn + `      FnLock: keeps that layer on until you press Fn + ` again
//   Fn + F12    numpad lock: just the numpad keys, no Fn needed, until Fn + F12 again
//
// The numpad keys type digits only while the computer's Num Lock is on (Fn + PrtSc).

#include QMK_KEYBOARD_H

enum layers {
    _BASE,
    _NUM,  // numpad keys only, toggled by Fn + F12
    _FNLK, // Fn layer, locked on by Fn + `
    _FN,   // Fn layer, while Fn is held
};

enum custom_keycodes {
    NUM_00 = SAFE_RANGE, // types "00"
};

// Both Fn layers are the same apart from the ` key: on _FN it toggles FnLock,
// on _FNLK it falls through to a plain backtick.
// clang-format off
#define FN_LAYER(GRAVE) LAYOUT_ansi( \
    _______, KC_MUTE, KC_VOLD, KC_VOLU, _______, KC_MPRV, KC_MNXT, KC_MPLY, KC_MSTP, KC_MUTE, KC_BRID, KC_BRIU, TG(_NUM), KC_NUM, KC_SCRL, KC_INS,  \
    GRAVE,   _______, _______, _______, _______, _______, _______, KC_P7,   KC_P8,   KC_P9,   KC_PPLS, _______, _______, _______,          _______, \
    _______, _______, KC_UP,   _______, _______, _______, _______, KC_P4,   KC_P5,   KC_P6,   KC_PMNS, _______, _______, _______,          _______, \
    _______, KC_LEFT, KC_DOWN, KC_RGHT, _______, _______, _______, KC_P1,   KC_P2,   KC_P3,   KC_PAST, _______,          _______,          _______, \
    _______, _______, _______, _______, _______, _______, _______, NUM_00,  KC_P0,   KC_PDOT, KC_PSLS,          _______,          _______, _______, \
    _______, _______, _______,                   _______,                   _______, _______, _______,          _______, _______, _______  \
)

const uint16_t PROGMEM keymaps[][MATRIX_ROWS][MATRIX_COLS] = {
    [_BASE] = LAYOUT_ansi(
        KC_ESC,  KC_F1,   KC_F2,   KC_F3,   KC_F4,   KC_F5,   KC_F6,   KC_F7,   KC_F8,   KC_F9,   KC_F10,  KC_F11,  KC_F12,  KC_PSCR, KC_PAUS, KC_DEL,
        KC_GRV,  KC_1,    KC_2,    KC_3,    KC_4,    KC_5,    KC_6,    KC_7,    KC_8,    KC_9,    KC_0,    KC_MINS, KC_EQL,  KC_BSPC,          KC_HOME,
        KC_TAB,  KC_Q,    KC_W,    KC_E,    KC_R,    KC_T,    KC_Y,    KC_U,    KC_I,    KC_O,    KC_P,    KC_LBRC, KC_RBRC, KC_BSLS,          KC_PGUP,
        KC_CAPS, KC_A,    KC_S,    KC_D,    KC_F,    KC_G,    KC_H,    KC_J,    KC_K,    KC_L,    KC_SCLN, KC_QUOT,          KC_ENT,           KC_PGDN,
        KC_LSFT, KC_Z,    KC_X,    KC_C,    KC_V,    KC_B,    KC_N,    KC_M,    KC_COMM, KC_DOT,  KC_SLSH,          KC_RSFT,          KC_UP,   KC_END,
        KC_LCTL, KC_LGUI, KC_LALT,                   KC_SPC,                    KC_RALT, MO(_FN), KC_RCTL,          KC_LEFT, KC_DOWN, KC_RGHT
    ),
    [_NUM] = LAYOUT_ansi(
        _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______, _______,
        _______, _______, _______, _______, _______, _______, _______, KC_P7,   KC_P8,   KC_P9,   KC_PPLS, _______, _______, _______,          _______,
        _______, _______, _______, _______, _______, _______, _______, KC_P4,   KC_P5,   KC_P6,   KC_PMNS, _______, _______, _______,          _______,
        _______, _______, _______, _______, _______, _______, _______, KC_P1,   KC_P2,   KC_P3,   KC_PAST, _______,          _______,          _______,
        _______, _______, _______, _______, _______, _______, _______, NUM_00,  KC_P0,   KC_PDOT, KC_PSLS,          _______,          _______, _______,
        _______, _______, _______,                   _______,                   _______, _______, _______,          _______, _______, _______
    ),
    [_FNLK] = FN_LAYER(_______),
    [_FN]   = FN_LAYER(TG(_FNLK)),
};
// clang-format on

bool process_record_user(uint16_t keycode, keyrecord_t *record) {
    switch (keycode) {
        case NUM_00:
            if (record->event.pressed) {
                tap_code(KC_P0);
                tap_code(KC_P0);
            }
            return false;
    }
    return true;
}
