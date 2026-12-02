/**
 * inputManager.js
 * Handles desktop keyboard controls (Arrows / WASD / Space / Escape)
 * and mobile touch swipe gestures (Left / Right / Up / Down).
 */

export class InputManager {
  constructor(targetElement = window) {
    this.target = targetElement;
    this.listeners = new Set();
    this.enabled = false;
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchStartTime = 0;
    this.touchActive = false;
    this.swipeHandled = false;
    this.swipeThreshold = 28;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('touchstart', this._onTouchStart, { passive: true });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('touchend', this._onTouchEnd, { passive: true });
  }

  onAction(cb) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  emit(action) {
    for (const cb of this.listeners) {
      cb(action);
    }
  }

  setEnabled(flag) {
    this.enabled = flag;
  }

  _isTypingInField(e) {
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    return tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
  }

  _onKeyDown(e) {
    if (this._isTypingInField(e)) return;

    if (e.code === 'Escape') {
      e.preventDefault();
      this.emit('pause');
      return;
    }

    if (!this.enabled) return;

    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        e.preventDefault();
        this.emit('left');
        break;
      case 'ArrowRight':
      case 'KeyD':
        e.preventDefault();
        this.emit('right');
        break;
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        e.preventDefault();
        this.emit('jump');
        break;
      case 'ArrowDown':
      case 'KeyS':
        e.preventDefault();
        this.emit('slide');
        break;
      default:
        break;
    }
  }

  _onTouchStart(e) {
    if (!this.enabled || !e.touches || e.touches.length === 0) return;
    // Ignore touches on UI buttons or on-screen D-pad
    if (e.target && e.target.closest && e.target.closest('button, .modal-card, .hud-btn, .mobile-controls')) {
      this.touchActive = false;
      return;
    }
    this.touchActive = true;
    this.swipeHandled = false;
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.touchStartTime = performance.now();
  }

  _onTouchMove(e) {
    if (!this.enabled) return;
    if (e.target && e.target.closest && e.target.closest('.modal-card, .scrollable')) return;
    if (e.cancelable) e.preventDefault();

    if (!this.touchActive || this.swipeHandled || !e.touches || e.touches.length === 0) return;
    const dx = e.touches[0].clientX - this.touchStartX;
    const dy = e.touches[0].clientY - this.touchStartY;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) >= this.swipeThreshold) {
      this.swipeHandled = true;
      if (absX > absY) {
        this.emit(dx > 0 ? 'right' : 'left');
      } else {
        this.emit(dy < 0 ? 'jump' : 'slide');
      }
    }
  }

  _onTouchEnd(e) {
    if (!this.enabled || !this.touchActive || !e.changedTouches || e.changedTouches.length === 0) {
      this.touchActive = false;
      return;
    }
    this.touchActive = false;
    if (this.swipeHandled) return;
    if (e.target && e.target.closest && e.target.closest('button, .modal-card, .hud-btn, .mobile-controls')) return;
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    const dy = e.changedTouches[0].clientY - this.touchStartY;
    const dt = performance.now() - this.touchStartTime;
    if (dt > 600) return;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) < this.swipeThreshold) return;

    if (absX > absY) {
      this.emit(dx > 0 ? 'right' : 'left');
    } else {
      this.emit(dy < 0 ? 'jump' : 'slide');
    }
  }

  trigger(action) {
    if (action === 'pause' || this.enabled) {
      this.emit(action);
    }
  }
}
