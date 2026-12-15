const ENEMY_DETAIL_HINTS = Object.freeze({
  pursuer: 'Persecutor directe: et segueix pel camí més curt intentant frenar les defenses (immunosupressió).',
  ambusher: 'Emboscador: anticipa la teva direcció per tallar-te el pas com els nous vasos del tumor.',
  patroller: 'Patruller: vigila sectors del teixit i passa a atacar-te quan t’acostes.',
  wanderer: 'Imprevisible: es mou canviant d’objectiu entre cruïlles representant els factors tumorals.'
});

export class MainMenu {
  constructor(rootElement, { title, subtitle, enemies, onStart, onOpenInfo, onStepChange }) {
    this.root = rootElement;
    this.onStart = onStart;
    this.onOpenInfo = onOpenInfo;
    this.onStepChange = onStepChange;
    this.stepIndex = 0;
    this.totalSteps = 4;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Menú Principal');

    const enemyCards = (enemies || [])
      .map(
        (e) => `
          <div class="intro-enemy-card">
            <span
              class="pixel-sprite-lg"
              style="background-image:url('src/assets/sprites/${e.spriteKey}.png'); background-size:96px 48px; background-position:0 0;"
            ></span>
            <div>
              <h4 style="color:${e.accentColor || e.color}">${e.name}</h4>
              <p>${ENEMY_DETAIL_HINTS[e.archetype] || e.roleLabel}</p>
            </div>
          </div>
        `
      )
      .join('');

    this.el.innerHTML = `
      <div class="screen-kicker">IJC · CIFOG · FECYT</div>
      <h1 class="screen-title">${title || 'MACRO-GUARD'}</h1>
      <p class="screen-subtitle">${subtitle || 'MISSIÓ DEL MACRÒFAG · CIÈNCIA EN 8 BITS'}</p>

      <div class="step-indicator" aria-live="polite">
        <span data-step-label>PAS 1 DE 4</span>
        <span class="step-dots" data-step-dots></span>
      </div>

      <!-- PAS 1: MACRÒFAG -->
      <div class="intro-step-panel" data-step-panel="0">
        <div class="intro-hero-card">
          <div class="intro-visual-pair">
            <span
              class="pixel-sprite-xl"
              style="background-image:url('src/assets/sprites/player.png'); background-size:288px 360px; background-position:0 0;"
            ></span>
            <img class="intro-diagram-preview" src="src/assets/diagrams/macrofag.svg" alt="Macròfag antitumoral" />
          </div>
          <h3 class="intro-card-title" style="color:#7dd3fc">1. MACRÒFAG ANTITUMORAL (EL JUGADOR)</h3>
          <p class="intro-card-text">
            Ets un <strong>macròfag vigilant</strong> del sistema immunitari. Recorre els passadissos del teixit amb
            <strong>W A S D</strong> o les <strong>Fletxes</strong>, recull tots els senyals i protegeix el teixit sense caure en mans del tumor.
          </p>
        </div>
      </div>

      <!-- PAS 2: SENYAL IMMUNITARI -->
      <div class="intro-step-panel hidden" data-step-panel="1">
        <div class="intro-hero-card">
          <div class="intro-visual-pair">
            <span
              class="pixel-sprite-xl"
              style="background-image:url('src/assets/sprites/collectibles.png'); background-size:288px 144px; background-position:-72px 0;"
            ></span>
            <img class="intro-diagram-preview" src="src/assets/diagrams/senyal_immunitari.svg" alt="Senyals immunitaris activant limfòcits T" />
          </div>
          <h3 class="intro-card-title" style="color:#fcd34d">2. SENYAL IMMUNITARI (LES BOLETES)</h3>
          <p class="intro-card-text">
            Aquestes boletes daurades representen els <strong>senyals d’activació (citocines)</strong>. En recollir-les, dones la veu d’alarma i actives els limfòcits T per combatre el tumor. Quan les reculls totes, el teixit queda protegit!
          </p>
        </div>
      </div>

      <!-- PAS 3: FÀRMAC EPIGENÈTIC I ZONA D'HIPÒXIA -->
      <div class="intro-step-panel hidden" data-step-panel="2">
        <div class="intro-duo-grid">
          <div class="intro-duo-card">
            <div class="intro-visual-pair">
              <span
                class="pixel-sprite-xl"
                style="background-image:url('src/assets/sprites/collectibles.png'); background-size:288px 144px; background-position:0 -72px;"
              ></span>
            </div>
            <h3 class="intro-card-title" style="color:#34d399">FÀRMAC EPIGENÈTIC</h3>
            <p>
              Reverteix temporalment els agents protumorals al nostre bàndol perquè els puguis neutralitzar (+200 a +1600 pts) i et protegeix contra la hipòxia.
            </p>
          </div>
          <div class="intro-duo-card">
            <div class="intro-visual-pair">
              <span
                class="pixel-sprite-xl"
                style="background-image:url('src/assets/tiles/circuit_tiles.png'); background-size:360px 72px; background-position:-288px 0; background-color:rgba(107,33,168,0.45);"
              ></span>
            </div>
            <h3 class="intro-card-title" style="color:#d8b4fe">ZONA D'HIPÒXIA (O2 BAIX)</h3>
            <p>
              Zones del tumor sense oxigen que alenteixen el Macròfag (halo lila) i donen avantatge als enemics normals. Tria bé quan travessar-les!
            </p>
          </div>
        </div>
      </div>

      <!-- PAS 4: ELS QUATRE ENEMICS -->
      <div class="intro-step-panel hidden" data-step-panel="3">
        <div class="intro-enemies-grid">
          ${enemyCards}
        </div>
        <p class="screen-subtitle">
          Cada nivell comença pausat fins que premis la teva primera direcció. No pots entrar al niu central d’enemics!
        </p>
      </div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn hidden" data-action="prev">← ENRERE</button>
        <button type="button" class="pixel-btn primary" data-action="next">SEGÜENT →</button>
        <button type="button" class="pixel-btn primary hidden" data-action="start">COMENÇAR PARTIDA</button>
        <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
        <button type="button" class="pixel-btn" data-action="skip">SALTAR</button>
      </div>
    `;

    this.stepLabelEl = this.el.querySelector('[data-step-label]');
    this.stepDotsEl = this.el.querySelector('[data-step-dots]');
    this.panels = Array.from(this.el.querySelectorAll('[data-step-panel]'));
    this.prevBtn = this.el.querySelector('[data-action="prev"]');
    this.nextBtn = this.el.querySelector('[data-action="next"]');
    this.startBtn = this.el.querySelector('[data-action="start"]');
    this.skipBtn = this.el.querySelector('[data-action="skip"]');

    this.prevBtn?.addEventListener('click', () => this.prevStep());
    this.nextBtn?.addEventListener('click', () => this.nextStep());
    this.startBtn?.addEventListener('click', () => this.onStart?.());
    this.skipBtn?.addEventListener('click', () => this.onStart?.());
    this.el.querySelector('[data-action="info"]')?.addEventListener('click', () => {
      this.onOpenInfo?.();
    });

    this._renderStep();
    this.root.appendChild(this.el);
  }

