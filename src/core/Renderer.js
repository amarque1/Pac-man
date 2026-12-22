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
    if (this.canvas.parentElement) {
      this.canvas.parentElement.style.setProperty('--stage-ratio', `${width / height}`);
      this.canvas.parentElement.style.aspectRatio = `${width} / ${height}`;
    }
    this.ctx.imageSmoothingEnabled = false;
  }

  render(world) {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = world.maze?.theme?.floorFill || this.config.display.backgroundColor || '#341420';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (world.state === GAME_STATE.INTRO) {
      this._renderIntroBackdrop(ctx, world.introTime || 0);
      return;
    }

    if (!world.maze) return;

    this._renderMaze(ctx, world.maze, world.time || 0);
    this._renderCollectibles(ctx, world.maze, world.collectibles);
    this._renderEnemies(ctx, world.maze, world.enemies);
    this._renderPlayer(ctx, world.maze, world.player, world.time || 0);
    this._renderPopups(ctx, world.scoreSystem?.popups || []);

    if (world.state === GAME_STATE.PLAYING && world.player?.inHypoxia && world.powerTimer <= 0) {
      const pulseAlpha = 0.16 + 0.1 * Math.sin((world.time || 0) * 6);
      ctx.strokeStyle = `rgba(168, 85, 247, ${pulseAlpha.toFixed(2)})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, this.canvas.width - 6, this.canvas.height - 6);
    }

    if (world.waitingForMove && world.state === GAME_STATE.PLAYING) {
      const label = world.respawnGraceTimer > 0 ? 'PAUSA DE SEGURETAT...' : 'MOURE PER COMENCAR!';
      this._drawBanner(ctx, label, '#FCD34D');
    } else if (world.powerTimer > 0 && world.state === GAME_STATE.PLAYING) {
      const secs = Math.ceil(world.powerTimer);
      this.drawPixelText(
        ctx,
        `REPROGRAMACIO ${secs}S`,
        Math.round(this.canvas.width / 2),
        8,
        world.powerTimer <= 2.5 ? '#FB7185' : '#34D399',
        1,
        'center'
      );
    } else if (world.player?.inHypoxia && world.state === GAME_STATE.PLAYING) {
      this.drawPixelText(
        ctx,
        'HIPOXIA! O2 BAIX',
        Math.round(this.canvas.width / 2),
        8,
        '#D8B4FE',
        1,
        'center'
      );
    }
  }

  _renderIntroBackdrop(ctx, t) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = '#2B101B';
    for (let x = 12; x < w; x += 28) {
      for (let y = 12; y < h; y += 28) {
        const dy = Math.round(Math.sin(t * 1.5 + x * 0.04) * 1.5);
        ctx.fillRect(x, y + dy, 2, 2);
      }
    }

    ctx.fillStyle = '#4A1828';
    ctx.fillRect(0, 32, w, 2);
    ctx.fillRect(0, h - 34, w, 2);

    const colImg = this.images.collectibles;
    if (colImg) {
      const bitFrame = Math.floor(t * 4) % 2;
      for (let x = 24; x < w - 20; x += 32) {
        ctx.drawImage(colImg, bitFrame * 24, 0, 24, 24, x, 5, 24, 24);
        ctx.drawImage(colImg, bitFrame * 24, 0, 24, 24, x, h - 29, 24, 24);
      }
    }

    const cycleW = w + 180;
    const leadX = ((t * 84) % cycleW) - 36;
    const playerImg = this.images.player;
    if (playerImg) {
      const pf = Math.floor(t * 9) % 3;
      ctx.drawImage(playerImg, pf * 24, 0, 24, 24, Math.round(leadX), 5, 24, 24);
    }

    const enemyKeys = ['enemy_tracker', 'enemy_interceptor', 'enemy_warden', 'enemy_glitch'];
    enemyKeys.forEach((key, idx) => {
      const img = this.images[key];
      if (!img) return;
      const ef = Math.floor(t * 6 + idx) % 2;
      const ex = Math.round(leadX - 36 - idx * 30);
      ctx.drawImage(img, ef * 24, 0, 24, 24, ex, 5, 24, 24);
    });
  }

  _renderMaze(ctx, maze, time) {
    const ts = maze.tileSize;
    const theme = maze.theme || {};
    const wallFill = theme.wallFill || '#76243D';
    const wallBorder = theme.wallBorder || '#E06B84';
    const wallHighlight = theme.wallHighlight || '#FFC2CF';
    const tileSheet = this.images.tiles;
    const tissueSheet = this.images.tissue;

    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const x = c * ts;
        const y = r * ts;
        const tile = maze.tiles[r][c];

        if (tile === TILE_TYPE.WALL) {
          ctx.fillStyle = wallFill;
          ctx.fillRect(x, y, ts, ts);

          if (tissueSheet) {
            const pat = (c * 3 + r * 5) % 2;
            ctx.drawImage(tissueSheet, pat * 24, 0, 24, 24, x, y, ts, ts);
          }

          ctx.fillStyle = wallBorder;
          if (!maze.isWall(c, r - 1)) ctx.fillRect(x, y, ts, 2);
          if (!maze.isWall(c, r + 1)) ctx.fillRect(x, y + ts - 2, ts, 2);
          if (!maze.isWall(c - 1, r)) ctx.fillRect(x, y, 2, ts);
          if (!maze.isWall(c + 1, r)) ctx.fillRect(x + ts - 2, y, 2, ts);

          ctx.fillStyle = wallHighlight;
          if (!maze.isWall(c, r - 1) && !maze.isWall(c - 1, r)) ctx.fillRect(x, y, 2, 2);
          if (!maze.isWall(c, r - 1) && !maze.isWall(c + 1, r)) ctx.fillRect(x + ts - 2, y, 2, 2);
          if (!maze.isWall(c, r + 1) && !maze.isWall(c - 1, r)) ctx.fillRect(x, y + ts - 2, 2, 2);
          if (!maze.isWall(c, r + 1) && !maze.isWall(c + 1, r)) ctx.fillRect(x + ts - 2, y + ts - 2, 2, 2);
        } else {
          if (tissueSheet) {
            const fPat = 2 + ((c + r) % 2);
            ctx.drawImage(tissueSheet, fPat * 24, 0, 24, 24, x, y, ts, ts);
          }
          if (tileSheet) {
            ctx.drawImage(tileSheet, 0, 0, 24, 24, x, y, ts, ts);
            if (tile === TILE_TYPE.PLAYER_SPAWN) {
              ctx.drawImage(tileSheet, 24, 0, 24, 24, x, y, ts, ts);
            } else if (tile === TILE_TYPE.ENEMY_SPAWN) {
              ctx.drawImage(tileSheet, 48, 0, 24, 24, x, y, ts, ts);
            } else if (tile === TILE_TYPE.ENEMY_GATE) {
              ctx.fillStyle = 'rgba(225, 29, 72, 0.25)';
              ctx.fillRect(x, y + Math.floor(ts / 2) - 3, ts, 6);
              ctx.fillStyle = '#FDA4AF';
              ctx.fillRect(x, y + Math.floor(ts / 2) - 1, ts, 2);
            } else if (tile === TILE_TYPE.HYPOXIA) {
              ctx.fillStyle = Math.floor(time * 3 + c + r) % 2 === 0
                ? 'rgba(107, 33, 168, 0.42)'
                : 'rgba(147, 51, 234, 0.26)';
              ctx.fillRect(x, y, ts, ts);
              ctx.drawImage(tileSheet, 96, 0, 24, 24, x, y, ts, ts);
            } else if (maze.isTunnelTile(c, r) && Math.floor(time * 2) % 2 === 0) {
              ctx.drawImage(tileSheet, 72, 0, 24, 24, x, y, ts, ts);
            }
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
      if (!enemy.activeInLevel) continue;
      const { spriteKey, animator } = enemy.getActiveVisual();
      const img = this.images[spriteKey];
      this._drawWithHorizontalWrap(ctx, maze, enemy.x, enemy.y, ts, (drawX, drawY) => {
        animator.draw(ctx, img, drawX, drawY, ts, ts);
      });
    }
  }

  _renderPlayer(ctx, maze, player, time = 0) {
    if (!player) return;
    if (!player.dying && player.invulnerableTimer > 0) {
      if (Math.floor(player.invulnerableTimer * 12) % 2 === 1) return;
    }

    const img = this.images.player;
    const ts = maze.tileSize;
    this._drawWithHorizontalWrap(ctx, maze, player.x, player.y, ts, (drawX, drawY) => {
      if (!player.dying && player.inHypoxia && !player.powerActive) {
        const ring = 13 + Math.round(Math.sin(time * 8) * 1.5);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(drawX - ring), Math.round(drawY - ring), ring * 2, ring * 2);
      } else if (!player.dying && player.powerActive) {
        const ring = 14 + Math.round(Math.sin(time * 10));
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.8)';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(drawX - ring), Math.round(drawY - ring), ring * 2, ring * 2);
      }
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
    ctx.fillStyle = 'rgba(24, 9, 16, 0.9)';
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
