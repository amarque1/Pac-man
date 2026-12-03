import { DIRECTION, GAME_STATE } from './GameState.js';
import { GameLoop } from './GameLoop.js';
import { InputManager } from './InputManager.js';
import { Renderer } from './Renderer.js';
import { CollisionManager } from './CollisionManager.js';
import { Player } from '../entities/Player.js';
import { Enemy, ENEMY_STATE } from '../entities/Enemy.js';
import { CollectibleManager } from '../entities/Collectible.js';
import { LevelManager } from '../systems/LevelManager.js';
import { MovementSystem } from '../systems/MovementSystem.js';
import { Pathfinder } from '../systems/Pathfinder.js';
import { EnemyAI } from '../systems/EnemyAI.js';
import { ScoreSystem } from '../systems/ScoreSystem.js';
import { AudioManager } from '../systems/AudioManager.js';
import { HUD } from '../ui/HUD.js';
import { MainMenu } from '../ui/MainMenu.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { LevelCompleteScreen } from '../ui/LevelCompleteScreen.js';
import { GameOverScreen } from '../ui/GameOverScreen.js';

export class Game {
  constructor({ canvas, hudRoot, overlayRoot, assets }) {
    this.assets = assets;
    this.config = assets.config;
    this.enemiesConfig = assets.enemies;

    this.state = GAME_STATE.INTRO;
    this.levelNumber = 1;
    this.maze = null;
    this.time = 0;
    this.introTime = 0;
    this.readyTimer = 0;
    this.powerTimer = 0;
    this.highScoreAtRunStart = 0;

    // Core systems
    this.renderer = new Renderer(canvas, assets);
    this.input = new InputManager();
    this.levelManager = new LevelManager(assets.levels, this.config.display.tileSize);
    this.movementSystem = new MovementSystem();
    this.collisionManager = new CollisionManager();
    this.pathfinder = new Pathfinder();
    this.enemyAI = new EnemyAI(this.pathfinder);
    this.scoreSystem = new ScoreSystem(this.config);
    this.audio = new AudioManager(assets.audio);

    // Entities
    this.player = new Player(this.config.player, assets.sprites.player);
    this.collectibles = new CollectibleManager(this.config.collectibles, assets.sprites.collectibles);
    this.enemies = this._createEnemies();

    // UI Screens (decoupled from gameplay logic)
    this.hud = new HUD(hudRoot, {
      onPauseClick: () => this.togglePause(),
      onMuteClick: () => this.toggleMute()
    });
    this.mainMenu = new MainMenu(overlayRoot, {
      title: this.config.gameTitle,
      subtitle: this.config.subtitle,
      enemies: this.enemiesConfig.enemies,
      onStart: () => this.startNewGame()
    });
    this.pauseMenu = new PauseMenu(overlayRoot, {
      onResume: () => this.resumeGame(),
      onRestart: () => this.startNewGame(),
      onMainMenu: () => this.returnToMainMenu()
    });
    this.levelCompleteScreen = new LevelCompleteScreen(overlayRoot, {
      onNextLevel: () => this.advanceToNextLevel()
    });
    this.gameOverScreen = new GameOverScreen(overlayRoot, {
      onRestart: () => this.startNewGame(),
      onMainMenu: () => this.returnToMainMenu()
    });

    this.loop = new GameLoop({
      update: (dt) => this.update(dt),
      render: () => this.render(),
      maxDeltaSeconds: this.config.display.maxDeltaSeconds
    });

    this._bindInput();
    this._syncUI();
  }

  _createEnemies() {
    const globalCfg = this.enemiesConfig.global || {};
    const stateSpriteDef = this.assets.sprites.enemy_states;
    return this.enemiesConfig.enemies.map((def) => {
      const spriteDef = this.assets.sprites[def.spriteKey];
      return new Enemy(def, globalCfg, spriteDef, stateSpriteDef);
    });
  }

  _bindInput() {
    this.input.on('direction', (dir) => {
      this.audio.unlock();
      if (this.state === GAME_STATE.PLAYING) {
        this.player.requestDirection(dir);
      }
    });

    this.input.on('confirm', () => {
      this.audio.unlock();
      if (this.state === GAME_STATE.INTRO) {
        this.startNewGame();
      } else if (this.state === GAME_STATE.PAUSED) {
        this.resumeGame();
      } else if (this.state === GAME_STATE.LEVEL_COMPLETE) {
        this.advanceToNextLevel();
      } else if (this.state === GAME_STATE.GAME_OVER) {
        this.startNewGame();
      }
    });

    this.input.on('pause', () => {
      this.audio.unlock();
      this.togglePause();
    });

    this.input.on('mute', () => {
      this.audio.unlock();
      this.toggleMute();
    });
  }

