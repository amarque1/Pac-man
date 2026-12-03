export class SpriteAnimator {
  constructor(spriteDef, initialAnim = null) {
    this.spriteDef = spriteDef;
    this.animations = spriteDef.animations || {};
    this.frameWidth = spriteDef.frameWidth || 16;
    this.frameHeight = spriteDef.frameHeight || 16;
    const keys = Object.keys(this.animations);
    this.currentAnim = initialAnim && this.animations[initialAnim] ? initialAnim : (keys[0] || null);
    this.frameIndex = 0;
    this.timer = 0;
    this.finished = false;
  }

  play(animName, reset = false) {
    if (!this.animations[animName]) return;
    if (this.currentAnim !== animName || reset) {
      this.currentAnim = animName;
      this.frameIndex = 0;
      this.timer = 0;
      this.finished = false;
    }
  }

  update(dt) {
    const anim = this.animations[this.currentAnim];
    if (!anim || anim.frames <= 1) return;

    const frameDuration = 1 / (anim.fps || 8);
    this.timer += dt;
    while (this.timer >= frameDuration) {
      this.timer -= frameDuration;
      if (this.frameIndex + 1 < anim.frames) {
        this.frameIndex += 1;
      } else if (anim.loop !== false) {
        this.frameIndex = 0;
      } else {
        this.finished = true;
      }
    }
  }

  getFrameRect() {
    const anim = this.animations[this.currentAnim] || { row: 0 };
    return {
      sx: this.frameIndex * this.frameWidth,
      sy: (anim.row || 0) * this.frameHeight,
      sw: this.frameWidth,
      sh: this.frameHeight
    };
  }

  draw(ctx, image, centerX, centerY, drawW = this.frameWidth, drawH = this.frameHeight) {
    if (!image) return;
    const { sx, sy, sw, sh } = this.getFrameRect();
    const dx = Math.round(centerX - drawW / 2);
    const dy = Math.round(centerY - drawH / 2);
    ctx.drawImage(image, sx, sy, sw, sh, dx, dy, drawW, drawH);
  }
}
