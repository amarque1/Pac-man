const ELEMENT_GUIDES = [
  {
    name: 'MACRÒFAG ANTITUMORAL (EL JUGADOR)',
    color: '#7dd3fc',
    spriteSrc: 'src/assets/sprites/player.png',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/macrofag.svg',
    diagramAlt: 'Esquema del macròfag antitumoral detectant una cèl·lula tumoral',
    bodyRole:
      'Dins del cos humà, el macròfag és una cèl·lula defensiva del sistema immunitari. Quan actua en mode antitumoral, patrulla els teixits, fagocita (engoleix) microorganismes i restes cel·lulars, detecta cèl·lules cancerígenes i dóna la veu d’alarma perquè els limfòcits T s’activin i les destrueixin.',
    gameEffect:
      'Al joc és el personatge que controles: recorres els passadissos del teixit per recollir tots els senyals d’activació sense deixar-te neutralitzar pels agents protumorals.'
  },
  {
    name: 'SENYAL IMMUNITARI (CITOCINES I ALARMA)',
    color: '#fcd34d',
    spriteSrc: 'src/assets/sprites/collectibles.png',
    spritePos: '-24px 0',
    diagramSrc: 'src/assets/diagrams/senyal_immunitari.svg',
    diagramAlt: 'Esquema de senyals immunitaris activant un limfòcit T CD8',
    bodyRole:
      'Els macròfags i altres cèl·lules immunitàries es comuniquen alliberant senyals químics (citocines i senyals d’activació). Aquests missatges coordinen els limfòcits T CD4 i activen els limfòcits T CD8 perquè alliberin perforines i granzimes sobre les cèl·lules tumorals.',
    gameEffect:
      'Són els punts daurats repartits pel mapa (+10 pts cadascun). Recollir-los tots simbolitza completar la resposta immunitària del teixit i et permet passar al següent sector.'
  },
  {
    name: 'FÀRMAC EPIGENÈTIC + IMMUNOTERÀPIA',
    color: '#34d399',
    spriteSrc: 'src/assets/sprites/collectibles.png',
    spritePos: '0 -24px',
    diagramSrc: 'src/assets/diagrams/farmac_epigenetic.svg',
    diagramAlt: 'Esquema d’un fàrmac epigenètic revertint un macròfag protumoral',
    bodyRole:
      'La reprogramació que pateixen els macròfags dins del tumor és epigenètica i, per tant, reversible: no modifica l’ADN, sinó quins gens estan encesos o apagats. Els fàrmacs epigenètics combinats amb immunoteràpia esborren aquestes marques i permeten recuperar les funcions antitumorals.',
    gameEffect:
      'Aquesta càpsula (+50 pts) activa la reprogramació temporal: els 4 enemics passen a estat vulnerable i fugen; si els toques, els reverteixes al bàndol aliat (200/400/800/1600 pts) i ignores la penalització de la hipòxia.'
  },
  {
    name: "ZONA D'HIPÒXIA (MANCA D'OXIGEN · O2 BAIX)",
    color: '#d8b4fe',
    spriteSrc: 'src/assets/tiles/circuit_tiles.png',
    spritePos: '-96px 0',
    spriteBg: 'rgba(107,33,168,0.45)',
    diagramSrc: 'src/assets/diagrams/hipoxia.svg',
    diagramAlt: "Esquema d'una zona amb falta d'oxigen debilitant el macròfag",
    bodyRole:
      'Quan un tumor creix molt ràpid, consumeix més oxigen del que arriba per la sang i genera regions d’hipòxia. Aquesta falta d’oxigen, juntament amb factors de creixement del microambient tumoral, afebleix les defenses sanes i força el canvi dels macròfags cap al bàndol protumoral.',
    gameEffect:
      'Les rajoles liles envolten dreceres i fàrmacs: si hi entres sense fàrmac actiu, el Macròfag perd velocitat (halo lila) mentre els agents tumorals normals guanyen un lleuger avantatge.'
  },
  {
    name: 'IMMUNO-SUPRESSOR (PERSECUTOR)',
    color: '#fda4af',
    spriteSrc: 'src/assets/sprites/enemy_tracker.png',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/immuno_supressor.svg',
    diagramAlt: 'Esquema de la immunosupressió frenant els limfòcits T',
    bodyRole:
      'Un cop el tumor pren el control dels macròfags, aquests atenuen la resposta inflamatòria normal i emeten senyals inhibidors que dificulten que els limfòcits T reconeguin i ataquin les cèl·lules cancerígenes (<strong>immunosupressió</strong>).',
    gameEffect:
      'És l’agent vermell que et persegueix pel camí més curt (cerca A*), intentant interceptar i bloquejar directament la teva tasca de vigilància.'
  },
  {
    name: 'ANGIOGÈNESI (EMBOSCADOR)',
    color: '#fecdd3',
    spriteSrc: 'src/assets/sprites/enemy_interceptor.png',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/angiogenesi.svg',
    diagramAlt: 'Esquema de nous vasos sanguinis alimentant el tumor',
    bodyRole:
      'En condicions normals, els macròfags reparen teixits ajudant a formar vasos sanguinis. El tumor aprofita aquesta capacitat (<strong>angiogènesi</strong>) per generar nous vasos que porten oxigen i nutrients directament a la massa tumoral perquè continuï creixent.',
    gameEffect:
      'L’agent coral anticipa la direcció cap on avances i busca tallar-te els passadissos per davant, envoltant el teu camí com una xarxa de nous vasos.'
  },
  {
    name: 'METÀSTASI (PATRULLER)',
    color: '#fde68a',
    spriteSrc: 'src/assets/sprites/enemy_warden.png',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/metastasi.svg',
    diagramAlt: 'Esquema de cèl·lules tumorals envaint el teixit circumdant',
    bodyRole:
      'Els macròfags protumorals remodelan la matriu del teixit sa i obren pas perquè les cèl·lules tumorals envaeixin estructures veïnes i entrin al torrent sanguini o limfàtic per disseminar-se a altres òrgans (<strong>metàstasi</strong>).',
    gameEffect:
      'L’agent ambre patrulla contínuament diferents quadrants del teixit i passa a persecució activa tan bon punt t’hi acostes.'
  },
  {
    name: 'FACTOR TUMORAL (IMPREVISIBLE)',
    color: '#e9d5ff',
    spriteSrc: 'src/assets/sprites/enemy_glitch.png',
    spritePos: '0 0',
    diagramSrc: 'src/assets/diagrams/factor_tumoral.svg',
    diagramAlt: 'Esquema del microambient tumoral alliberant factors de creixement',
    bodyRole:
      'El microambient tumoral allibera constantment factors de creixement i senyals caòtics que alteren la regulació epigenètica de les cèl·lules del voltant, afavorint la supervivència i expansió del tumor.',
    gameEffect:
      'L’agent violeta canvia d’objectiu entre cruïlles de manera impredictible, obligant-te a vigilar rutes inesperades.'
  }
];

