export class LevelSelectScreen {
  constructor(rootElement, { levels, onSelectLevel, onBack }) {
    this.root = rootElement;
    this.onSelectLevel = onSelectLevel;
    this.onBack = onBack;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen level-select-screen hidden';
    this.el.setAttribute('aria-label', 'Selecció de nivells');

    const cardsHtml = (levels || [])
      .map(
        (lvl) => `
          <button
            type="button"
            class="level-card"
            data-level-index="${lvl.index}"
            style="--lvl-wall:${lvl.theme?.wallFill || '#76243D'}; --lvl-border:${lvl.theme?.wallBorder || '#E06B84'}; --lvl-floor:${lvl.theme?.floorFill || '#341420'};"
          >
            <div class="level-card-swatch" aria-hidden="true">
              <span class="swatch-wall"></span>
              <span class="swatch-floor"></span>
            </div>
            <div class="level-card-body">
              <span class="level-card-kicker">${lvl.stageLabel} · ${lvl.cols}x${lvl.rows}</span>
              <strong class="level-card-title">${lvl.name}</strong>
              <span class="level-card-desc">${lvl.shortDesc}</span>
            </div>
          </button>
        `
      )
      .join('');

    this.el.innerHTML = `
      <div class="screen-kicker">ETAPES DEL TEIXIT I DEL CÀNCER</div>
      <h2 class="screen-title">SELECCIONA NIVELL</h2>
      <p class="screen-subtitle-lg">Tria començar pel Tutorial narratiu o salta directament a qualsevol etapa del teixit.</p>

      <div class="level-cards-grid">
        ${cardsHtml}
      </div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn" data-action="back">← PORTADA</button>
      </div>
    `;

    this.el.querySelectorAll('[data-level-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-level-index'), 10);
        this.onSelectLevel?.(idx);
      });
    });

    this.el.querySelector('[data-action="back"]')?.addEventListener('click', () => {
      this.onBack?.();
    });

    this.root.appendChild(this.el);
  }

  show() {
    this.el.scrollTop = 0;
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
