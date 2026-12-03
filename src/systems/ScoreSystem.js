export class ScoreSystem {
  constructor(config) {
    this.storageKey = config.storage?.highScoreKey || 'volt_runner_high_score';
    this.enemyBasePoints = config.gameplay?.enemyComboBasePoints || 200;
    this.enemyMultiplier = config.gameplay?.enemyComboMultiplier || 2;
    this.extraLifeScore = config.gameplay?.extraLifeScore || 10000;

    this.score = 0;
    this.highScore = this._loadHighScore();
    this.comboCount = 0;
    this.extraLifeAwarded = false;
    this.popups = [];
  }

  _loadHighScore() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      const val = Number.parseInt(raw, 10);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  _saveHighScore() {
    try {
      localStorage.setItem(this.storageKey, String(this.highScore));
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  reset() {
    this.score = 0;
    this.comboCount = 0;
    this.extraLifeAwarded = false;
    this.popups = [];
  }

  resetPowerCombo() {
    this.comboCount = 0;
  }

  addPoints(points, worldX = null, worldY = null, color = '#FFB800') {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this._saveHighScore();
    }

    if (worldX !== null && worldY !== null) {
      this.popups.push({
        text: `+${points}`,
        x: worldX,
        y: worldY - 6,
        color,
        ttl: 0.85,
        maxTtl: 0.85
      });
    }

    let earnedExtraLife = false;
    if (!this.extraLifeAwarded && this.extraLifeScore > 0 && this.score >= this.extraLifeScore) {
      this.extraLifeAwarded = true;
      earnedExtraLife = true;
    }
    return earnedExtraLife;
  }

  awardEnemyNeutralize(worldX, worldY) {
    const points = this.enemyBasePoints * Math.pow(this.enemyMultiplier, this.comboCount);
    this.comboCount += 1;
    const earnedExtraLife = this.addPoints(points, worldX, worldY, '#2CE8F5');
    return { points, earnedExtraLife };
  }

  updatePopups(dt) {
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.ttl -= dt;
      p.y -= 14 * dt;
      if (p.ttl <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }
}
