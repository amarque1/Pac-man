export class MainMenu {
  constructor(rootElement, { title, subtitle, enemies, onStartTutorial, onOpenLevelSelect, onOpenInfo }) {
    this.root = rootElement;
    this.onStartTutorial = onStartTutorial;
    this.onOpenLevelSelect = onOpenLevelSelect;
    this.onOpenInfo = onOpenInfo;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Portada Principal');

    const coverEnemiesHtml = (enemies || [])
      .map(
        (e, idx) => `
          <span
            class="cover-sprite cover-enemy anim-enemy"
            style="background-image:url('src/assets/sprites/${e.spriteKey}.png'); animation-delay:${idx * 0.14}s;"
            title="${e.name}"
          ></span>
        `
      )
      .join('');

    this.el.innerHTML = `
      <div class="screen-kicker">IJC · CIFOG</div>
      <h1 class="screen-title">${title || 'MACRO-GUARD'}</h1>
      <p class="screen-subtitle">${subtitle || 'MISSIÓ DEL MACRÒFAG · CIÈNCIA EN 8 BITS'}</p>

      <div class="cover-diorama" aria-hidden="true">
        <div class="cover-wall cover-wall-top"></div>
        <div class="cover-hypoxia-patch"></div>

        <div class="cover-stage-row">
          <div class="cover-hero-cluster">
            <span class="cover-sprite cover-player anim-player" title="Macròfag Antitumoral"></span>
            <span class="cover-tag tag-hero">MACRÒFAG</span>
          </div>

          <div class="cover-items-cluster">
            <span class="cover-sprite cover-bit anim-bit" title="Senyal Immunitari"></span>
            <span class="cover-sprite cover-drug anim-drug" title="Fàrmac Epigenètic"></span>
            <span class="cover-sprite cover-bit anim-bit" style="animation-delay:0.25s" title="Senyal Immunitari"></span>
          </div>

          <div class="cover-enemies-cluster">
            <div class="cover-enemies-row">
              ${coverEnemiesHtml}
            </div>
            <span class="cover-tag tag-tumor">AGENTS PROTUMORALS</span>
          </div>
        </div>

        <div class="cover-wall cover-wall-bottom"></div>
      </div>

      <p class="cover-tagline">
        Defensa el teixit humà guiant el <strong>Macròfag</strong>, activa les defenses i usa el
        <strong>Fàrmac Epigenètic</strong> per revertir el tumor.
      </p>

      <div class="start-prompt">PREM ENTER O ESPAI PER COMENÇAR</div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="tutorial">COMENÇAR (TUTORIAL)</button>
        <button type="button" class="pixel-btn" data-action="levels">SELECCIONAR NIVELL</button>
        <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
      </div>
    `;

    this.el.querySelector('[data-action="tutorial"]')?.addEventListener('click', () => {
      this.onStartTutorial?.();
    });
    this.el.querySelector('[data-action="levels"]')?.addEventListener('click', () => {
      this.onOpenLevelSelect?.();
    });
    this.el.querySelector('[data-action="info"]')?.addEventListener('click', () => {
      this.onOpenInfo?.();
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
