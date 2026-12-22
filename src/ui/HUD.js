export class HUD {
  constructor(rootElement, { onPauseClick, onMuteClick } = {}) {
    this.root = rootElement;
    this.onPauseClick = onPauseClick;
    this.onMuteClick = onMuteClick;

    this._renderSkeleton();
    this.scoreEl = this.root.querySelector('[data-hud="score"]');
    this.highEl = this.root.querySelector('[data-hud="high"]');
    this.levelEl = this.root.querySelector('[data-hud="level"]');
    this.bitsEl = this.root.querySelector('[data-hud="bits"]');
    this.livesEl = this.root.querySelector('[data-hud="lives"]');
    this.pauseBtn = this.root.querySelector('[data-hud-btn="pause"]');
    this.muteBtn = this.root.querySelector('[data-hud-btn="mute"]');

    this.pauseBtn?.addEventListener('click', () => this.onPauseClick?.());
    this.muteBtn?.addEventListener('click', () => this.onMuteClick?.());
  }

  _renderSkeleton() {
    this.root.innerHTML = `
      <div class="hud-stat">
        <span class="hud-label">PUNTS</span>
        <span class="hud-value accent-gold" data-hud="score">00000</span>
      </div>
      <div class="hud-stat">
        <span class="hud-label">RÈCORD</span>
        <span class="hud-value" data-hud="high">00000</span>
      </div>
      <div class="hud-stat">
        <span class="hud-label">TEIXIT</span>
        <span class="hud-value accent-cyan" data-hud="level">01</span>
      </div>
      <div class="hud-stat">
        <span class="hud-label">SENYALS</span>
        <span class="hud-value" data-hud="bits">000</span>
      </div>
      <div class="hud-stat">
        <span class="hud-label">DEFENSES</span>
        <div class="hud-lives" data-hud="lives" aria-label="Defenses restants"></div>
      </div>
      <div class="hud-controls">
        <button type="button" class="pixel-btn" data-hud-btn="pause" title="Pausa (ESC)">PAUSA</button>
        <button type="button" class="pixel-btn" data-hud-btn="mute" title="Àudio (M)">SO ON</button>
      </div>
    `;
  }

  update({ score, highScore, levelNumber, isTutorial, remainingCollectibles, lives, maxLives, isPaused, isPlaying, isMuted }) {
    if (this.scoreEl) this.scoreEl.textContent = String(score).padStart(5, '0');
    if (this.highEl) this.highEl.textContent = String(highScore).padStart(5, '0');
    if (this.levelEl) this.levelEl.textContent = isTutorial ? 'TUT' : String(levelNumber).padStart(2, '0');
    if (this.bitsEl) this.bitsEl.textContent = String(remainingCollectibles).padStart(3, '0');

    if (this.livesEl) {
      const slots = Math.max(lives, Math.min(maxLives || 3, 3));
      let html = '';
      for (let i = 0; i < slots; i++) {
        const cls = i < lives ? 'life-pip' : 'life-pip lost';
        html += `<span class="${cls}"></span>`;
      }
      this.livesEl.innerHTML = html;
    }

    if (this.pauseBtn) {
      this.pauseBtn.disabled = !isPlaying && !isPaused;
      this.pauseBtn.textContent = isPaused ? 'REPRENDRE' : 'PAUSA';
    }
    if (this.muteBtn) {
      this.muteBtn.textContent = isMuted ? 'SO OFF' : 'SO ON';
    }
  }
}
