import { DIRECTION, DIR_VECTOR, GAME_STATE } from './GameState.js';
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
import { InfoScreen } from '../ui/InfoScreen.js';
import { LevelSelectScreen } from '../ui/LevelSelectScreen.js';
import { TutorialPopup } from '../ui/TutorialPopup.js';

export class Game {
  constructor({ canvas, hudRoot, overlayRoot, assets }) {
    this.assets = assets;
    this.config = assets.config;
    this.enemiesConfig = assets.enemies;

    this.state = GAME_STATE.INTRO;
    this.levelIndex = 0;
    this.levelNumber = 0;
    this.maze = null;
    this.time = 0;
    this.introTime = 0;
    this.readyTimer = 0;
    this.powerTimer = 0;
    this.waitingForMove = false;
    this.respawnGraceTimer = 0;
    this.showingInfo = false;
    this.showingLevelSelect = false;
    this.tutorialBeat = 0;
    this.tutorialPaused = false;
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
      onStartTutorial: () => this.startAtLevel(0),
      onOpenLevelSelect: () => this.openLevelSelect(),
      onOpenInfo: () => this.openInfo()
    });
    this.levelSelectScreen = new LevelSelectScreen(overlayRoot, {
      levels: this.levelManager.getAllLevelSummaries(),
      onSelectLevel: (idx) => this.startAtLevel(idx),
      onBack: () => this.closeLevelSelect()
    });
    this.pauseMenu = new PauseMenu(overlayRoot, {
      onResume: () => this.resumeGame(),
      onRestart: () => this.startAtLevel(this.levelIndex),
      onOpenLevelSelect: () => this.openLevelSelect(),
      onOpenInfo: () => this.openInfo(),
      onMainMenu: () => this.returnToMainMenu()
    });
    this.infoScreen = new InfoScreen(overlayRoot, {
      onClose: () => this.closeInfo()
    });
    this.tutorialPopup = new TutorialPopup(overlayRoot, {
      onDismiss: () => this.dismissTutorialPopup()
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
        if (this.waitingForMove) {
          if (this.respawnGraceTimer > 0 || !this.maze) return;
          const pt = this.maze.worldToTile(this.player.x, this.player.y);
          const vec = DIR_VECTOR[dir];
          if (this.maze.isWalkableForPlayer(pt.col + vec.dx, pt.row + vec.dy)) {
            this.waitingForMove = false;
            this.player.requestDirection(dir);
          }
          return;
        }
        this.player.requestDirection(dir);
      }
    });

    this.input.on('confirm', () => {
      this.audio.unlock();
      if (this.showingInfo) {
        this.closeInfo();
        return;
      }
      if (this.showingLevelSelect) {
        return;
      }
      if (this.tutorialPaused) {
        this.dismissTutorialPopup();
        return;
      }
      if (this.state === GAME_STATE.INTRO) {
        this.startAtLevel(0);
      } else if (this.state === GAME_STATE.PAUSED) {
        this.resumeGame();
      } else if (this.state === GAME_STATE.LEVEL_COMPLETE) {
        this.advanceToNextLevel();
      } else if (this.state === GAME_STATE.GAME_OVER) {
        this.startAtLevel(this.levelIndex);
      }
    });

    this.input.on('pause', () => {
      this.audio.unlock();
      if (this.showingInfo) {
        this.closeInfo();
        return;
      }
      if (this.showingLevelSelect) {
        this.closeLevelSelect();
        return;
      }
      if (this.tutorialPaused) {
        this.dismissTutorialPopup();
        return;
      }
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
    this.startAtLevel(0);
  }

  startAtLevel(levelIndex = 0) {
    this.audio.play('menu_nav');
    this.showingInfo = false;
    this.showingLevelSelect = false;
    this.highScoreAtRunStart = this.scoreSystem.highScore;
    this.scoreSystem.reset();
    this.player.resetStats();
    this.levelIndex = levelIndex;
    this.levelNumber = levelIndex;
    this._loadSector(this.levelIndex);
    this.state = GAME_STATE.PLAYING;
    this._syncUI();
  }

  advanceToNextLevel() {
    this.audio.play('menu_nav');
    const wasTutorial = Boolean(this.maze?.isTutorial);
    this.levelIndex += 1;
    // After completing Stage III, loop back to Stage I (index 1) rather than replaying Tutorial
    if (this.levelIndex >= this.levelManager.totalLevels) {
      this.levelIndex = 1;
    }
    this.levelNumber = wasTutorial ? 1 : this.levelNumber + 1;
    if (wasTutorial) {
      this.player.resetStats();
    }
    this._loadSector(this.levelIndex);
    this.state = GAME_STATE.PLAYING;
    this._syncUI();
  }

  _loadSector(levelIndex) {
    this.maze = this.levelManager.loadLevel(levelIndex);
    this.renderer.resizeLogical(this.maze.widthPx, this.maze.heightPx);
    this.collectibles.populateFromMaze(this.maze);
    this._resetEntitiesToSpawns();
    this.powerTimer = 0;
    this.readyTimer = 0;
    this.tutorialBeat = 0;
    this.tutorialPaused = false;
    this.tutorialPopup.hide();
    this.input.clearBuffer();

    if (this.maze.isTutorial) {
      this.waitingForMove = false;
      this.respawnGraceTimer = 0;
      this.enemies.forEach((enemy, idx) => {
        enemy.activeInLevel = idx === 0;
        enemy.tutorialLocked = idx === 0;
      });
      this._triggerTutorialBeat(1);
    } else {
      this.waitingForMove = true;
      this.respawnGraceTimer = this.config.player.respawnGraceSec ?? 0.45;
    }
  }

  _triggerTutorialBeat(beat) {
    this.tutorialBeat = beat;
    this.tutorialPaused = true;
    this.audio.play('menu_nav');

    const messages = {
      1: {
        badge: '1/4 · ELS SENYALS IMMUNITARIS',
        text: "Ets un Macròfag vigilant. Recull les boletes daurades (citocines) per activar els limfòcits T i protegir el teixit."
      },
      2: {
        badge: '2/4 · ENEMIC I FÀRMAC EPIGENÈTIC',
        text: "Alerta! El tumor envia un Immuno-Supressor per frenar-te. Agafa el Fàrmac Epigenètic (càpsula verda) dalt a l'esquerra!"
      },
      3: {
        badge: '3/4 · EPIGENÈTICA REVERSIBLE',
        text: "El fàrmac esborra les marques del tumor: l'enemic és vulnerable! Toca'l per revertir-lo (cada un dels 4 enemics actua segons el seu rol real)."
      },
      4: {
        badge: "4/4 · ZONA D'HIPÒXIA (O2 BAIX)",
        text: "La zona lila té manca d'oxigen i alenteix el Macròfag. Evita-la o compensa-la amb el fàrmac i recull els últims senyals!"
      }
    };
    const msg = messages[beat];
    if (msg) {
      this.tutorialPopup.show(msg);
    }
  }

  dismissTutorialPopup() {
    if (!this.tutorialPaused) return;
    this.tutorialPaused = false;
    this.tutorialPopup.hide();
    this.audio.play('menu_nav');
  }

  _resetEntitiesToSpawns() {
    const stagesPlayed = Math.max(0, this.levelNumber - 1);
    const loopTier = Math.floor(stagesPlayed / Math.max(1, this.levelManager.totalLevels - 1));
    const tierBoost = 1 + loopTier * 0.08;

    this.player.resetToSpawn(this.maze, this.maze.playerSpeedMultiplier * tierBoost);
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      enemy.resetToSpawn(this.maze, this.maze.enemySpeedMultiplier * tierBoost);
      if (this.maze.isTutorial) {
        enemy.activeInLevel = i === 0;
        enemy.tutorialLocked = i === 0 && this.tutorialBeat < 2;
      }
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

  openInfo() {
    this.audio.play('menu_nav');
    this.showingLevelSelect = false;
    this.showingInfo = true;
    this._syncUI();
  }

  closeInfo() {
    this.audio.play('menu_nav');
    this.showingInfo = false;
    this._syncUI();
  }

  openLevelSelect() {
    this.audio.play('menu_nav');
    this.showingInfo = false;
    this.showingLevelSelect = true;
    this._syncUI();
  }

  closeLevelSelect() {
    this.audio.play('menu_nav');
    this.showingLevelSelect = false;
    this._syncUI();
  }

  returnToMainMenu() {
    this.audio.play('menu_nav');
    this.showingInfo = false;
    this.showingLevelSelect = false;
    this.tutorialPaused = false;
    this.tutorialPopup.hide();
    this.renderer.resizeLogical(
      this.config.display.logicalWidth,
      this.config.display.logicalHeight
    );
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

    if (this.state !== GAME_STATE.PLAYING || this.showingInfo || this.showingLevelSelect) {
      return;
    }

    this.time += dt;
    this.collectibles.update(dt);
    this.scoreSystem.updatePopups(dt);

    if (this.tutorialPaused) {
      return;
    }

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
        this.player.invulnerableTimer = this.config.player.invulnerabilityAfterRespawnSec ?? 2.0;
        this.powerTimer = 0;
        this.waitingForMove = true;
        this.respawnGraceTimer = this.config.player.respawnGraceSec ?? 0.45;
        this.input.clearBuffer();
        this._syncUI();
      }
      return;
    }

    // Wait for player movement after sector start or death respawn
    if (this.waitingForMove) {
      this.respawnGraceTimer = Math.max(0, this.respawnGraceTimer - dt);
      return;
    }

    if (this.powerTimer > 0) {
      this.powerTimer = Math.max(0, this.powerTimer - dt);
      if (this.powerTimer <= 0) {
        this.scoreSystem.resetPowerCombo();
      }
    }

    const playerTile = this.maze.worldToTile(this.player.x, this.player.y);
    this.player.inHypoxia = this.maze.isHypoxia(playerTile.col, playerTile.row);
    this.player.powerActive = this.powerTimer > 0;

    if (this.maze.isTutorial && this.player.inHypoxia && this.tutorialBeat < 4) {
      this._triggerTutorialBeat(4);
      return;
    }

    // 1. Move player with buffered directional input (blocked from enemy spawn bay)
    this.movementSystem.moveEntity(this.player, dt, this.maze, {
      allowReverse: true,
      turnTolerancePx: this.config.player.turnTolerancePx ?? 5,
      clearRequestedOnTurn: true,
      isWalkable: (c, r) => this.maze.isWalkableForPlayer(c, r)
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
      if (!enemy.activeInLevel) continue;
      const enemyTile = this.maze.worldToTile(enemy.x, enemy.y);
      enemy.inHypoxia = this.maze.isHypoxia(enemyTile.col, enemyTile.row);
      enemy.update(dt);
      this.enemyAI.updateTimers(enemy, dt);

      if (enemy.tutorialLocked || enemy.releaseTimer > 0 || enemy.state === ENEMY_STATE.RESPAWNING) {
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
      this.tutorialPaused = false;
      this.tutorialPopup.hide();
      this.state = GAME_STATE.LEVEL_COMPLETE;
      this.audio.play('level_complete');
    } else if (this.maze.isTutorial) {
      const collectedCount = this.collectibles.totalStandard - this.collectibles.remainingStandard;
      if (collected.triggersPowerMode && this.tutorialBeat < 3) {
        this._triggerTutorialBeat(3);
      } else if (this.tutorialBeat === 1 && collectedCount >= 5) {
        const hunter = this.enemies[0];
        if (hunter) {
          hunter.tutorialLocked = false;
          hunter.releaseTimer = 0.5;
        }
        this._triggerTutorialBeat(2);
      } else if (this.tutorialBeat >= 2 && this.tutorialBeat < 4 && this.collectibles.remainingStandard <= 4) {
        this._triggerTutorialBeat(4);
      }
    }

    this._syncUI();
  }

  render() {
    this.renderer.render({
      state: this.state,
      time: this.time,
      introTime: this.introTime,
      readyTimer: this.readyTimer,
      waitingForMove: this.waitingForMove,
      respawnGraceTimer: this.respawnGraceTimer,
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
      isTutorial: Boolean(this.maze?.isTutorial),
      remainingCollectibles: this.collectibles.remainingStandard,
      lives: this.player.lives,
      maxLives: this.player.maxLives,
      isPaused: this.state === GAME_STATE.PAUSED,
      isPlaying: this.state === GAME_STATE.PLAYING,
      isMuted: this.audio.isMuted()
    });

    this.mainMenu.hide();
    this.levelSelectScreen.hide();
    this.pauseMenu.hide();
    this.levelCompleteScreen.hide();
    this.gameOverScreen.hide();
    this.infoScreen.hide();

    if (this.showingInfo) {
      this.infoScreen.show();
      return;
    }

    if (this.showingLevelSelect) {
      this.levelSelectScreen.show();
      return;
    }

    if (this.state === GAME_STATE.INTRO) {
      this.mainMenu.show();
    } else if (this.state === GAME_STATE.PAUSED) {
      this.pauseMenu.show();
    } else if (this.state === GAME_STATE.LEVEL_COMPLETE) {
      const nextNum = this.maze?.isTutorial ? 1 : this.levelNumber + 1;
      this.levelCompleteScreen.show({
        levelName: this.maze?.name || `SECTOR ${this.levelNumber}`,
        scienceTitle: this.maze?.scienceTitle || '',
        scienceFact: this.maze?.scienceFact || '',
        score: this.scoreSystem.score,
        nextLevelNumber: nextNum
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
