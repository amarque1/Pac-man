export class InfoScreen {
  constructor(rootElement, { onClose }) {
    this.root = rootElement;
    this.onClose = onClose;

    this.el = document.createElement('section');
    this.el.className = 'arcade-screen info-screen hidden';
    this.el.setAttribute('aria-label', "Informa't — Ciència real i referències");

    this.el.innerHTML = `
      <div class="screen-kicker">DIVULGACIÓ CIENTÍFICA · IJC &amp; CIFOG</div>
      <h2 class="screen-title">INFORMA'T</h2>

      <div class="info-sections">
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
            En malalties com la <strong>Leucèmia Mieloide Aguda (LMA)</strong> (25% de les leucèmies en adults), aquests interruptors estan alterats.
            Avui s’investiguen <strong>fàrmacs epigenètics</strong>, <strong>immunoteràpies (CAR-T)</strong> i editors de precisió (CRISPR/dCas9) capaços de <strong>revertir</strong> els macròfags protumorals i retornar-los al nostre bàndol.
          </p>
        </article>

        <article class="info-card refs">
          <h3>4. REFERÈNCIES I PROJECTE</h3>
          <p>
            • <strong>Projecte:</strong> <em>Ciència en 8 bits</em> (finançat per la <strong>FECYT</strong>, 2026–2027).<br />
            • <strong>Recerca científica:</strong> <em>Institut de Recerca contra la Leucèmia Josep Carreras (IJC)</em> — centre Severo Ochoa i AECC (Badalona). Continguts basats en les ponències de <strong>Javier Rodríguez Ubreva</strong> i <strong>Claudia Fontanet Tomàs</strong> (ECH Lab).<br />
            • <strong>Desenvolupament:</strong> Conveni educatiu amb <strong>CIFOG</strong> (Cicles Formatius, Girona).
          </p>
        </article>
      </div>

      <div class="screen-actions">
        <button type="button" class="pixel-btn primary" data-action="close">TORNAR</button>
      </div>
    `;

    this.el.querySelector('[data-action="close"]')?.addEventListener('click', () => {
      this.onClose?.();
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
