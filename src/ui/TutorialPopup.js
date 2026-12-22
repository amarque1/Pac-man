export class TutorialPopup {
  constructor(rootElement, { onDismiss }) {
    this.root = rootElement;
    this.onDismiss = onDismiss;
    this.visible = false;

    this.el = document.createElement('aside');
    this.el.className = 'tutorial-popup hidden';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-live', 'polite');

    this.el.innerHTML = `
      <div class="tutorial-popup-header">
        <span class="tutorial-popup-badge" data-tp="badge">TUTORIAL</span>
      </div>
      <p class="tutorial-popup-text" data-tp="text"></p>
      <div class="tutorial-popup-actions">
        <button type="button" class="pixel-btn primary" data-action="dismiss">ENTÈS (ESPAI)</button>
      </div>
    `;

    this.badgeEl = this.el.querySelector('[data-tp="badge"]');
    this.textEl = this.el.querySelector('[data-tp="text"]');
    this.el.querySelector('[data-action="dismiss"]')?.addEventListener('click', () => {
      this.onDismiss?.();
    });

    this.root.appendChild(this.el);
  }

  show({ badge, text }) {
    if (this.badgeEl) this.badgeEl.textContent = badge || 'TUTORIAL';
    if (this.textEl) this.textEl.textContent = text || '';
    this.visible = true;
    this.el.classList.remove('hidden');
  }

  hide() {
    this.visible = false;
    this.el.classList.add('hidden');
  }
}
