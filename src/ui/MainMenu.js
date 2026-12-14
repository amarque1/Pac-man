const ENEMY_BEHAVIOR_HINTS = Object.freeze({
  pursuer: 'Et persegueix pel camí més curt.',
  ambusher: 'Intenta tallar-te el pas per davant.',
  patroller: 'Patrulla zones i ataca si t’acostes.',
  wanderer: 'S’escampa de forma imprevisible.'
});

export class MainMenu {
  constructor(rootElement, { title, subtitle, enemies, onStart, onOpenInfo }) {
    this.root = rootElement;
    this.onStart = onStart;
    this.onOpenInfo = onOpenInfo;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Menú Principal');

    const enemyCards = (enemies || [])
      .map(
        (e) => `
          <div class="guide-card">
            <span class="guide-sprite" style="background-image:url('src/assets/sprites/${e.spriteKey}.png'); background-position:0 0;"></span>
            <div class="guide-info">
              <span class="guide-name" style="color:${e.accentColor || e.color}">${e.name}</span>
              <span class="guide-desc">${ENEMY_BEHAVIOR_HINTS[e.archetype] || e.roleLabel}</span>
            </div>
          </div>
        `
      )
      .join('');

    this.el.innerHTML = `
      <div class="screen-kicker">IJC · CIFOG · FECYT</div>
      <h1 class="screen-title">${title || 'MACRO-GUARD'}</h1>
      <p class="screen-subtitle">${subtitle || 'MISSIÓ MACRÒFAG · CIÈNCIA EN 8 BITS'}</p>

      <div class="field-guide" aria-label="Guia visual dels elements">
        <div class="guide-card">
          <span class="guide-sprite" style="background-image:url('src/assets/sprites/player.png'); background-position:0 0;"></span>
          <div class="guide-info">
            <span class="guide-name" style="color:#7dd3fc">MACRÒFAG (TU)</span>
            <span class="guide-desc">Recull tots els senyals per protegir el teixit.</span>
          </div>
        </div>
        <div class="guide-card">
          <span class="guide-sprite" style="background-image:url('src/assets/sprites/collectibles.png'); background-position:0 -24px;"></span>
          <div class="guide-info">
            <span class="guide-name" style="color:#34d399">FÀRMAC EPIGENÈTIC</span>
            <span class="guide-desc">Reverteix els enemics perquè els puguis neutralitzar!</span>
          </div>
        </div>
        <div class="guide-card">
          <span class="guide-sprite" style="background-image:url('src/assets/sprites/collectibles.png'); background-position:-24px 0;"></span>
          <div class="guide-info">
            <span class="guide-name" style="color:#fcd34d">SENYAL IMMUNITARI</span>
            <span class="guide-desc">Activa la defensa (+10 pts). Neteja’ls tots!</span>
          </div>
        </div>
        <div class="guide-card">
          <span class="guide-sprite" style="background-image:url('src/assets/tiles/circuit_tiles.png'); background-position:-96px 0; background-color:rgba(107,33,168,0.4);"></span>
          <div class="guide-info">
            <span class="guide-name" style="color:#d8b4fe">ZONA D’HIPÒXIA (O2 BAIX)</span>
            <span class="guide-desc">Alenteix el macròfag i accelera el tumor.</span>
          </div>
        </div>
        ${enemyCards}
      </div>

      <div class="controls-bar">
        <span class="control-chip"><span class="control-key">WASD / FLETXES</span><span class="control-desc">Moure</span></span>
        <span class="control-chip"><span class="control-key">ESC</span><span class="control-desc">Pausa</span></span>
        <span class="control-chip"><span class="control-key">M</span><span class="control-desc">Àudio</span></span>
      </div>

      <div class="start-prompt">PREM ENTER O ESPAI PER COMENÇAR</div>
      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="start">COMENÇAR PARTIDA</button>
        <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
      </div>
    `;

    this.el.querySelector('[data-action="start"]')?.addEventListener('click', () => {
      this.onStart?.();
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
