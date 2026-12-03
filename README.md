# VOLT RUNNER — Neon Circuit Vault

An original retro HTML5 Canvas 2D arcade maze-chase game built with vanilla ES6+ JavaScript, CSS3, external JSON configuration, custom pixel-art sprite sheets, and synthesized retro WAV audio.

## Controls

- **Move**: `W A S D` or `Arrow Keys` (supports buffered directional turns)
- **Start / Continue / Retry**: `Enter` or `Space`
- **Pause / Resume**: `Escape` (or HUD `PAUSE` button)
- **Mute / Unmute SFX**: `M` (or HUD `SFX` button)

## Running Locally

Because the game uses ES6 modules and `fetch()` for JSON configuration, it must be served over a local HTTP server (not `file://`):

### Option 1 — Built-in Windows PowerShell server (no extra tools required)
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Then open `http://localhost:8080` in your browser.

### Option 2 — Python
```bash
python -m http.server 8080
```

### Option 3 — Node.js
```bash
npx serve -l 8080 .
```

## Project Structure

- `index.html` & `src/styles/main.css` — Arcade cabinet layout, HUD, and crisp pixel-art canvas scaling
- `src/main.js` — Bootstrapper and asset initialization
- `src/core/` — `Game.js`, `GameState.js`, `GameLoop.js`, `Renderer.js`, `InputManager.js`, `CollisionManager.js`, `AssetLoader.js`, `SpriteAnimator.js`
- `src/entities/` — `Player.js`, `Enemy.js`, `Collectible.js`
- `src/systems/` — `MovementSystem.js`, `Pathfinder.js`, `EnemyAI.js`, `ScoreSystem.js`, `AudioManager.js`, `LevelManager.js`
- `src/ui/` — `MainMenu.js`, `HUD.js`, `PauseMenu.js`, `LevelCompleteScreen.js`, `GameOverScreen.js`
- `src/data/` — External JSON configuration (`config.json`, `enemies.json`, `levels.json`, `sprites.json`, `audio.json`)
- `src/assets/` — Original pixel-art sprites, tiles, bitmap font, and WAV sound effects

## Extending & Customizing

- **Add maps / levels**: Append a new entry to `levels` in `src/data/levels.json` with custom `theme` colors, speed multipliers, and ASCII grid layout.
- **Swap sprites / palettes**: Replace any `.png` in `src/assets/sprites/` or adjust animation frame counts/paths in `src/data/sprites.json`.
- **Tune gameplay & speeds**: Edit `src/data/config.json` and `src/data/enemies.json`.
- **Add new enemy AI**: Register a new strategy key via `enemyAI.registerStrategy('my_ai', fn)` and reference it in `src/data/enemies.json`.
- **Swap audio**: Replace `.wav` files in `src/assets/audio/` or remap paths/volumes in `src/data/audio.json`.
