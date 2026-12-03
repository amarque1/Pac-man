export class GameLoop {
  constructor({ update, render, maxDeltaSeconds = 0.05 }) {
    this.update = update;
    this.render = render;
    this.maxDeltaSeconds = maxDeltaSeconds;
    this.running = false;
    this._rafId = null;
    this._lastTime = 0;
    this._tick = this._loop.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  _loop(now) {
    if (!this.running) return;
    const rawDt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    const dt = Math.max(0, Math.min(rawDt, this.maxDeltaSeconds));

    this.update(dt);
    this.render();

    this._rafId = requestAnimationFrame(this._tick);
  }
}
