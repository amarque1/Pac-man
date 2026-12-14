import { DIRECTION, DIR_VECTOR, OPPOSITE_DIR } from '../core/GameState.js';

export class MovementSystem {
  /**
   * Moves an entity smoothly along the maze grid with buffered turning,
   * cornering forgiveness, horizontal tunnel wrapping, and exact wall stops.
   */
  moveEntity(entity, dt, maze, options = {}) {
    const {
      allowReverse = true,
      turnTolerancePx = 3,
      clearRequestedOnTurn = true,
      onTileCenter = null,
      isWalkable = (c, r) => maze.isWalkable(c, r)
    } = options;

    const tileSize = maze.tileSize;
    const halfTile = tileSize / 2;
    const speed = entity.getEffectiveSpeed ? entity.getEffectiveSpeed() : entity.speed;
    let remaining = speed * dt;

    // 1. Instant 180-degree reversal mid-corridor when allowed
    if (
      allowReverse &&
      entity.requestedDir !== DIRECTION.NONE &&
      entity.dir !== DIRECTION.NONE &&
      entity.requestedDir === OPPOSITE_DIR[entity.dir]
    ) {
      const tile = maze.worldToTile(entity.x, entity.y);
      const revVec = DIR_VECTOR[entity.requestedDir];
      const nearCenter =
        Math.abs(entity.x - (tile.col * tileSize + halfTile)) < halfTile &&
        Math.abs(entity.y - (tile.row * tileSize + halfTile)) < halfTile;
      if (nearCenter || isWalkable(tile.col + revVec.dx, tile.row + revVec.dy)) {
        entity.dir = entity.requestedDir;
        if (clearRequestedOnTurn) {
          entity.requestedDir = DIRECTION.NONE;
        }
      }
    }

    // 2. If stopped, attempt to start moving in requestedDir or existing dir
    if (entity.dir === DIRECTION.NONE && entity.requestedDir !== DIRECTION.NONE) {
      const tile = maze.worldToTile(entity.x, entity.y);
      const reqVec = DIR_VECTOR[entity.requestedDir];
      if (isWalkable(tile.col + reqVec.dx, tile.row + reqVec.dy)) {
        const center = maze.getTileCenter(tile.col, tile.row);
        entity.x = center.x;
        entity.y = center.y;
        entity.dir = entity.requestedDir;
        if (clearRequestedOnTurn) {
          entity.requestedDir = DIRECTION.NONE;
        }
      }
    }

    // 3. Advance step-by-step across tile centers so walls and turns are never skipped
    let safety = 0;
    while (remaining > 0.0001 && entity.dir !== DIRECTION.NONE && safety < 6) {
      safety += 1;
      this._wrapHorizontal(entity, maze);

      const { col, row } = maze.worldToTile(entity.x, entity.y);
      const center = maze.getTileCenter(col, row);
      const vec = DIR_VECTOR[entity.dir];
      const isHorizontal = vec.dx !== 0;

      // Keep entity perfectly aligned on the corridor centerline
      if (isHorizontal) {
        entity.y = center.y;
      } else {
        entity.x = center.x;
      }

      const pos = isHorizontal ? entity.x : entity.y;
      const centerCoord = isHorizontal ? center.x : center.y;
      const axisDir = isHorizontal ? vec.dx : vec.dy;
      const distToCenter = (centerCoord - pos) * axisDir;

      // Cornering forgiveness: if just slightly past tile center, allow perpendicular turn
      if (
        distToCenter < -0.001 &&
        turnTolerancePx > 0 &&
        entity.requestedDir !== DIRECTION.NONE &&
        entity.requestedDir !== entity.dir &&
        entity.requestedDir !== OPPOSITE_DIR[entity.dir] &&
        Math.abs(pos - centerCoord) <= turnTolerancePx
      ) {
        const reqVec = DIR_VECTOR[entity.requestedDir];
        if (isWalkable(col + reqVec.dx, row + reqVec.dy)) {
          entity.x = center.x;
          entity.y = center.y;
          entity.dir = entity.requestedDir;
          if (clearRequestedOnTurn) {
            entity.requestedDir = DIRECTION.NONE;
          }
          continue;
        }
      }

      if (distToCenter > 0.001) {
        // Approaching current tile's center
        if (remaining < distToCenter) {
          entity.x += vec.dx * remaining;
          entity.y += vec.dy * remaining;
          remaining = 0;
          break;
        }
        entity.x = center.x;
        entity.y = center.y;
        remaining -= distToCenter;
        this._atTileCenter(entity, col, row, isWalkable, clearRequestedOnTurn, onTileCenter);
        continue;
      }

      if (Math.abs(distToCenter) <= 0.001) {
        // Exactly at current tile center
        entity.x = center.x;
        entity.y = center.y;
        this._atTileCenter(entity, col, row, isWalkable, clearRequestedOnTurn, onTileCenter);
        if (entity.dir === DIRECTION.NONE) {
          remaining = 0;
          break;
        }

        const activeVec = DIR_VECTOR[entity.dir];
        if (!isWalkable(col + activeVec.dx, row + activeVec.dy)) {
          entity.dir = DIRECTION.NONE;
          remaining = 0;
          break;
        }

        const step = Math.min(remaining, halfTile);
        entity.x += activeVec.dx * step;
        entity.y += activeVec.dy * step;
        remaining -= step;
        this._wrapHorizontal(entity, maze);
        continue;
      }

      // Past current tile center: check next tile ahead
      const nextCol = col + vec.dx;
      const nextRow = row + vec.dy;
      if (!isWalkable(nextCol, nextRow)) {
        // Clamp back to current tile center so sprite never overlaps wall
        entity.x = center.x;
        entity.y = center.y;
        entity.dir = DIRECTION.NONE;
        remaining = 0;
        break;
      }

      const nextCenterCoord = centerCoord + axisDir * tileSize;
      const distToNextCenter = (nextCenterCoord - pos) * axisDir;
      const step = Math.min(remaining, Math.max(0.001, distToNextCenter));
      entity.x += vec.dx * step;
      entity.y += vec.dy * step;
      remaining -= step;
      this._wrapHorizontal(entity, maze);
    }

    this._wrapHorizontal(entity, maze);
  }

  _atTileCenter(entity, col, row, isWalkable, clearRequestedOnTurn, onTileCenter) {
    if (onTileCenter) {
      onTileCenter(col, row);
    }

    if (entity.requestedDir !== DIRECTION.NONE) {
      const reqVec = DIR_VECTOR[entity.requestedDir];
      if (isWalkable(col + reqVec.dx, row + reqVec.dy)) {
        entity.dir = entity.requestedDir;
        if (clearRequestedOnTurn) {
          entity.requestedDir = DIRECTION.NONE;
        }
        return;
      }
    }

    if (entity.dir !== DIRECTION.NONE) {
      const curVec = DIR_VECTOR[entity.dir];
      if (!isWalkable(col + curVec.dx, row + curVec.dy)) {
        entity.dir = DIRECTION.NONE;
      }
    }
  }

  _wrapHorizontal(entity, maze) {
    const width = maze.widthPx;
    if (entity.x < 0) {
      entity.x += width;
    } else if (entity.x >= width) {
      entity.x -= width;
    }
  }
}
