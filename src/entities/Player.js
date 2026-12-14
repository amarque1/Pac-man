import { DIRECTION } from '../core/GameState.js';
import { SpriteAnimator } from '../core/SpriteAnimator.js';

export class Player {
  constructor(playerConfig, spriteDef) {
    this.config = playerConfig;
    this.baseSpeed = playerConfig.speed;
    this.speedMultiplier = 1;
    this.lives = playerConfig.startingLives;
    this.maxLives = playerConfig.maxLives || 5;

    this.x = 0;
    this.y = 0;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.facing = DIRECTION.RIGHT;

    this.dying = false;
    this.deathTimer = 0;
    this.invulnerableTimer = 0;
    this.inHypoxia = false;
    this.powerActive = false;
    this.hypoxiaSpeedMultiplier = playerConfig.hypoxiaSpeedMultiplier ?? 0.76;

    this.animator = new SpriteAnimator(spriteDef, 'move_right');
  }

  getEffectiveSpeed() {
    let speed = this.baseSpeed * this.speedMultiplier;
    if (this.inHypoxia && !this.powerActive) {
      speed *= this.hypoxiaSpeedMultiplier;
    }
    return speed;
  }

  resetStats() {
    this.lives = this.config.startingLives;
    this.dying = false;
    this.deathTimer = 0;
    this.invulnerableTimer = 0;
  }

  resetToSpawn(maze, speedMultiplier = 1) {
    this.speedMultiplier = speedMultiplier;
    const center = maze.getTileCenter(maze.playerSpawn.col, maze.playerSpawn.row);
    this.x = center.x;
    this.y = center.y;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.facing = DIRECTION.RIGHT;
    this.dying = false;
    this.deathTimer = 0;
    this.inHypoxia = false;
    this.powerActive = false;
    this.animator.play('move_right', true);
  }

  requestDirection(dir) {
    if (this.dying) return;
    this.requestedDir = dir;
  }

  triggerDeath() {
    if (this.dying) return;
    this.dying = true;
    this.deathTimer = this.config.deathAnimationSec || 1.1;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.animator.play('death', true);
  }

  update(dt) {
    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    }

    if (this.dying) {
      this.deathTimer = Math.max(0, this.deathTimer - dt);
      this.animator.update(dt);
      return;
    }

    if (this.dir !== DIRECTION.NONE) {
      this.facing = this.dir;
      this.animator.play(`move_${this.facing}`);
      this.animator.update(dt);
    } else {
      this.animator.play(`move_${this.facing}`);
      this.animator.frameIndex = 0;
    }
  }
}
