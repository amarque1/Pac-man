const ELEMENT_GUIDES = [
  {
    short: 'Macròfag',
    name: 'MACRÒFAG ANTITUMORAL (EL JUGADOR)',
    color: '#7dd3fc',
    spriteSrc: 'src/assets/sprites/player.png',
    spriteSize: '288px 360px',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/macrofag.svg',
    diagramAlt: 'Esquema del macròfag antitumoral detectant una cèl·lula tumoral',
    bodyRole:
      'Dins del cos humà, el macròfag és una cèl·lula defensiva de primera línia. En estat antitumoral patrulla els teixits, fagocita restes i patògens, detecta cèl·lules tumorals i dóna la veu d’alarma perquè els limfòcits T les destrueixin.',
    gameEffect:
      'Al joc és el personatge que controles amb WASD o les Fletxes per recollir tots els senyals del teixit.'
  },
  {
    short: 'Senyal',
    name: 'SENYAL IMMUNITARI (CITOCINES)',
    color: '#fcd34d',
    spriteSrc: 'src/assets/sprites/collectibles.png',
    spriteSize: '288px 144px',
    spritePos: '-72px 0',
    diagramSrc: 'src/assets/diagrams/senyal_immunitari.svg',
    diagramAlt: 'Esquema de senyals immunitaris activant un limfòcit T CD8',
    bodyRole:
      'Els macròfags es comuniquen alliberant senyals químics (citocines). Aquests missatges coordinen els limfòcits T CD4 i activen els T CD8 perquè alliberin perforines i granzimes sobre les cèl·lules tumorals.',
    gameEffect:
      'Són les boletes daurades (+10 pts). Recollir-les totes completa la resposta defensiva i obre la següent etapa.'
  },
  {
    short: 'Fàrmac',
    name: 'FÀRMAC EPIGENÈTIC + IMMUNOTERÀPIA',
    color: '#34d399',
    spriteSrc: 'src/assets/sprites/collectibles.png',
    spriteSize: '288px 144px',
    spritePos: '0 -72px',
    diagramSrc: 'src/assets/diagrams/farmac_epigenetic.svg',
    diagramAlt: 'Esquema d’un fàrmac epigenètic revertint un macròfag protumoral',
    bodyRole:
      'La reprogramació dels macròfags dins del tumor és epigenètica i reversible: no altera l’ADN, sinó quins gens estan encesos o apagats. Un fàrmac epigenètic combinat amb immunoteràpia recupera la funció antitumoral.',
    gameEffect:
      'Aquesta càpsula (+50 pts) fa vulnerables els enemics perquè els puguis revertir (+200 a +1600 pts) i anul·la la hipòxia.'
  },
  {
    short: 'Hipòxia',
    name: "ZONA D'HIPÒXIA (O2 BAIX)",
    color: '#d8b4fe',
    spriteSrc: 'src/assets/tiles/circuit_tiles.png',
    spriteSize: '360px 72px',
    spritePos: '-288px 0',
    spriteBg: 'rgba(107,33,168,0.45)',
    diagramSrc: 'src/assets/diagrams/hipoxia.svg',
    diagramAlt: "Esquema d'una zona amb falta d'oxigen debilitant el macròfag",
    bodyRole:
      'Els tumors creixen tan de pressa que es queden sense prou oxigen (hipòxia). Aquest microambient debilita les defenses sanes i empeny els macròfags cap al bàndol protumoral.',
    gameEffect:
      'Les rajoles liles alenteixen el Macròfag (halo lila) mentre acceleren lleugerament els agents normals.'
  },
  {
    short: 'Supressor',
    name: 'IMMUNO-SUPRESSOR (PERSECUTOR)',
    color: '#fda4af',
    spriteSrc: 'src/assets/sprites/enemy_tracker.png',
    spriteSize: '144px 72px',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/immuno_supressor.svg',
    diagramAlt: 'Esquema de la immunosupressió frenant els limfòcits T',
    bodyRole:
      'Quan el tumor pren el control dels macròfags, aquests atenuen la inflamació i frenen activament els limfòcits T perquè no ataquin les cèl·lules malignes (immunosupressió).',
    gameEffect:
      'Et persegueix pel camí més curt (cerca A*) per bloquejar directament la teva vigilància.'
  },
  {
    short: 'Angiogènesi',
    name: 'ANGIOGÈNESI (EMBOSCADOR)',
    color: '#fecdd3',
    spriteSrc: 'src/assets/sprites/enemy_interceptor.png',
    spriteSize: '144px 72px',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/angiogenesi.svg',
    diagramAlt: 'Esquema de nous vasos sanguinis alimentant el tumor',
    bodyRole:
      'El tumor aprofita la capacitat reparadora dels macròfags per generar nous vasos sanguinis (angiogènesi) que li porten oxigen i nutrients perquè pugui créixer.',
    gameEffect:
      'S’avança a la teva direcció per tallar-te el pas com una xarxa de nous vasos.'
  },
  {
    short: 'Cèl. Metastàtica',
    name: 'CÈL·LULA METASTÀTICA (DISSEMINADORA)',
    color: '#fde68a',
    spriteSrc: 'src/assets/sprites/enemy_warden.png',
    spriteSize: '144px 72px',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/metastasi.svg',
    diagramAlt: 'Esquema de cèl·lules metastàtiques envaint el teixit circumdant',
    bodyRole:
      'Són cèl·lules tumorals invasives que travessen les barreres sanes i viatgen ràpidament pels vasos sanguinis o limfàtics per colonitzar altres punts del cos (metàstasi).',
    gameEffect:
      'És l’agent més ràpid del mapa: es mou d’una punta a l’altra entre cruïlles de forma impredictible.'
  },
  {
    short: 'M. Protumoral',
    name: 'MACRÒFAG PROTUMORAL (PATRULLER)',
    color: '#e9d5ff',
    spriteSrc: 'src/assets/sprites/enemy_glitch.png',
    spriteSize: '144px 72px',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/macrofag_protumoral.svg',
    diagramAlt: 'Esquema d’un macròfag reprogramat pel tumor cap al bàndol protumoral',
    bodyRole:
      'És el protagonista de la recerca: una defensa nostra que el tumor ha reprogramat epigenèticament perquè patrulli el teixit a favor seu. Amb el Fàrmac Epigenètic es pot revertir!',
    gameEffect:
      'Patrulla pels quatre sectors del teixit i passa a atacar-te activament quan entres al seu radi.'
  }
];