  resetStep() {
    this.stepIndex = 0;
    this._renderStep();
  }

  nextStep() {
    if (this.stepIndex + 1 < this.totalSteps) {
      this.stepIndex += 1;
      this._renderStep();
      this.onStepChange?.(this.stepIndex);
    }
  }

  prevStep() {
    if (this.stepIndex > 0) {
      this.stepIndex -= 1;
      this._renderStep();
      this.onStepChange?.(this.stepIndex);
    }
  }

  advanceOrStart() {
    if (this.stepIndex + 1 < this.totalSteps) {
      this.nextStep();
    } else {
      this.onStart?.();
    }
  }

  _renderStep() {
    if (this.stepLabelEl) {
      this.stepLabelEl.textContent = `PAS ${this.stepIndex + 1} DE ${this.totalSteps}`;
    }

    if (this.stepDotsEl) {
      let dots = '';
      for (let i = 0; i < this.totalSteps; i++) {
        const cls = i === this.stepIndex ? 'step-dot active' : i < this.stepIndex ? 'step-dot done' : 'step-dot';
        dots += `<span class="${cls}"></span>`;
      }
      this.stepDotsEl.innerHTML = dots;
    }

    this.panels.forEach((panel, idx) => {
      panel.classList.toggle('hidden', idx !== this.stepIndex);
    });

    const isFirst = this.stepIndex === 0;
    const isLast = this.stepIndex === this.totalSteps - 1;
    this.prevBtn?.classList.toggle('hidden', isFirst);
    this.nextBtn?.classList.toggle('hidden', isLast);
    this.startBtn?.classList.toggle('hidden', !isLast);
    this.skipBtn?.classList.toggle('hidden', isLast);
  }

  show() {
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
