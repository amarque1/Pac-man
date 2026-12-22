import { DIRECTION, DIR_VECTOR, TILE_TYPE } from '../core/GameState.js';

export class MazeGrid {
  constructor(levelData, tileLegend, tileSize) {
    this.id = levelData.id;
    this.stageLabel = levelData.stageLabel || `SECTOR ${levelData.id}`;
    this.name = levelData.name;
    this.shortDesc = levelData.shortDesc || '';
    this.isTutorial = Boolean(levelData.isTutorial);
    this.scienceTitle = levelData.scienceTitle || '';
    this.scienceFact = levelData.scienceFact || '';
    this.theme = levelData.theme;
    this.playerSpeedMultiplier = levelData.playerSpeedMultiplier ?? 1;
    this.enemySpeedMultiplier = levelData.enemySpeedMultiplier ?? 1;
    this.powerDurationMultiplier = levelData.powerDurationMultiplier ?? 1;

    this.tileSize = tileSize;
    this.rows = levelData.layout.length;
    this.cols = levelData.layout[0].length;
    this.widthPx = this.cols * tileSize;
    this.heightPx = this.rows * tileSize;

    this.tiles = [];
    this.playerSpawn = { col: 1, row: 1 };
    this.enemySpawns = [];
    this.tunnelRows = new Set();
    this.intersections = [];

    for (let r = 0; r < this.rows; r++) {
      const rowStr = levelData.layout[r];
      const rowArr = [];
      for (let c = 0; c < this.cols; c++) {
        const ch = rowStr[c];
        const type = tileLegend[ch] || TILE_TYPE.EMPTY;
        rowArr.push(type);
        if (type === TILE_TYPE.PLAYER_SPAWN) {
          this.playerSpawn = { col: c, row: r };
        } else if (type === TILE_TYPE.ENEMY_SPAWN) {
          this.enemySpawns.push({ col: c, row: r });
        }
      }
      this.tiles.push(rowArr);
    }

    for (let r = 0; r < this.rows; r++) {
      if (this.tiles[r][0] !== TILE_TYPE.WALL && this.tiles[r][this.cols - 1] !== TILE_TYPE.WALL) {
        this.tunnelRows.add(r);
      }
    }

    this._computeIntersections();
  }

  _computeIntersections() {
    this.intersections = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.isWalkable(c, r)) continue;
        const neighbors = this.getValidDirections(c, r);
        if (neighbors.length >= 3) {
          this.intersections.push({ col: c, row: r });
        }
      }
    }
  }

  wrapCol(col) {
    return ((col % this.cols) + this.cols) % this.cols;
  }

  getTile(col, row) {
    if (row < 0 || row >= this.rows) return TILE_TYPE.WALL;
    if (col < 0 || col >= this.cols) {
      if (this.tunnelRows.has(row)) {
        return this.tiles[row][this.wrapCol(col)];
      }
      return TILE_TYPE.WALL;
    }
    return this.tiles[row][col];
  }

  isWall(col, row) {
    return this.getTile(col, row) === TILE_TYPE.WALL;
  }

  isWalkable(col, row) {
    return !this.isWall(col, row);
  }

  isWalkableForPlayer(col, row) {
    const t = this.getTile(col, row);
    return t !== TILE_TYPE.WALL && t !== TILE_TYPE.ENEMY_GATE && t !== TILE_TYPE.ENEMY_SPAWN;
  }

  isTunnelTile(col, row) {
    return this.tunnelRows.has(row) && (col <= 1 || col >= this.cols - 2);
  }

  isHypoxia(col, row) {
    return this.getTile(col, row) === TILE_TYPE.HYPOXIA;
  }

  getTileCenter(col, row) {
    return {
      x: col * this.tileSize + this.tileSize / 2,
      y: row * this.tileSize + this.tileSize / 2
    };
  }

  worldToTile(x, y) {
    const col = this.wrapCol(Math.floor(x / this.tileSize));
    const row = Math.max(0, Math.min(this.rows - 1, Math.floor(y / this.tileSize)));
    return { col, row };
  }

  getValidDirections(col, row) {
    const dirs = [DIRECTION.UP, DIRECTION.DOWN, DIRECTION.LEFT, DIRECTION.RIGHT];
    return dirs.filter((dir) => {
      const vec = DIR_VECTOR[dir];
      return this.isWalkable(col + vec.dx, row + vec.dy);
    });
  }

  findNearestWalkable(targetCol, targetRow) {
    const clampedRow = Math.max(0, Math.min(this.rows - 1, targetRow));
    const clampedCol = Math.max(0, Math.min(this.cols - 1, targetCol));
    if (this.isWalkable(clampedCol, clampedRow)) {
      return { col: clampedCol, row: clampedRow };
    }

    const visited = new Set([`${clampedCol},${clampedRow}`]);
    const queue = [{ col: clampedCol, row: clampedRow }];
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const d of dirs) {
        const nc = cur.col + d.dx;
        const nr = cur.row + d.dy;
        if (nr < 0 || nr >= this.rows || nc < 0 || nc >= this.cols) continue;
        const key = `${nc},${nr}`;
        if (visited.has(key)) continue;
        if (this.isWalkable(nc, nr)) {
          return { col: nc, row: nr };
        }
        visited.add(key);
        queue.push({ col: nc, row: nr });
      }
    }
    return { ...this.playerSpawn };
  }
}

export class LevelManager {
  constructor(levelsConfig, tileSize) {
    this.tileLegend = levelsConfig.tileLegend;
    this.levels = levelsConfig.levels;
    this.tileSize = tileSize;
    this.currentIndex = 0;
  }

  get totalLevels() {
    return this.levels.length;
  }

  getAllLevelSummaries() {
    return this.levels.map((lvl, index) => ({
      index,
      id: lvl.id,
      stageLabel: lvl.stageLabel || `SECTOR ${lvl.id}`,
      name: lvl.name,
      shortDesc: lvl.shortDesc || '',
      isTutorial: Boolean(lvl.isTutorial),
      cols: lvl.layout[0].length,
      rows: lvl.layout.length,
      theme: lvl.theme
    }));
  }

  loadLevel(levelIndex) {
    this.currentIndex = ((levelIndex % this.levels.length) + this.levels.length) % this.levels.length;
    const raw = this.levels[this.currentIndex];
    return new MazeGrid(raw, this.tileLegend, this.tileSize);
  }
}
