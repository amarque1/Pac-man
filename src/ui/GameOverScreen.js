export class GameOverScreen {
  constructor(rootElement, { onRestart, onMainMenu }) {
    this.root = rootElement;
    this.el = document.createElement('section');
    this.el.className = 'arcade-screen danger-theme hidden';
    this.el.setAttribute('aria-label', 'Game Over');

    this.el.innerHTML = `
      <div class="screen-kicker" data-go="badge">DRONE OFFLINE</div>
      <h2 class="screen-title">GAME OVER</h2>
      <div class="stats-grid">
        <div class="stat-cell">
          <span class="stat-cell-label">FINAL SCORE</span>
          <span class="stat-cell-value" data-go="score">00000</span>
        </div>
        <div class="stat-cell">
          <span class="stat-cell-label">HIGH SCORE</span>
          <span class="stat-cell-value" data-go="high">00000</span>
        </div>
        <div class="stat-cell">
          <span class="stat-cell-label">SECTOR REACHED</span>
          <span class="stat-cell-value" data-go="level">01</span>
        </div>
        <div class="stat-cell">
          <span class="stat-cell-label">BITS REMAINING</span>
          <span class="stat-cell-value" data-go="bits">000</span>
        </div>
      </div>
      <div class="start-prompt">PRESS ENTER OR SPACE TO RETRY</div>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="restart">PLAY AGAIN</button>
        <button type="button" class="pixel-btn" data-action="menu">MAIN MENU</button>
      </div>
    `;

    this.badgeEl = this.el.querySelector('[data-go="badge"]');
    this.scoreEl = this.el.querySelector('[data-go="score"]');
    this.highEl = this.el.querySelector('[data-go="high"]');
    this.levelEl = this.el.querySelector('[data-go="level"]');
    this.bitsEl = this.el.querySelector('[data-go="bits"]');

    this.el.querySelector('[data-action="restart"]')?.addEventListener('click', () => onRestart?.());
    this.el.querySelector('[data-action="menu"]')?.addEventListener('click', () => onMainMenu?.());

    this.root.appendChild(this.el);
  }

  show({ score, highScore, levelNumber, remainingCollectibles, isNewHighScore }) {
    if (this.badgeEl) {
      this.badgeEl.textContent = isNewHighScore ? 'NEW HIGH SCORE RECORD!' : 'DRONE OFFLINE';
    }
    if (this.scoreEl) this.scoreEl.textContent = String(score).padStart(5, '0');
    if (this.highEl) this.highEl.textContent = String(highScore).padStart(5, '0');
    if (this.levelEl) this.levelEl.textContent = String(levelNumber).padStart(2, '0');
    if (this.bitsEl) this.bitsEl.textContent = String(remainingCollectibles).padStart(3, '0');
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