  start() {
    this.state = GAME_STATE.INTRO;
    this._syncUI();
    this.loop.start();
  }

  startNewGame() {
    this.audio.play('menu_nav');
    this.highScoreAtRunStart = this.scoreSystem.highScore;
    this.scoreSystem.reset();
    this.player.resetStats();
    this.levelNumber = 1;
    this._loadSector(this.levelNumber - 1);
    this.state = GAME_STATE.PLAYING;
    this._syncUI();
  }

  advanceToNextLevel() {
    this.audio.play('menu_nav');
    this.levelNumber += 1;
    this._loadSector(this.levelNumber - 1);
    this.state = GAME_STATE.PLAYING;
    this._syncUI();
  }

  _loadSector(levelIndex) {
    this.maze = this.levelManager.loadLevel(levelIndex);
    this.renderer.resizeLogical(this.maze.widthPx, this.maze.heightPx);
    this.collectibles.populateFromMaze(this.maze);
    this._resetEntitiesToSpawns();
    this.powerTimer = 0;
    this.readyTimer = this.config.gameplay.readyDelaySec ?? 1.2;
    this.input.clearBuffer();
  }

  _resetEntitiesToSpawns() {
    const loopTier = Math.floor((this.levelNumber - 1) / this.levelManager.totalLevels);
    const tierBoost = 1 + loopTier * 0.08;

    this.player.resetToSpawn(this.maze, this.maze.playerSpeedMultiplier * tierBoost);
    for (const enemy of this.enemies) {
      enemy.resetToSpawn(this.maze, this.maze.enemySpeedMultiplier * tierBoost);
    }
  }

  togglePause() {
    if (this.state === GAME_STATE.PLAYING) {
      this.state = GAME_STATE.PAUSED;
      this.audio.play('pause');
      this._syncUI();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.resumeGame();
    }
  }

  resumeGame() {
    if (this.state !== GAME_STATE.PAUSED) return;
    this.state = GAME_STATE.PLAYING;
    this.audio.play('pause');
    this._syncUI();
  }

  returnToMainMenu() {
    this.audio.play('menu_nav');
    this.state = GAME_STATE.INTRO;
    this._syncUI();
  }

  toggleMute() {
    this.audio.toggleMute();
    this._syncUI();
  }

  update(dt) {
    if (this.state === GAME_STATE.INTRO) {
      this.introTime += dt;
      return;
    }

    if (this.state !== GAME_STATE.PLAYING) {
      return;
    }

    this.time += dt;
    this.collectibles.update(dt);
    this.scoreSystem.updatePopups(dt);

    // Handle player death sequence
    if (this.player.dying) {
      this.player.update(dt);
      if (this.player.deathTimer <= 0) {
        this.player.lives -= 1;
        if (this.player.lives <= 0) {
          this.state = GAME_STATE.GAME_OVER;
          this._syncUI();
          return;
        }
        this._resetEntitiesToSpawns();
        this.player.invulnerableTimer = this.config.player.invulnerabilityAfterRespawnSec ?? 1.5;
        this.powerTimer = 0;
        this.readyTimer = this.config.gameplay.readyDelaySec ?? 1.2;
        this._syncUI();
      }
      return;
    }

    // Brief sector ready pause
    if (this.readyTimer > 0) {
      this.readyTimer = Math.max(0, this.readyTimer - dt);
      return;
    }

    if (this.powerTimer > 0) {
      this.powerTimer = Math.max(0, this.powerTimer - dt);
      if (this.powerTimer <= 0) {
        this.scoreSystem.resetPowerCombo();
      }
    }

    // 1. Move player with buffered directional input
    this.movementSystem.moveEntity(this.player, dt, this.maze, {
      allowReverse: true,
      turnTolerancePx: this.config.player.turnTolerancePx ?? 3,
      clearRequestedOnTurn: true
    });
    this.player.update(dt);

    // 2. Check collectible pickup
    const collected = this.collisionManager.checkCollectiblePickup(
      this.player,
      this.maze,
      this.collectibles
    );
    if (collected) {
      this._handleCollectible(collected);
      if (this.state !== GAME_STATE.PLAYING) {
        return;
      }
    }

    // 3. Update and move enemies
    for (const enemy of this.enemies) {
      enemy.update(dt);
      this.enemyAI.updateTimers(enemy, dt);

      if (enemy.releaseTimer > 0 || enemy.state === ENEMY_STATE.RESPAWNING) {
        continue;
      }

      if (enemy.dir === DIRECTION.NONE) {
        enemy.dir = this.enemyAI.decideDirection(enemy, this.maze, this.player);
      }

      this.movementSystem.moveEntity(enemy, dt, this.maze, {
        allowReverse: true,
        turnTolerancePx: 0,
        clearRequestedOnTurn: true,
        onTileCenter: () => {
          const nextDir = this.enemyAI.decideDirection(enemy, this.maze, this.player);
          if (nextDir !== DIRECTION.NONE) {
            enemy.requestedDir = nextDir;
          }
        }
      });
    }

    // 4. Check player vs enemy collisions
    const hits = this.collisionManager.checkPlayerEnemyCollisions(
      this.player,
      this.enemies,
      this.maze
    );
    for (const enemy of hits) {
      if (enemy.state === ENEMY_STATE.VULNERABLE) {
        enemy.enterReturning();
        const { earnedExtraLife } = this.scoreSystem.awardEnemyNeutralize(enemy.x, enemy.y);
        if (earnedExtraLife && this.player.lives < this.player.maxLives) {
          this.player.lives += 1;
        }
        this.audio.play('enemy_hit');
        this._syncUI();
      } else if (enemy.state === ENEMY_STATE.NORMAL && this.player.invulnerableTimer <= 0) {
        this.player.triggerDeath();
        this.audio.play('death');
        break;
      }
    }
  }

