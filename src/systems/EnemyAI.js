import { DIRECTION, DIR_VECTOR, OPPOSITE_DIR } from '../core/GameState.js';
import { ENEMY_STATE } from '../entities/Enemy.js';

export class EnemyAI {
  constructor(pathfinder) {
    this.pathfinder = pathfinder;
    this.strategies = new Map();
    this._registerBuiltInStrategies();
  }

  /**
   * Public extension hook for adding custom AI archetypes without editing core code.
   */
  registerStrategy(archetype, strategyFn) {
    this.strategies.set(archetype, strategyFn);
  }

  _registerBuiltInStrategies() {
    // Archetype 1: Direct Pursuer — hunts the player's current tile directly
    this.registerStrategy('pursuer', (enemy, context) => {
      const { playerTile } = context;
      return { col: playerTile.col, row: playerTile.row };
    });

    // Archetype 2: Ambusher — targets N tiles ahead of the player's current facing
    this.registerStrategy('ambusher', (enemy, context) => {
      const { maze, enemyTile, player, playerTile } = context;
      const dist = this.pathfinder.toroidalManhattan(
        enemyTile.col,
        enemyTile.row,
        playerTile.col,
        playerTile.row,
        maze.cols
      );

      const fallbackDist = enemy.aiParams.directFallbackDistance ?? 2;
      if (dist <= fallbackDist) {
        return { col: playerTile.col, row: playerTile.row };
      }

      const lookahead = enemy.aiParams.lookaheadTiles ?? 4;
      const dir = player.dir !== DIRECTION.NONE ? player.dir : player.facing;
      const vec = DIR_VECTOR[dir] || { dx: 0, dy: 0 };
      const rawCol = playerTile.col + vec.dx * lookahead;
      const rawRow = playerTile.row + vec.dy * lookahead;
      return maze.findNearestWalkable(rawCol, rawRow);
    });

    // Archetype 3: Area Patroller — patrols sector waypoints, chases when player is nearby
    this.registerStrategy('patroller', (enemy, context) => {
      const { maze, enemyTile, playerTile } = context;
      const alertRadius = enemy.aiParams.alertRadius ?? 7;
      const disengageRadius = enemy.aiParams.disengageRadius ?? 10;
      const distToPlayer = this.pathfinder.toroidalManhattan(
        enemyTile.col,
        enemyTile.row,
        playerTile.col,
        playerTile.row,
        maze.cols
      );

      if (distToPlayer <= alertRadius) {
        enemy.aiMemory.alerted = true;
      } else if (distToPlayer > disengageRadius) {
        enemy.aiMemory.alerted = false;
      }

      if (enemy.aiMemory.alerted) {
        return { col: playerTile.col, row: playerTile.row };
      }

      const sectors = enemy.aiParams.patrolSectors || [
        { nx: 0.2, ny: 0.2 },
        { nx: 0.8, ny: 0.2 },
        { nx: 0.8, ny: 0.8 },
        { nx: 0.2, ny: 0.8 }
      ];
      if (!enemy.aiMemory.patrolWaypoints || enemy.aiMemory.patrolMazeId !== maze.id) {
        enemy.aiMemory.patrolMazeId = maze.id;
        enemy.aiMemory.patrolWaypoints = sectors.map((s) =>
          maze.findNearestWalkable(
            Math.floor(s.nx * (maze.cols - 1)),
            Math.floor(s.ny * (maze.rows - 1))
          )
        );
        enemy.aiMemory.patrolIndex = 0;
      }

      const waypoints = enemy.aiMemory.patrolWaypoints;
      let wp = waypoints[enemy.aiMemory.patrolIndex % waypoints.length];
      if (
        this.pathfinder.toroidalManhattan(enemyTile.col, enemyTile.row, wp.col, wp.row, maze.cols) <= 1
      ) {
        enemy.aiMemory.patrolIndex = (enemy.aiMemory.patrolIndex + 1) % waypoints.length;
        wp = waypoints[enemy.aiMemory.patrolIndex];
      }
      return wp;
    });

    // Archetype 4: Unpredictable Wanderer — roams between intersections and periodically shifts targets
    this.registerStrategy('wanderer', (enemy, context) => {
      const { maze, enemyTile, playerTile } = context;
      const retargetSec = enemy.aiParams.retargetIntervalSec ?? 4.5;
      const playerBias = enemy.aiParams.playerBiasChance ?? 0.25;

      const reachedTarget =
        enemy.aiMemory.wanderTarget &&
        enemyTile.col === enemy.aiMemory.wanderTarget.col &&
        enemyTile.row === enemy.aiMemory.wanderTarget.row;

      if (!enemy.aiMemory.wanderTarget || reachedTarget || enemy.aiMemory.retargetTimer <= 0) {
        enemy.aiMemory.retargetTimer = retargetSec;
        const pool = maze.intersections.length > 0 ? maze.intersections : [playerTile];

        if (Math.random() < playerBias) {
          enemy.aiMemory.wanderTarget = { col: playerTile.col, row: playerTile.row };
        } else {
          const candidates = pool.filter(
            (pt) => pt.col !== enemyTile.col || pt.row !== enemyTile.row
          );
          const pickFrom = candidates.length > 0 ? candidates : pool;
          enemy.aiMemory.wanderTarget = pickFrom[Math.floor(Math.random() * pickFrom.length)];
        }
      }

      return enemy.aiMemory.wanderTarget;
    });
  }