export class InfoScreen {
  constructor(rootElement, { onClose }) {
    this.root = rootElement;
    this.onClose = onClose;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen info-screen hidden';
    this.el.setAttribute('aria-label', "Informa't — Ciència real i referències");

    const elementCardsHtml = ELEMENT_GUIDES.map(
      (item) => `
        <article class="element-deep-card">
          <div class="element-visual-col">
            <div class="element-sprite-row">
              <span
                class="guide-sprite"
                style="background-image:url('${item.spriteSrc}'); background-position:${item.spritePos};${item.spriteBg ? ` background-color:${item.spriteBg};` : ''}"
              ></span>
              <span class="element-badge-label">SPRITE JOC</span>
            </div>
            <img class="element-diagram" src="${item.diagramSrc}" alt="${item.diagramAlt}" loading="lazy" />
          </div>
          <div class="element-body-col">
            <h4 style="color:${item.color}">${item.name}</h4>
            <p><strong>Al cos humà:</strong> ${item.bodyRole}</p>
            <p class="element-game-note"><strong>Al joc:</strong> ${item.gameEffect}</p>
          </div>
        </article>
      `
    ).join('');

    this.el.innerHTML = `
      <div class="screen-kicker">DIVULGACIÓ CIENTÍFICA · IJC &amp; CIFOG</div>
      <h2 class="screen-title">INFORMA'T</h2>

      <div class="info-jump-bar">
        <button type="button" class="pixel-btn" data-jump="general">VISIÓ GENERAL</button>
        <button type="button" class="pixel-btn primary" data-jump="elements">ELEMENTS AL COS HUMÀ (8)</button>
      </div>

      <div class="info-sections">
        <div id="info-general-anchor"></div>
        <article class="info-card">
          <h3>1. EL SISTEMA IMMUNITARI I ELS MACRÒFAGS</h3>
          <p>
            Les nostres defenses no només combaten virus i bacteris externs: també vigilen i eliminen cèl·lules danyades o tumorals cada dia.
            Els <strong>limfòcits B</strong> produeixen anticossos, els <strong>T CD4</strong> coordinen la resposta, els <strong>T CD8</strong> destrueixen cèl·lules tumorals alliberant perforines i granzimes, i els <strong>macròfags</strong> fagociten amenaces i donen la veu d’alarma.
          </p>
        </article>

        <article class="info-card">
          <h3>2. MACRÒFAGS QUE CANVIEN DE BÀNDOL</h3>
          <p>
            El microambient del tumor —marcat per la manca d’oxigen (<strong>hipòxia</strong>) i factors de creixement— pot reprogramar un macròfag <em>antitumoral</em> en <strong>protumoral</strong>.
            En lloc de frenar el càncer, passa a promoure <strong>immunosupressió</strong>, <strong>angiogènesi</strong> (nous vasos sanguinis que nodreixen el tumor) i <strong>metàstasi</strong>.
          </p>
        </article>

        <article class="info-card">
          <h3>3. EPIGENÈTICA, CASOS REALS I TERÀPIES REVERSIBLES</h3>
          <p>
            L’<strong>epigenètica</strong> encén o apaga gens mitjançant marques químiques reversibles (com les enzims <code>DNMT</code> i <code>TET</code>) sense canviar la seqüència d’ADN.
            En malalties com la <strong>Leucèmia Mieloide Aguda (LMA)</strong> (25% de les leucèmies en adults, supervivència als 5 anys del 10% en pacients grans amb recaiguda), aquests interruptors estan alterats.
            Avui s’investiguen <strong>fàrmacs epigenètics</strong>, <strong>immunoteràpies (CAR-T)</strong> i editors de precisió (CRISPR/dCas9) capaços de <strong>revertir</strong> els macròfags protumorals i retornar-los al nostre bàndol.
          </p>
        </article>

        <article class="info-card refs">
          <h3>4. REFERÈNCIES I PROJECTE</h3>
          <p>
            • <strong>Projecte:</strong> <em>Ciència en 8 bits</em> (finançat per la <strong>FECYT</strong> — <em>Fundación Española para la Ciencia y la Tecnología</em>, setembre 2026 – setembre 2027).<br />
            • <strong>Recerca científica:</strong> <em>Institut de Recerca contra la Leucèmia Josep Carreras (IJC)</em> — centre Severo Ochoa i AECC (Badalona). Continguts basats en les ponències de <strong>Javier Rodríguez Ubreva</strong> i <strong>Claudia Fontanet Tomàs</strong> (ECH Lab).<br />
            • <strong>Desenvolupament:</strong> Conveni educatiu amb <strong>CIFOG</strong> (Cicles Formatius, Girona).
          </p>
        </article>

        <div id="info-elements-anchor" class="info-divider-title">
          5. GUIA DETALLADA: COM FUNCIONA CADA ELEMENT AL COS I AL JOC
        </div>

        <div class="element-deep-list">
          ${elementCardsHtml}
        </div>
      </div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="close">TORNAR</button>
      </div>
    `;

    this.el.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.onClose?.();
    });

    this.el.querySelector('[data-jump="general"]')?.addEventListener('click', () => {
      this.el.querySelector('#info-general-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    this.el.querySelector('[data-jump="elements"]')?.addEventListener('click', () => {
      this.el.querySelector('#info-elements-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
