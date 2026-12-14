export class LevelCompleteScreen {
  constructor(rootElement, { onNextLevel }) {
    this.root = rootElement;
    this.el = document.createElement('section');
    this.el.className = 'arcade-screen victory-theme hidden';
    this.el.setAttribute('aria-label', 'Teixit Protegit');

    this.el.innerHTML = `
      <div class="screen-kicker">TOTS ELS SENYALS ACTIVATS</div>
      <h2 class="screen-title">TEIXIT PROTEGIT!</h2>
      <p class="screen-subtitle" data-lc="sector-name">SECTOR 01</p>
      <div class="science-box" data-lc="science-box">
        <span class="science-box-title" data-lc="science-title">CÀPSULA CIENTÍFICA IJC</span>
        <span class="science-box-fact" data-lc="science-fact"></span>
      </div>
      <div class="stats-grid">
        <div class="stat-cell">
          <span class="stat-cell-label">PUNTS ACTUALS</span>
          <span class="stat-cell-value" data-lc="score">00000</span>
        </div>
        <div class="stat-cell">
          <span class="stat-cell-label">SEGÜENT TEIXIT</span>
          <span class="stat-cell-value" data-lc="next-level">02</span>
        </div>
      </div>
      <div class="start-prompt">PREM ENTER O ESPAI PER CONTINUAR</div>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="next">SEGÜENT TEIXIT</button>
      </div>
    `;

    this.sectorNameEl = this.el.querySelector('[data-lc="sector-name"]');
    this.scienceBoxEl = this.el.querySelector('[data-lc="science-box"]');
    this.scienceTitleEl = this.el.querySelector('[data-lc="science-title"]');
    this.scienceFactEl = this.el.querySelector('[data-lc="science-fact"]');
    this.scoreEl = this.el.querySelector('[data-lc="score"]');
    this.nextLevelEl = this.el.querySelector('[data-lc="next-level"]');
    this.el.querySelector('[data-action="next"]')?.addEventListener('click', () => onNextLevel?.());

    this.root.appendChild(this.el);
  }

  show({ levelName, scienceTitle, scienceFact, score, nextLevelNumber }) {
    if (this.sectorNameEl) this.sectorNameEl.textContent = levelName || '';
    if (this.scienceTitleEl) this.scienceTitleEl.textContent = scienceTitle || 'CÀPSULA CIENTÍFICA IJC';
    if (this.scienceFactEl) this.scienceFactEl.textContent = scienceFact || '';
    if (this.scienceBoxEl) {
      this.scienceBoxEl.style.display = scienceFact ? 'flex' : 'none';
    }
    if (this.scoreEl) this.scoreEl.textContent = String(score).padStart(5, '0');
    if (this.nextLevelEl) this.nextLevelEl.textContent = String(nextLevelNumber).padStart(2, '0');
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
