export class AudioManager {
  constructor(audioConfig) {
    this.config = audioConfig || { masterVolume: 0.7, sounds: {} };
    this.masterVolume = this.config.masterVolume ?? 0.7;
    this.muted = false;
    this.ctx = null;
    this.buffers = new Map();
    this._loadingPromise = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this._loadingPromise) {
      this._loadingPromise = this._preloadAll();
    }
  }

  async _preloadAll() {
    if (!this.ctx) return;
    const entries = Object.entries(this.config.sounds || {});
    await Promise.all(
      entries.map(async ([key, def]) => {
        try {
          const res = await fetch(def.src);
          if (!res.ok) return;
          const arrayBuf = await res.arrayBuffer();
          const audioBuf = await this.ctx.decodeAudioData(arrayBuf);
          this.buffers.set(key, {
            buffer: audioBuf,
            volume: def.volume ?? 1
          });
        } catch {
          // Ignore individual audio decode failures cleanly
        }
      })
    );
  }

  play(soundKey) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return;

    const entry = this.buffers.get(soundKey);
    if (!entry) return;

    const source = this.ctx.createBufferSource();
    source.buffer = entry.buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = Math.max(0, Math.min(1, entry.volume * this.masterVolume));
    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(0);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}
