import { AssetLoader } from './core/AssetLoader.js';
import { Game } from './core/Game.js';

async function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const hudRoot = document.getElementById('hud-root');
  const overlayRoot = document.getElementById('ui-overlay-root');

  try {
    const loader = new AssetLoader();
    const assets = await loader.loadAll();

    const game = new Game({
      canvas,
      hudRoot,
      overlayRoot,
      assets
    });

    // Expose a clean read-only diagnostic handle for debugging/testing
    window.__VOLT_RUNNER__ = game;
    game.start();
  } catch (err) {
    console.error('Failed to initialize VOLT RUNNER:', err);
    overlayRoot.innerHTML = `
      <section class="arcade-screen danger-theme">
        <div class="screen-kicker">INITIALIZATION ERROR</div>
        <h2 class="screen-title">BOOT FAILED</h2>
        <p class="screen-subtitle">
          Run this project through a local HTTP development server so JSON and sprite assets can load cleanly.
        </p>
      </section>
    `;
  }
}

bootstrap();