export class InfoScreen {
  constructor(rootElement, { onClose }) {
    this.root = rootElement;
    this.onClose = onClose;
    this.activeTab = 'general'; // 'general' | 'elements' | 'cases'
    this.elementIndex = 0;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen info-screen hidden';
    this.el.setAttribute('aria-label', "Informa't — Ciència real i referències");

    const pillButtons = ELEMENT_GUIDES.map(
      (item, idx) => `<button type="button" class="pixel-btn mini-pill" data-el-idx="${idx}">${idx + 1}. ${item.short}</button>`
    ).join('');

    this.el.innerHTML = `
      <div class="screen-kicker">DIVULGACIÓ CIENTÍFICA · IJC &amp; CIFOG</div>
      <h2 class="screen-title">INFORMA'T</h2>

      <div class="info-tabs" role="tablist">
        <button type="button" class="pixel-btn" data-tab="general">VISIÓ GENERAL</button>
        <button type="button" class="pixel-btn" data-tab="elements">ELEMENTS (8)</button>
        <button type="button" class="pixel-btn" data-tab="cases">CASOS REALS I CRÈDITS</button>
      </div>

      <!-- TAB 1: VISIÓ GENERAL -->
      <div class="info-tab-panel" data-tab-panel="general">
        <article class="info-card-lg">
          <h3>1. EL SISTEMA IMMUNITARI I ELS MACRÒFAGS</h3>
          <p>
            Les nostres defenses no només combaten virus i bacteris externs: també vigilen les nostres pròpies cèl·lules cada dia.
            Els <strong>limfòcits B</strong> produeixen anticossos, els <strong>T CD4</strong> coordinen l’atac, els <strong>T CD8</strong> destrueixen cèl·lules tumorals amb perforines i granzimes, i els <strong>macròfags</strong> fagociten amenaces i donen l’alarma.
          </p>
        </article>

        <article class="info-card-lg">
          <h3>2. MACRÒFAGS QUE CANVIEN DE BÀNDOL</h3>
          <p>
            La manca d’oxigen (<strong>hipòxia</strong>) i els factors de creixement del tumor reprogramen els macròfags <em>antitumorals</em> cap al bàndol <strong>protumoral</strong>.
            Així passen a afavorir la <strong>immunosupressió</strong>, la creació de vasos sanguinis (<strong>angiogènesi</strong>) i la <strong>metàstasi</strong>.
          </p>
        </article>

        <article class="info-card-lg accent-green-card">
          <h3>3. LA REVERSIBILITAT EPIGENÈTICA I ELS 4 AGENTS</h3>
          <p>
            A diferència d’una mutació a l’ADN, els interruptors epigenètics es poden revertir amb <strong>fàrmacs epigenètics</strong> i <strong>immunoteràpia</strong>.
            Al joc veuràs cada efecte real reflectit al moviment: <strong>Immuno-Supressor</strong> (persegueix), <strong>Angiogènesi</strong> (embosca), <strong>Cèl·lula Metastàtica</strong> (ràpida i disseminadora) i <strong>Macròfag Protumoral</strong> (patrulla el teixit).
          </p>
        </article>
      </div>

      <!-- TAB 2: FITXES DETALLADES DELS 8 ELEMENTS -->
      <div class="info-tab-panel hidden" data-tab-panel="elements">
        <div class="element-pills-row">
          ${pillButtons}
        </div>

        <article class="element-showcase-card" data-element-showcase></article>

        <div class="element-nav-row">
          <button type="button" class="pixel-btn" data-el-nav="prev">← ANTERIOR</button>
          <span class="element-counter" data-el-counter>1 / 8</span>
          <button type="button" class="pixel-btn primary" data-el-nav="next">SEGÜENT →</button>
        </div>
      </div>

      <!-- TAB 3: CASOS REALS I CRÈDITS -->
      <div class="info-tab-panel hidden" data-tab-panel="cases">
        <article class="info-card-lg">
          <h3>LEUCÈMIA MIELOIDE AGUDA (LMA) I EPIGENÈTICA</h3>
          <p>
            La <strong>LMA</strong> representa el 25% de totes les leucèmies en adults (edat mitjana de diagnòstic: 65 anys), i en pacients grans amb recaiguda la supervivència als 5 anys és només del 10%.
            És un càncer amb un component epigenètic molt elevat (mutacions en enzims com <code>TET</code> i <code>DNMT</code> que regulen la metilació de l’ADN).
          </p>
        </article>

        <article class="info-card-lg">
          <h3>TERÀPIES DE PRECISIÓ (CAR-T I CRISPR/dCas9)</h3>
          <p>
            Els tractaments clàssics com els agents hipometilants poden danyar tant cèl·lules tumorals com sanes.
            Per això, laboratoris com el de l’IJC investiguen teràpies dirigides (com la immunoteràpia <strong>CAR-T</strong> i editors epigenètics <strong>CRISPR/dCas9</strong> amb ARN guia) per actuar només sobre les regions alterades.
          </p>
        </article>

        <article class="info-card-lg accent-green-card">
          <h3>REFERÈNCIES DEL PROJECTE</h3>
          <p>
            • <strong>Projecte:</strong> <em>Ciència en 8 bits</em> (setembre 2026 – setembre 2027).<br />
            • <strong>Recerca científica:</strong> <em>Institut de Recerca contra la Leucèmia Josep Carreras (IJC)</em> — Badalona (centre Severo Ochoa i AECC). Basat en les ponències de <strong>Javier Rodríguez Ubreva</strong> i <strong>Claudia Fontanet Tomàs</strong> (ECH Lab).<br />
            • <strong>Desenvolupament:</strong> Conveni educatiu amb <strong>CIFOG</strong> (Cicles Formatius, Girona).
          </p>
        </article>
      </div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="close">TORNAR</button>
      </div>
    `;

    this.tabBtns = Array.from(this.el.querySelectorAll('[data-tab]'));
    this.tabPanels = Array.from(this.el.querySelectorAll('[data-tab-panel]'));
    this.pillBtns = Array.from(this.el.querySelectorAll('[data-el-idx]'));
    this.showcaseEl = this.el.querySelector('[data-element-showcase]');
    this.counterEl = this.el.querySelector('[data-el-counter]');

    this.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.getAttribute('data-tab');
        this._render();
      });
    });

    this.pillBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.elementIndex = Number.parseInt(btn.getAttribute('data-el-idx'), 10);
        this._renderElementCard();
      });
    });

    this.el.querySelector('[data-el-nav="prev"]')?.addEventListener('click', () => {
      this.elementIndex = (this.elementIndex - 1 + ELEMENT_GUIDES.length) % ELEMENT_GUIDES.length;
      this._renderElementCard();
    });

    this.el.querySelector('[data-el-nav="next"]')?.addEventListener('click', () => {
      this.elementIndex = (this.elementIndex + 1) % ELEMENT_GUIDES.length;
      this._renderElementCard();
    });

    this.el.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.onClose?.();
    });

    this._render();
    this.root.appendChild(this.el);
  }

  _render() {
    this.tabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-tab') === this.activeTab;
      btn.classList.toggle('primary', active);
    });
    this.tabPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-tab-panel') !== this.activeTab);
    });
    this._renderElementCard();
  }

  _renderElementCard() {
    const item = ELEMENT_GUIDES[this.elementIndex];
    if (!item || !this.showcaseEl) return;

    this.pillBtns.forEach((btn, idx) => {
      btn.classList.toggle('primary', idx === this.elementIndex);
    });

    if (this.counterEl) {
      this.counterEl.textContent = `${this.elementIndex + 1} / ${ELEMENT_GUIDES.length}`;
    }

    this.showcaseEl.innerHTML = `
      <div class="showcase-visuals">
        <div class="showcase-sprite-box">
          <span
            class="pixel-sprite-xl"
            style="background-image:url('${item.spriteSrc}'); background-size:${item.spriteSize}; background-position:${item.spritePos};${item.spriteBg ? ` background-color:${item.spriteBg};` : ''}"
          ></span>
          <span class="element-badge-label">SPRITE AL JOC</span>
        </div>
        <img class="showcase-diagram" src="${item.diagramSrc}" alt="${item.diagramAlt}" />
      </div>
      <div class="showcase-copy">
        <h4 style="color:${item.color}">${item.name}</h4>
        <p><strong>Al cos humà:</strong> ${item.bodyRole}</p>
        <p class="showcase-game-line"><strong>Al joc:</strong> ${item.gameEffect}</p>
      </div>
    `;
  }

  show() {
    this.el.scrollTop = 0;
    this._render();
    this.el.classList.remove('hidden');
  }

  hide() {
    this.el.classList.add('hidden');
  }
}
