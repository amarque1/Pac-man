import { TILE_TYPE } from '../core/GameState.js';
import { SpriteAnimator } from '../core/SpriteAnimator.js';

export class CollectibleManager {
  constructor(collectibleConfig, spriteDef) {
    this.config = collectibleConfig;
    this.standardAnimator = new SpriteAnimator(spriteDef, 'standard');
    this.powerAnimator = new SpriteAnimator(spriteDef, 'power');

    this.items = new Map();
    this.totalStandard = 0;
    this.remainingStandard = 0;
    this.remainingPower = 0;
  }

  populateFromMaze(maze) {
    this.items.clear();
    this.totalStandard = 0;
    this.remainingStandard = 0;
    this.remainingPower = 0;

    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const tile = maze.tiles[r][c];
        if (tile === TILE_TYPE.COLLECTIBLE) {
          this.items.set(`${c},${r}`, { col: c, row: r, kind: 'standard', collected: false });
          this.totalStandard += 1;
          this.remainingStandard += 1;
        } else if (tile === TILE_TYPE.POWER_COLLECTIBLE) {
          this.items.set(`${c},${r}`, { col: c, row: r, kind: 'power', collected: false });
          this.remainingPower += 1;
        }
      }
    }
  }

  getAt(col, row) {
    const item = this.items.get(`${col},${row}`);
    return item && !item.collected ? item : null;
  }

  collectAt(col, row) {
    const item = this.getAt(col, row);
    if (!item) return null;

    item.collected = true;
    const def = this.config[item.kind];
    if (item.kind === 'standard') {
      this.remainingStandard = Math.max(0, this.remainingStandard - 1);
    } else if (item.kind === 'power') {
      this.remainingPower = Math.max(0, this.remainingPower - 1);
    }

    return {
      kind: item.kind,
      points: def.points,
      triggersPowerMode: Boolean(def.triggersPowerMode)
    };
  }

  isLevelCleared() {
    return this.remainingStandard === 0;
  }

  update(dt) {
    this.standardAnimator.update(dt);
    this.powerAnimator.update(dt);
  }
}
