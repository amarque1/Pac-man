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
    this.view = 'cover'; // 'cover' | 'tutorial'
    this.stepIndex = 0;
    this.totalSteps = 4;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen hidden';
    this.el.setAttribute('aria-label', 'Portada i Menú Principal');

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

      <!-- PORTADA VISUAL REPRESENTATIVA -->
      <div class="cover-view" data-cover-view>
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
          <button type="button" class="pixel-btn primary" data-action="enter-guide">COMENÇAR</button>
          <button type="button" class="pixel-btn" data-action="play-direct">JUGAR DIRECTE</button>
          <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
        </div>
      </div>

      <!-- BRÍFING GUIAT EN 4 PASSOS -->
      <div class="tutorial-view hidden" data-tutorial-view>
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
          <button type="button" class="pixel-btn" data-action="back-cover">← PORTADA</button>
          <button type="button" class="pixel-btn hidden" data-action="prev">← ENRERE</button>
          <button type="button" class="pixel-btn primary" data-action="next">SEGÜENT →</button>
          <button type="button" class="pixel-btn primary hidden" data-action="start">COMENÇAR PARTIDA</button>
          <button type="button" class="pixel-btn" data-action="info">INFORMA'T</button>
          <button type="button" class="pixel-btn" data-action="skip">SALTAR</button>
        </div>
      </div>
    `;

    this.coverViewEl = this.el.querySelector('[data-cover-view]');
    this.tutorialViewEl = this.el.querySelector('[data-tutorial-view]');
    this.stepLabelEl = this.el.querySelector('[data-step-label]');
    this.stepDotsEl = this.el.querySelector('[data-step-dots]');
    this.panels = Array.from(this.el.querySelectorAll('[data-step-panel]'));

    this.backCoverBtn = this.el.querySelector('[data-action="back-cover"]');
    this.prevBtn = this.el.querySelector('[data-action="prev"]');
    this.nextBtn = this.el.querySelector('[data-action="next"]');
    this.startBtn = this.el.querySelector('[data-action="start"]');
    this.skipBtn = this.el.querySelector('[data-action="skip"]');

    this.el.querySelector('[data-action="enter-guide"]')?.addEventListener('click', () => this.openTutorial());
    this.el.querySelector('[data-action="play-direct"]')?.addEventListener('click', () => this.onStart?.());
    this.backCoverBtn?.addEventListener('click', () => this.showCover(true));
    this.prevBtn?.addEventListener('click', () => this.prevStep());
    this.nextBtn?.addEventListener('click', () => this.nextStep());
    this.startBtn?.addEventListener('click', () => this.onStart?.());
    this.skipBtn?.addEventListener('click', () => this.onStart?.());
    this.el.querySelectorAll('[data-action="info"]').forEach((btn) => {
      btn.addEventListener('click', () => this.onOpenInfo?.());
    });

    this._renderView();
    this.root.appendChild(this.el);
  }

  showCover(notify = false) {
    this.view = 'cover';
    this.stepIndex = 0;
    this._renderView();
    if (notify) this.onStepChange?.('cover');
  }

  openTutorial() {
    this.view = 'tutorial';
    this.stepIndex = 0;
    this._renderView();
    this.onStepChange?.(0);
  }

  resetStep() {
    this.showCover(false);
  }

  nextStep() {
    if (this.stepIndex + 1 < this.totalSteps) {
      this.stepIndex += 1;
      this._renderView();
      this.onStepChange?.(this.stepIndex);
    }
  }

  prevStep() {
    if (this.stepIndex > 0) {
      this.stepIndex -= 1;
      this._renderView();
      this.onStepChange?.(this.stepIndex);
    }
  }

  advanceOrStart() {
    if (this.view === 'cover') {
      this.openTutorial();
    } else if (this.stepIndex + 1 < this.totalSteps) {
      this.nextStep();
    } else {
      this.onStart?.();
    }
  }

  _renderView() {
    const isCover = this.view === 'cover';
    this.coverViewEl?.classList.toggle('hidden', !isCover);
    this.tutorialViewEl?.classList.toggle('hidden', isCover);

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
    this.backCoverBtn?.classList.toggle('hidden', !isFirst);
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
