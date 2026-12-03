import { GAME_STATE, TILE_TYPE } from './GameState.js';

export class Renderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.config = assets.config;
    this.images = assets.images;
    this.fontMetrics = assets.fontMetrics;
    this._tintedFontCache = new Map();

    this.resizeLogical(
      this.config.display.logicalWidth,
      this.config.display.logicalHeight
    );
  }

  resizeLogical(width, height) {
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.ctx.imageSmoothingEnabled = false;
  }

  render(world) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = this.config.display.backgroundColor || '#070913';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (world.state === GAME_STATE.INTRO) {
      this._renderIntroShowcase(ctx, world.introTime || 0);
      return;
    }

    if (!world.maze) return;

    this._renderMaze(ctx, world.maze, world.time || 0);
    this._renderCollectibles(ctx, world.maze, world.collectibles);
    this._renderEnemies(ctx, world.maze, world.enemies);
    this._renderPlayer(ctx, world.maze, world.player);
    this._renderPopups(ctx, world.scoreSystem?.popups || []);

    if (world.readyTimer > 0 && world.state === GAME_STATE.PLAYING) {
      this._drawBanner(ctx, 'SECTOR READY!', '#FFB800');
    } else if (world.powerTimer > 0 && world.state === GAME_STATE.PLAYING) {
      const secs = Math.ceil(world.powerTimer);
      this.drawPixelText(
        ctx,
        `OVERDRIVE ${secs}S`,
        Math.round(this.canvas.width / 2),
        8,
        world.powerTimer <= 2.5 ? '#FF3B5C' : '#2CE8F5',
        1,
        'center'
      );
    }
  }

  _renderIntroShowcase(ctx, t) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Subtle pixel circuit background grid
    ctx.fillStyle = '#0D1530';
    for (let x = 8; x < w; x += 24) {
      for (let y = 8; y < h; y += 24) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Animated neon track strip across top & bottom of backdrop
    ctx.fillStyle = '#142347';
    ctx.fillRect(0, 26, w, 2);
    ctx.fillRect(0, h - 28, w, 2);

    const tileImg = this.images.collectibles;
    if (tileImg) {
      const bitFrame = Math.floor(t * 4) % 2;
      for (let x = 24; x < w - 16; x += 24) {
        ctx.drawImage(tileImg, bitFrame * 16, 0, 16, 16, x, 10, 16, 16);
        ctx.drawImage(tileImg, bitFrame * 16, 0, 16, 16, x, h - 26, 16, 16);
      }
    }

    // Parade of Volt and the 4 Sentinel bots along the top & bottom tracks
    const cycleW = w + 120;
    const leadX = ((t * 72) % cycleW) - 40;
    const playerImg = this.images.player;
    if (playerImg) {
      const pf = Math.floor(t * 10) % 3;
      ctx.drawImage(playerImg, pf * 16, 0, 16, 16, Math.round(leadX), 10, 16, 16);
    }

    const enemyKeys = ['enemy_tracker', 'enemy_interceptor', 'enemy_warden', 'enemy_glitch'];
    enemyKeys.forEach((key, idx) => {
      const img = this.images[key];
      if (!img) return;
      const ef = Math.floor(t * 7 + idx) % 2;
      const ex = Math.round(leadX - 28 - idx * 22);
      ctx.drawImage(img, ef * 16, 0, 16, 16, ex, 10, 16, 16);
    });
  }

  _renderMaze(ctx, maze, time) {
    const ts = maze.tileSize;
    const theme = maze.theme || {};
    const wallFill = theme.wallFill || '#142347';
    const wallBorder = theme.wallBorder || '#2F6BFF';
    const wallHighlight = theme.wallHighlight || '#66A3FF';
    const tileSheet = this.images.tiles;

    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const x = c * ts;
        const y = r * ts;
        const tile = maze.tiles[r][c];

        if (tile === TILE_TYPE.WALL) {
          ctx.fillStyle = wallFill;
          ctx.fillRect(x, y, ts, ts);

          // Inner pixel circuit node on solid wall blocks
          ctx.fillStyle = wallBorder;
          if (!maze.isWall(c, r - 1)) ctx.fillRect(x, y, ts, 2);
          if (!maze.isWall(c, r + 1)) ctx.fillRect(x, y + ts - 2, ts, 2);
          if (!maze.isWall(c - 1, r)) ctx.fillRect(x, y, 2, ts);
          if (!maze.isWall(c + 1, r)) ctx.fillRect(x + ts - 2, y, 2, ts);

          // Crisp corner highlight pixels
          ctx.fillStyle = wallHighlight;
          if (!maze.isWall(c, r - 1) && !maze.isWall(c - 1, r)) {
            ctx.fillRect(x, y, 2, 2);
          }
          if (!maze.isWall(c, r - 1) && !maze.isWall(c + 1, r)) {
            ctx.fillRect(x + ts - 2, y, 2, 2);
          }
          if (!maze.isWall(c, r + 1) && !maze.isWall(c - 1, r)) {
            ctx.fillRect(x, y + ts - 2, 2, 2);
          }
          if (!maze.isWall(c, r + 1) && !maze.isWall(c + 1, r)) {
            ctx.fillRect(x + ts - 2, y + ts - 2, 2, 2);
          }
        } else if (tileSheet) {
          // Floor node
          ctx.drawImage(tileSheet, 0, 0, 16, 16, x, y, ts, ts);
          if (tile === TILE_TYPE.PLAYER_SPAWN) {
            ctx.drawImage(tileSheet, 16, 0, 16, 16, x, y, ts, ts);
          } else if (tile === TILE_TYPE.ENEMY_SPAWN) {
            ctx.drawImage(tileSheet, 32, 0, 16, 16, x, y, ts, ts);
          } else if (maze.isTunnelTile(c, r) && Math.floor(time * 2) % 2 === 0) {
            ctx.drawImage(tileSheet, 48, 0, 16, 16, x, y, ts, ts);
          }
        }
      }
    }
  }

  _renderCollectibles(ctx, maze, collectibleManager) {
    if (!collectibleManager) return;
    const img = this.images.collectibles;
    if (!img) return;
    const ts = maze.tileSize;

    for (const item of collectibleManager.items.values()) {
      if (item.collected) continue;
      const center = maze.getTileCenter(item.col, item.row);
      const animator =
        item.kind === 'power'
          ? collectibleManager.powerAnimator
          : collectibleManager.standardAnimator;
      animator.draw(ctx, img, center.x, center.y, ts, ts);
    }
  }

  _renderEnemies(ctx, maze, enemies) {
    if (!enemies) return;
    const ts = maze.tileSize;
    for (const enemy of enemies) {
      const { spriteKey, animator } = enemy.getActiveVisual();
      const img = this.images[spriteKey];
      this._drawWithHorizontalWrap(ctx, maze, enemy.x, enemy.y, ts, (drawX, drawY) => {
        animator.draw(ctx, img, drawX, drawY, ts, ts);
      });
    }
  }

  _renderPlayer(ctx, maze, player) {
    if (!player) return;
    if (!player.dying && player.invulnerableTimer > 0) {
      if (Math.floor(player.invulnerableTimer * 12) % 2 === 1) return;
    }

    const img = this.images.player;
    const ts = maze.tileSize;
    this._drawWithHorizontalWrap(ctx, maze, player.x, player.y, ts, (drawX, drawY) => {
      player.animator.draw(ctx, img, drawX, drawY, ts, ts);
    });
  }

  _drawWithHorizontalWrap(ctx, maze, x, y, size, drawFn) {
    drawFn(x, y);
    const half = size / 2;
    if (x < half) {
      drawFn(x + maze.widthPx, y);
    } else if (x > maze.widthPx - half) {
      drawFn(x - maze.widthPx, y);
    }
  }

  _renderPopups(ctx, popups) {
    for (const p of popups) {
      this.drawPixelText(ctx, p.text, Math.round(p.x), Math.round(p.y), p.color, 1, 'center');
    }
  }

  _drawBanner(ctx, text, color) {
    const cx = Math.round(this.canvas.width / 2);
    const cy = Math.round(this.canvas.height / 2);
    const padX = 12;
    const textW = text.length * 6;
    ctx.fillStyle = 'rgba(6, 10, 24, 0.88)';
    ctx.fillRect(cx - Math.round(textW / 2) - padX, cy - 10, textW + padX * 2, 20);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - Math.round(textW / 2) - padX, cy - 10, textW + padX * 2, 20);
    this.drawPixelText(ctx, text, cx, cy - 3, color, 1, 'center');
  }

  _getTintedFont(color) {
    if (this._tintedFontCache.has(color)) {
      return this._tintedFontCache.get(color);
    }
    const base = this.images.pixel_font;
    if (!base) return null;
    const off = document.createElement('canvas');
    off.width = base.width;
    off.height = base.height;
    const octx = off.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.drawImage(base, 0, 0);
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = color;
    octx.fillRect(0, 0, off.width, off.height);
    this._tintedFontCache.set(color, off);
    return off;
  }

  drawPixelText(ctx, text, x, y, color = '#FFFFFF', scale = 1, align = 'left') {
    const fontImg = this._getTintedFont(color);
    const fm = this.fontMetrics;
    if (!fontImg || !fm) return;

    const upper = String(text).toUpperCase();
    const cw = fm.cellWidth || 6;
    const ch = fm.cellHeight || 8;
    const totalW = upper.length * cw * scale;

    let startX = x;
    if (align === 'center') startX = Math.round(x - totalW / 2);
    else if (align === 'right') startX = Math.round(x - totalW);

    for (let i = 0; i < upper.length; i++) {
      const idx = fm.charset.indexOf(upper[i]);
      const glyphIndex = idx >= 0 ? idx : 0;
      ctx.drawImage(
        fontImg,
        glyphIndex * cw,
        0,
        cw,
        ch,
        Math.round(startX + i * cw * scale),
        Math.round(y),
        cw * scale,
        ch * scale
      );
    }
  }
}