  _handleCollectible(collected) {
    const popupPos = collected.kind === 'power' ? { x: this.player.x, y: this.player.y } : null;
    const earnedExtraLife = this.scoreSystem.addPoints(
      collected.points,
      popupPos ? popupPos.x : null,
      popupPos ? popupPos.y : null,
      '#FFB800'
    );
    if (earnedExtraLife && this.player.lives < this.player.maxLives) {
      this.player.lives += 1;
    }

    if (collected.triggersPowerMode) {
      const duration =
        (this.config.gameplay.powerModeDurationSec ?? 8) * (this.maze.powerDurationMultiplier ?? 1);
      const warn = this.config.gameplay.powerWarningThresholdSec ?? 2.5;
      this.powerTimer = duration;
      this.scoreSystem.resetPowerCombo();
      for (const enemy of this.enemies) {
        enemy.enterVulnerable(duration, warn);
      }
      this.audio.play('power');
    } else {
      this.audio.play('collect');
    }

    if (this.collectibles.isLevelCleared()) {
      this.state = GAME_STATE.LEVEL_COMPLETE;
      this.audio.play('level_complete');
    }

    this._syncUI();
  }

  render() {
    this.renderer.render({
      state: this.state,
      time: this.time,
      introTime: this.introTime,
      readyTimer: this.readyTimer,
      powerTimer: this.powerTimer,
      maze: this.maze,
      player: this.player,
      enemies: this.enemies,
      collectibles: this.collectibles,
      scoreSystem: this.scoreSystem
    });
  }

  _syncUI() {
    this.hud.update({
      score: this.scoreSystem.score,
      highScore: this.scoreSystem.highScore,
      levelNumber: this.levelNumber,
      remainingCollectibles: this.collectibles.remainingStandard,
      lives: this.player.lives,
      maxLives: this.player.maxLives,
      isPaused: this.state === GAME_STATE.PAUSED,
      isPlaying: this.state === GAME_STATE.PLAYING,
      isMuted: this.audio.isMuted()
    });

    this.mainMenu.hide();
    this.pauseMenu.hide();
    this.levelCompleteScreen.hide();
    this.gameOverScreen.hide();

    if (this.state === GAME_STATE.INTRO) {
      this.mainMenu.show();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.pauseMenu.show();
    } else if (this.state === GAME_STATE.LEVEL_COMPLETE) {
      this.levelCompleteScreen.show({
        levelName: this.maze?.name || `SECTOR ${this.levelNumber}`,
        score: this.scoreSystem.score,
        nextLevelNumber: this.levelNumber + 1
      });
    } else if (this.state === GAME_STATE.GAME_OVER) {
      this.gameOverScreen.show({
        score: this.scoreSystem.score,
        highScore: this.scoreSystem.highScore,
        levelNumber: this.levelNumber,
        remainingCollectibles: this.collectibles.remainingStandard,
        isNewHighScore:
          this.scoreSystem.score > 0 && this.scoreSystem.score > this.highScoreAtRunStart
      });
    }
  }
}
