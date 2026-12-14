export const GAME_STATE = Object.freeze({
  INTRO: 'INTRO',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER'
});

export const DIRECTION = Object.freeze({
  NONE: 'none',
  UP: 'up',
  DOWN: 'down',
  LEFT: 'left',
  RIGHT: 'right'
});

export const DIR_VECTOR = Object.freeze({
  none:  { dx: 0,  dy: 0 },
  up:    { dx: 0,  dy: -1 },
  down:  { dx: 0,  dy: 1 },
  left:  { dx: -1, dy: 0 },
  right: { dx: 1,  dy: 0 }
});

export const OPPOSITE_DIR = Object.freeze({
  none:  'none',
  up:    'down',
  down:  'up',
  left:  'right',
  right: 'left'
});

export const TILE_TYPE = Object.freeze({
  WALL: 'WALL',
  EMPTY: 'EMPTY',
  COLLECTIBLE: 'COLLECTIBLE',
  POWER_COLLECTIBLE: 'POWER_COLLECTIBLE',
  PLAYER_SPAWN: 'PLAYER_SPAWN',
  ENEMY_SPAWN: 'ENEMY_SPAWN',
  ENEMY_GATE: 'ENEMY_GATE',
  HYPOXIA: 'HYPOXIA'
});
