export class PauseMenu {
  constructor(rootElement, { onResume, onRestart, onMainMenu }) {
    this.root = rootElement;
    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Pause Menu');

    this.el.innerHTML = `
      <div class="screen-kicker">SYSTEM SUSPENDED</div>
      <h2 class="screen-title">PAUSED</h2>
      <p class="screen-subtitle">PRESS ESC OR ENTER TO RESUME MISSION</p>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="resume">RESUME</button>
        <button type="button" class="pixel-btn" data-action="restart">RESTART</button>
        <button type="button" class="pixel-btn danger" data-action="menu">MAIN MENU</button>
      </div>
    `;

    this.el.querySelector('[data-action="resume"]')?.addEventListener('click', () => onResume?.());
    this.el.querySelector('[data-action="restart"]')?.addEventListener('click', () => onRestart?.());
    this.el.querySelector('[data-action="menu"]')?.addEventListener('click', () => onMainMenu?.());

    this.root.appendChild(this.el);
  }

  show() {
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
