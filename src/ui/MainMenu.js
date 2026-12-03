export class MainMenu {
  constructor(rootElement, { title, subtitle, enemies, onStart }) {
    this.root = rootElement;
    this.onStart = onStart;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Main Menu');

    const enemyBadges = (enemies || [])
      .map(
        (e) => `
          <div class="roster-badge">
            <span class="roster-swatch" style="background:${e.color}; box-shadow:0 0 6px ${e.color}"></span>
            <span>${e.name} (${e.archetype.toUpperCase()})</span>
          </div>
        `
      )
      .join('');

    this.el.innerHTML = `
      <div class="screen-kicker">INSERT COIN // READY</div>
      <h1 class="screen-title">${title || 'VOLT RUNNER'}</h1>
      <p class="screen-subtitle">${subtitle || 'NEON CIRCUIT VAULT'} — COLLECT ALL DATA BITS. USE OVERDRIVE CORES TO COUNTER-STRIKE SENTINELS.</p>
      <div class="start-prompt">PRESS ENTER OR SPACE TO START</div>
      <div class="controls-box">
        <div class="control-row"><span class="control-key">W A S D</span><span class="control-desc">MOVE DRONE</span></div>
        <div class="control-row"><span class="control-key">ARROWS</span><span class="control-desc">ALT MOVE</span></div>
        <div class="control-row"><span class="control-key">ESC</span><span class="control-desc">PAUSE</span></div>
        <div class="control-row"><span class="control-key">M</span><span class="control-desc">MUTE SFX</span></div>
      </div>
      <div class="roster-legend">${enemyBadges}</div>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="start">START GAME</button>
      </div>
    `;

    this.el.querySelector('[data-action="start"]')?.addEventListener('click', () => {
      this.onStart?.();
    });

    this.root.appendChild(this.el);
  }

  show() {
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
