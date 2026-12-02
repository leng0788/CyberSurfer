/**
 * audioManager.js
 * Procedural Web Audio API synth engine for cyberpunk background music
 * (adaptive per level + tempo) and crisp UI/gameplay sound effects.
 * Zero external audio files required -> never fails with 404s.
 */

import { storage } from './storage.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isMusicPlaying = false;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.currentLevel = 1;
    this.ducked = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.applySettings();
  }

  applySettings() {
    if (!this.ctx) return;
    const s = storage.settings;
    const muteMult = s.muted ? 0 : 1;
    const duckMult = this.ducked ? 0.35 : 1;
    this.musicGain.gain.setTargetAtTime((s.musicVolume || 0.4) * 0.25 * muteMult * duckMult, this.ctx.currentTime, 0.08);
    this.sfxGain.gain.setTargetAtTime((s.sfxVolume || 0.7) * 0.45 * muteMult, this.ctx.currentTime, 0.04);
  }

  setDucked(flag) {
    this.ducked = flag;
    this.applySettings();
  }

  startMusic(levelId = 1) {
    this.init();
    this.currentLevel = levelId;
    if (!this.ctx) return;
    if (this.isMusicPlaying) return;
    this.isMusicPlaying = true;
    this.stepIndex = 0;
    const stepMs = 155; // ~97 BPM 16th-feel synthwave pulse
    this.musicTimer = window.setInterval(() => this._playMusicStep(), stepMs);
  }

  setLevelTheme(levelId) {
    this.currentLevel = levelId;
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playMusicStep() {
    if (!this.ctx || !this.isMusicPlaying || storage.settings.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const step = this.stepIndex % 16;
    this.stepIndex++;

    // Level-specific pentatonic / minor cyberpunk scales (Hz)
    const scales = {
      1: [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 329.63], // A minor neon
      2: [98, 116.54, 130.81, 138.59, 146.83, 196, 233.08, 293.66], // G phrygian tension
      3: [123.47, 146.83, 164.81, 185, 220, 246.94, 293.66, 369.99], // B minor intrigue
      4: [87.31, 103.83, 116.54, 130.81, 155.56, 174.61, 207.65, 261.63], // F minor fortress
      5: [82.41, 98, 110, 123.47, 146.83, 164.81, 196, 246.94] // E minor epic boss
    };
    const scale = scales[this.currentLevel] || scales[1];

    // Driving bass pulse on every 2nd step
    if (step % 2 === 0) {
      const bassIdx = step < 8 ? 0 : (step < 12 ? 2 : 3);
      this._synthTone({
        freq: scale[bassIdx] * 0.5,
        type: 'sawtooth',
        duration: 0.14,
        gain: 0.35,
        filterFreq: 420,
        dest: this.musicGain,
        time: now
      });
    }

    // Arpeggio shimmer
    const arpPattern = [4, -1, 5, 6, 4, -1, 7, 5, 4, 6, 5, -1, 7, 6, 5, 4];
    const noteIdx = arpPattern[step];
    if (noteIdx >= 0) {
      this._synthTone({
        freq: scale[noteIdx] * 2,
        type: 'triangle',
        duration: 0.12,
        gain: 0.22,
        filterFreq: 1800,
        dest: this.musicGain,
        time: now
      });
    }

    // Kick drum on 0, 4, 8, 12
    if (step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.14);
    }
  }

  _synthTone({ freq, endFreq, type = 'sine', duration = 0.15, gain = 0.3, filterFreq = 3000, dest, time }) {
    if (!this.ctx) return;
    const t = time || this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  _noiseBurst({ duration = 0.14, gain = 0.35, filterFreq = 1400, endFilterFreq = 260, time }) {
    if (!this.ctx) return;
    const t = time || this.ctx.currentTime;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // Exponentially decaying white noise for crisp exploding pop
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.8);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, t);
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFilterFreq), t + duration);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  playSFX(name) {
    this.init();
    if (!this.ctx || storage.settings.muted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const now = this.ctx.currentTime;

    switch (name) {
      case 'lane':
        this._synthTone({ freq: 340, endFreq: 520, type: 'triangle', duration: 0.08, gain: 0.28, time: now });
        break;
      case 'jump':
        this._synthTone({ freq: 240, endFreq: 680, type: 'sine', duration: 0.16, gain: 0.35, time: now });
        break;
      case 'slide':
        this._synthTone({ freq: 440, endFreq: 160, type: 'sawtooth', duration: 0.16, gain: 0.22, filterFreq: 900, time: now });
        break;
      case 'coin':
        // Juicy coin explosion pop (punchy low boom + crisp filtered noise burst) + bright sparkle chime!
        this._synthTone({ freq: 190, endFreq: 48, type: 'sine', duration: 0.16, gain: 0.44, filterFreq: 900, time: now });
        this._noiseBurst({ duration: 0.15, gain: 0.42, filterFreq: 1900, endFilterFreq: 320, time: now });
        this._synthTone({ freq: 987.77, endFreq: 1567.98, type: 'triangle', duration: 0.12, gain: 0.28, time: now + 0.01 });
        this._synthTone({ freq: 1567.98, endFreq: 2093.0, type: 'sine', duration: 0.13, gain: 0.22, time: now + 0.05 });
        break;
      case 'powerup':
        this._synthTone({ freq: 523.25, type: 'triangle', duration: 0.1, gain: 0.32, time: now });
        this._synthTone({ freq: 659.25, type: 'triangle', duration: 0.1, gain: 0.32, time: now + 0.08 });
        this._synthTone({ freq: 783.99, type: 'triangle', duration: 0.12, gain: 0.35, time: now + 0.16 });
        this._synthTone({ freq: 1046.5, type: 'sine', duration: 0.2, gain: 0.35, time: now + 0.24 });
        break;
      case 'correct':
        this._synthTone({ freq: 587.33, type: 'triangle', duration: 0.11, gain: 0.36, time: now });
        this._synthTone({ freq: 880, type: 'sine', duration: 0.22, gain: 0.4, time: now + 0.09 });
        break;
      case 'wrong':
        this._synthTone({ freq: 240, endFreq: 150, type: 'sawtooth', duration: 0.22, gain: 0.34, filterFreq: 800, time: now });
        this._synthTone({ freq: 170, endFreq: 110, type: 'sawtooth', duration: 0.24, gain: 0.3, filterFreq: 650, time: now + 0.14 });
        break;
      case 'hit':
        this._synthTone({ freq: 180, endFreq: 55, type: 'sawtooth', duration: 0.25, gain: 0.45, filterFreq: 600, time: now });
        break;
      case 'shield':
        this._synthTone({ freq: 600, endFreq: 300, type: 'triangle', duration: 0.2, gain: 0.4, time: now });
        break;
      case 'blast':
        this._synthTone({ freq: 900, endFreq: 120, type: 'sawtooth', duration: 0.38, gain: 0.42, filterFreq: 2200, time: now });
        break;
      case 'explosion':
        // Deep cinematic distant building explosion boom + fiery debris crackle
        this._synthTone({ freq: 115, endFreq: 28, type: 'sine', duration: 0.46, gain: 0.38, filterFreq: 420, time: now });
        this._synthTone({ freq: 85, endFreq: 34, type: 'sawtooth', duration: 0.34, gain: 0.16, filterFreq: 320, time: now });
        this._noiseBurst({ duration: 0.44, gain: 0.32, filterFreq: 950, endFilterFreq: 140, time: now });
        break;
      case 'checkpoint':
        this._synthTone({ freq: 440, type: 'sine', duration: 0.12, gain: 0.3, time: now });
        this._synthTone({ freq: 554.37, type: 'sine', duration: 0.12, gain: 0.3, time: now + 0.1 });
        this._synthTone({ freq: 659.25, type: 'sine', duration: 0.24, gain: 0.35, time: now + 0.2 });
        break;
      case 'click':
        this._synthTone({ freq: 620, endFreq: 760, type: 'sine', duration: 0.05, gain: 0.18, time: now });
        break;
      default:
        break;
    }
  }
}

export const audio = new AudioManager();
