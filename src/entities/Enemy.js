import { DIRECTION, OPPOSITE_DIR } from '../core/GameState.js';
import { SpriteAnimator } from '../core/SpriteAnimator.js';

export const ENEMY_STATE = Object.freeze({
  NORMAL: 'NORMAL',
  VULNERABLE: 'VULNERABLE',
  RETURNING: 'RETURNING',
  RESPAWNING: 'RESPAWNING'
});

export class Enemy {
  constructor(def, globalConfig, spriteDef, stateSpriteDef) {
    this.id = def.id;
    this.name = def.name;
    this.archetype = def.archetype;
    this.color = def.color;
    this.accentColor = def.accentColor;
    this.baseSpeed = def.speed;
    this.spawnIndex = def.spawnIndex ?? 0;
    this.releaseDelaySec = def.releaseDelaySec ?? 0;
    this.spriteKey = def.spriteKey;
    this.aiParams = def.aiParams || {};
    this.globalConfig = globalConfig;

    this.normalAnimator = new SpriteAnimator(spriteDef, 'move');
    this.stateAnimator = new SpriteAnimator(stateSpriteDef, 'vulnerable');

    this.x = 0;
    this.y = 0;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.spawnTile = { col: 0, row: 0 };

    this.state = ENEMY_STATE.NORMAL;
    this.speedMultiplier = 1;
    this.vulnerableTimer = 0;
    this.warningThresholdSec = 2.5;
    this.releaseTimer = 0;
    this.respawnTimer = 0;
    this.inHypoxia = false;
    this.activeInLevel = true;
    this.tutorialLocked = false;
    this.hypoxiaSpeedMultiplier = globalConfig.hypoxiaSpeedMultiplier ?? 1.14;
    this.aiMemory = {};
  }

  resetToSpawn(maze, speedMultiplier = 1) {
    const spawns = maze.enemySpawns;
    const spawn = spawns[this.spawnIndex % spawns.length] || maze.playerSpawn;
    this.spawnTile = { col: spawn.col, row: spawn.row };
    const center = maze.getTileCenter(spawn.col, spawn.row);

    this.x = center.x;
    this.y = center.y;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.state = ENEMY_STATE.NORMAL;
    this.speedMultiplier = speedMultiplier;
    this.vulnerableTimer = 0;
    this.releaseTimer = this.releaseDelaySec;
    this.respawnTimer = 0;
    this.inHypoxia = false;
    this.activeInLevel = true;
    this.tutorialLocked = false;
    this.aiMemory = {
      patrolIndex: 0,
      alerted: false,
      wanderTarget: null,
      retargetTimer: 0
    };
    this.normalAnimator.play('move', true);
    this.stateAnimator.play('vulnerable', true);
  }

  getEffectiveSpeed() {
    if (!this.activeInLevel || this.tutorialLocked || this.releaseTimer > 0 || this.state === ENEMY_STATE.RESPAWNING) {
      return 0;
    }
    const base = this.baseSpeed * this.speedMultiplier;
    if (this.state === ENEMY_STATE.VULNERABLE) {
      return base * (this.globalConfig.vulnerableSpeedMultiplier ?? 0.58);
    }
    if (this.state === ENEMY_STATE.RETURNING) {
      return base * (this.globalConfig.returningSpeedMultiplier ?? 1.65);
    }
    return this.inHypoxia ? base * this.hypoxiaSpeedMultiplier : base;
  }

  canCollide() {
    return this.activeInLevel && (this.state === ENEMY_STATE.NORMAL || this.state === ENEMY_STATE.VULNERABLE);
  }

  enterVulnerable(durationSec, warningThresholdSec) {
    if (this.state === ENEMY_STATE.RETURNING || this.state === ENEMY_STATE.RESPAWNING) {
      return;
    }
    this.state = ENEMY_STATE.VULNERABLE;
    this.vulnerableTimer = durationSec;
    this.warningThresholdSec = warningThresholdSec;
    if (this.dir !== DIRECTION.NONE) {
      this.requestedDir = OPPOSITE_DIR[this.dir];
    }
    this.stateAnimator.play('vulnerable', true);
  }

  enterReturning() {
    this.state = ENEMY_STATE.RETURNING;
    this.vulnerableTimer = 0;
    this.stateAnimator.play('returning', true);
  }

  enterRespawning() {
    this.state = ENEMY_STATE.RESPAWNING;
    this.dir = DIRECTION.NONE;
    this.requestedDir = DIRECTION.NONE;
    this.respawnTimer = this.globalConfig.respawnPauseSec ?? 1.0;
    this.stateAnimator.play('returning', true);
  }

  update(dt) {
    if (this.releaseTimer > 0) {
      this.releaseTimer = Math.max(0, this.releaseTimer - dt);
    }

    if (this.state === ENEMY_STATE.VULNERABLE) {
      this.vulnerableTimer = Math.max(0, this.vulnerableTimer - dt);
      if (this.vulnerableTimer <= 0) {
        this.state = ENEMY_STATE.NORMAL;
        this.normalAnimator.play('move', true);
      } else if (this.vulnerableTimer <= this.warningThresholdSec) {
        this.stateAnimator.play('vulnerable_flash');
      } else {
        this.stateAnimator.play('vulnerable');
      }
      this.stateAnimator.update(dt);
      return;
    }

    if (this.state === ENEMY_STATE.RETURNING) {
      this.stateAnimator.play('returning');
      this.stateAnimator.update(dt);
      return;
    }

    if (this.state === ENEMY_STATE.RESPAWNING) {
      this.respawnTimer = Math.max(0, this.respawnTimer - dt);
      this.stateAnimator.update(dt);
      if (this.respawnTimer <= 0) {
        this.state = ENEMY_STATE.NORMAL;
        this.normalAnimator.play('move', true);
      }
      return;
    }

    this.normalAnimator.update(dt);
  }

  getActiveVisual() {
    if (this.state === ENEMY_STATE.NORMAL) {
      return { spriteKey: this.spriteKey, animator: this.normalAnimator };
    }
    return { spriteKey: 'enemy_states', animator: this.stateAnimator };
  }
}
