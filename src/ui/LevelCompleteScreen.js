export class LevelCompleteScreen {
  constructor(rootElement, { onNextLevel }) {
    this.root = rootElement;
    this.el = document.createElement('section');
    this.el.className = 'arcade-screen victory-theme hidden';
    this.el.setAttribute('aria-label', 'Level Complete');

    this.el.innerHTML = `
      <div class="screen-kicker">ALL DATA BITS SECURED</div>
      <h2 class="screen-title">SECTOR CLEARED</h2>
      <p class="screen-subtitle" data-lc="sector-name">SECTOR 01</p>
      <div class="stats-grid">
        <div class="stat-cell">
          <span class="stat-cell-label">CURRENT SCORE</span>
          <span class="stat-cell-value" data-lc="score">00000</span>
        </div>
        <div class="stat-cell">
          <span class="stat-cell-label">NEXT SECTOR</span>
          <span class="stat-cell-value" data-lc="next-level">02</span>
        </div>
      </div>
      <div class="start-prompt">PRESS ENTER OR SPACE TO CONTINUE</div>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="next">NEXT SECTOR</button>
      </div>
    `;

    this.sectorNameEl = this.el.querySelector('[data-lc="sector-name"]');
    this.scoreEl = this.el.querySelector('[data-lc="score"]');
    this.nextLevelEl = this.el.querySelector('[data-lc="next-level"]');
    this.el.querySelector('[data-action="next"]')?.addEventListener('click', () => onNextLevel?.());

    this.root.appendChild(this.el);
  }

  show({ levelName, score, nextLevelNumber }) {
    if (this.sectorNameEl) this.sectorNameEl.textContent = levelName || '';
    if (this.scoreEl) this.scoreEl.textContent = String(score).padStart(5, '0');
    if (this.nextLevelEl) this.nextLevelEl.textContent = String(nextLevelNumber).padStart(2, '0');
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
