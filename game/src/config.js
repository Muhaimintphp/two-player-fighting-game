// Ember Clash — shared tuning numbers. One place for every value the
// fighters, the arena and the round rules agree on, so a balance change
// never has to be hunted through the rest of the source.

export const CFG = {
  width: 1280,
  height: 720,
  floorY: 612,

  gravity: 2600,
  walkSpeed: 340,
  jumpSpeed: 980,

  // A fighter's body, in arena pixels.
  fighterWidth: 74,
  fighterHeight: 132,
  fighterHalf: 37,

  roundTime: 60,
  roundsToWin: 2,

  // Attack shapes: how far the blow reaches past the attacker's front,
  // how much health it takes, how long the swing lasts and how long
  // before the same fighter may swing again.
  punch: {
    reach: 92,
    damage: 6,
    duration: 0.22,
    hitAt: 0.08,
    cooldown: 0.30,
    knockback: 260,
    hitstun: 0.28,
  },
  kick: {
    reach: 128,
    damage: 10,
    duration: 0.34,
    hitAt: 0.14,
    cooldown: 0.52,
    knockback: 520,
    hitstun: 0.42,
  },

  // A held block soaks almost all of a blow.
  blockDamage: 1,
  blockKnockback: 90,

  // The fighters' own colours, names and weapons.
  p1: {
    name: 'KIRA',
    title: 'Blade of the Ember Forge',
    body: '#e8492f',
    dark: '#8f1d10',
    light: '#ffb199',
    trim: '#ffd166',
    weapon: 'blade',
  },
  p2: {
    name: 'BRAM',
    title: 'Hammer of the Frost Anvil',
    body: '#3f7fd0',
    dark: '#173f75',
    light: '#a8ccf5',
    trim: '#9be7ff',
    weapon: 'hammer',
  },
};

// Keyboard maps. Player 1 owns the left hand of the keyboard, player 2
// the right hand, so two people can share one keyboard without elbows.
export const KEYS_P1 = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  punch: 'KeyF',
  kick: 'KeyG',
};

export const KEYS_P2 = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  punch: 'KeyK',
  kick: 'KeyL',
};
