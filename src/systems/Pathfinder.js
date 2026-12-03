import { DIRECTION, DIR_VECTOR } from '../core/GameState.js';

const ALL_DIRS = [DIRECTION.UP, DIRECTION.LEFT, DIRECTION.DOWN, DIRECTION.RIGHT];

export class Pathfinder {
  toroidalManhattan(c1, r1, c2, r2, cols) {
    const rawDx = Math.abs(c1 - c2);
    const dx = Math.min(rawDx, cols - rawDx);
    const dy = Math.abs(r1 - r2);
    return dx + dy;
  }

  /**
   * Finds the best first step from (startCol, startRow) toward (targetCol, targetRow)
   * using either BFS or A*, respecting horizontal tunnels and optional forbiddenDir.
   */
  findNextDirection(maze, startCol, startRow, targetCol, targetRow, options = {}) {
    const { algorithm = 'bfs', forbiddenDir = DIRECTION.NONE } = options;

    if (startCol === targetCol && startRow === targetRow) {
      const valid = maze.getValidDirections(startCol, startRow);
      const nonReverse = valid.filter((d) => d !== forbiddenDir);
      return nonReverse[0] || valid[0] || DIRECTION.NONE;
    }

    const firstPass = this._search(maze, startCol, startRow, targetCol, targetRow, algorithm, forbiddenDir);
    if (firstPass !== DIRECTION.NONE) {
      return firstPass;
    }

    // Retry without forbiddenDir if forward-only search found no route (e.g. dead end)
    if (forbiddenDir !== DIRECTION.NONE) {
      const fallbackPass = this._search(maze, startCol, startRow, targetCol, targetRow, algorithm, DIRECTION.NONE);
      if (fallbackPass !== DIRECTION.NONE) {
        return fallbackPass;
      }
    }

    const valid = maze.getValidDirections(startCol, startRow);
    const nonReverse = valid.filter((d) => d !== forbiddenDir);
    return nonReverse[0] || valid[0] || DIRECTION.NONE;
  }

  _search(maze, startCol, startRow, targetCol, targetRow, algorithm, forbiddenDir) {
    const startKey = `${startCol},${startRow}`;
    const targetKey = `${targetCol},${targetRow}`;
    const visited = new Set([startKey]);

    const open = [];
    for (const dir of ALL_DIRS) {
      if (dir === forbiddenDir) continue;
      const vec = DIR_VECTOR[dir];
      const nr = startRow + vec.dy;
      if (nr < 0 || nr >= maze.rows) continue;
      const nc = maze.wrapCol(startCol + vec.dx);
      if (startCol + vec.dx !== nc && !maze.tunnelRows.has(startRow)) continue;
      if (!maze.isWalkable(nc, nr)) continue;

      const key = `${nc},${nr}`;
      if (key === targetKey) return dir;
      visited.add(key);

      const h = algorithm === 'astar'
        ? this.toroidalManhattan(nc, nr, targetCol, targetRow, maze.cols)
        : 0;
      open.push({ col: nc, row: nr, firstDir: dir, g: 1, f: 1 + h });
    }

    let head = 0;
    while (open.length > (algorithm === 'astar' ? 0 : head)) {
      let cur;
      if (algorithm === 'astar') {
        let bestIdx = 0;
        for (let i = 1; i < open.length; i++) {
          if (open[i].f < open[bestIdx].f) bestIdx = i;
        }
        cur = open.splice(bestIdx, 1)[0];
      } else {
        cur = open[head++];
      }

      for (const dir of ALL_DIRS) {
        const vec = DIR_VECTOR[dir];
        const nr = cur.row + vec.dy;
        if (nr < 0 || nr >= maze.rows) continue;
        const rawNc = cur.col + vec.dx;
        if ((rawNc < 0 || rawNc >= maze.cols) && !maze.tunnelRows.has(cur.row)) continue;
        const nc = maze.wrapCol(rawNc);
        if (!maze.isWalkable(nc, nr)) continue;

        const key = `${nc},${nr}`;
        if (key === targetKey) {
          return cur.firstDir;
        }
        if (visited.has(key)) continue;
        visited.add(key);

        const g = cur.g + 1;
        const h = algorithm === 'astar'
          ? this.toroidalManhattan(nc, nr, targetCol, targetRow, maze.cols)
          : 0;
        open.push({ col: nc, row: nr, firstDir: cur.firstDir, g, f: g + h });
      }
    }

    return DIRECTION.NONE;
  }
}