  updateTimers(enemy, dt) {
    if (enemy.aiMemory && typeof enemy.aiMemory.retargetTimer === 'number') {
      enemy.aiMemory.retargetTimer = Math.max(0, enemy.aiMemory.retargetTimer - dt);
    }
  }

  decideDirection(enemy, maze, player) {
    if (enemy.releaseTimer > 0 || enemy.state === ENEMY_STATE.RESPAWNING) {
      return DIRECTION.NONE;
    }

    const enemyTile = maze.worldToTile(enemy.x, enemy.y);
    const playerTile = maze.worldToTile(player.x, player.y);
    const forbiddenDir = enemy.dir !== DIRECTION.NONE ? OPPOSITE_DIR[enemy.dir] : DIRECTION.NONE;

    if (enemy.state === ENEMY_STATE.RETURNING) {
      if (enemyTile.col === enemy.spawnTile.col && enemyTile.row === enemy.spawnTile.row) {
        enemy.enterRespawning();
        return DIRECTION.NONE;
      }
      return this.pathfinder.findNextDirection(
        maze,
        enemyTile.col,
        enemyTile.row,
        enemy.spawnTile.col,
        enemy.spawnTile.row,
        { algorithm: 'bfs', forbiddenDir }
      );
    }

    if (enemy.state === ENEMY_STATE.VULNERABLE) {
      return this._chooseFleeDirection(enemyTile, playerTile, maze, forbiddenDir);
    }

    const strategy = this.strategies.get(enemy.archetype) || this.strategies.get('pursuer');
    const target = strategy(enemy, { maze, enemyTile, player, playerTile });
    const algorithm = enemy.aiParams.pathAlgorithm || 'bfs';

    return this.pathfinder.findNextDirection(
      maze,
      enemyTile.col,
      enemyTile.row,
      target.col,
      target.row,
      { algorithm, forbiddenDir }
    );
  }

  _chooseFleeDirection(enemyTile, playerTile, maze, forbiddenDir) {
    const valid = maze.getValidDirections(enemyTile.col, enemyTile.row);
    if (valid.length === 0) return DIRECTION.NONE;

    const candidates = valid.filter((d) => d !== forbiddenDir);
    const options = candidates.length > 0 ? candidates : valid;

    let bestDir = options[0];
    let bestScore = -Infinity;

    for (const dir of options) {
      const vec = DIR_VECTOR[dir];
      const nc = maze.wrapCol(enemyTile.col + vec.dx);
      const nr = enemyTile.row + vec.dy;
      const dist = this.pathfinder.toroidalManhattan(nc, nr, playerTile.col, playerTile.row, maze.cols);
      const jitter = Math.random() * 0.35;
      if (dist + jitter > bestScore) {
        bestScore = dist + jitter;
        bestDir = dir;
      }
    }
    return bestDir;
  }
}
