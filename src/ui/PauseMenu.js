export class PauseMenu {
  constructor(rootElement, { onResume, onRestart, onOpenInfo, onMainMenu }) {
    this.root = rootElement;
    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Menú de Pausa');

    this.el.innerHTML = `
      <div class="screen-kicker">RESPOSTA IMMUNITÀRIA EN PAUSA</div>
      <h2 class="screen-title">PAUSA</h2>
      <p class="screen-subtitle">PREM ESC O ENTER PER REPRENDRE LA MISSIÓ</p>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="resume">REPRENDRE</button>
        <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
        <button type="button" class="pixel-btn" data-action="restart">REINICIAR</button>
        <button type="button" class="pixel-btn danger" data-action="menu">MENÚ PRINCIPAL</button>
      </div>
    `;

    this.el.querySelector('[data-action="resume"]')?.addEventListener('click', () => onResume?.());
    this.el.querySelector('[data-action="info"]')?.addEventListener('click', () => onOpenInfo?.());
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
