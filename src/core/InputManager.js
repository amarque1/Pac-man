import { DIRECTION } from './GameState.js';

const KEY_TO_DIRECTION = Object.freeze({
  ArrowUp: DIRECTION.UP,
  KeyW: DIRECTION.UP,
  ArrowDown: DIRECTION.DOWN,
  KeyS: DIRECTION.DOWN,
  ArrowLeft: DIRECTION.LEFT,
  KeyA: DIRECTION.LEFT,
  ArrowRight: DIRECTION.RIGHT,
  KeyD: DIRECTION.RIGHT
});

export class InputManager {
  constructor() {
    this.bufferedDirection = DIRECTION.NONE;
    this.listeners = {
      direction: new Set(),
      confirm: new Set(),
      pause: new Set(),
      mute: new Set()
    };

    this._onKeyDown = this._handleKeyDown.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
  }

  on(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].add(callback);
    }
    return () => this.listeners[event]?.delete(callback);
  }

  clearBuffer() {
    this.bufferedDirection = DIRECTION.NONE;
  }

  _emit(event, payload) {
    const set = this.listeners[event];
    if (!set) return;
    for (const cb of set) {
      cb(payload);
    }
  }

  _handleKeyDown(event) {
    const dir = KEY_TO_DIRECTION[event.code];
    if (dir) {
      event.preventDefault();
      this.bufferedDirection = dir;
      this._emit('direction', dir);
      return;
    }

    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) {
        this._emit('confirm', event.code);
      }
      return;
    }

    if (event.code === 'Escape') {
      event.preventDefault();
      if (!event.repeat) {
        this._emit('pause');
      }
      return;
    }

    if (event.code === 'KeyM' && !event.repeat) {
      this._emit('mute');
    }
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
  }
}
