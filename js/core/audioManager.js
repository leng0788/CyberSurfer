/**
 * audioManager.js
 * Procedural Web Audio API cyberpunk synthwave soundtrack & SFX engine.
 * - Rock-solid lookahead scheduling (zero beat jitter on desktop or mobile)
 * - 6 full 4-bar (64-step) multi-layered tracks: Lobby/Menu + 5 unique Level themes
 *   featuring punchy drums (kick/snare/hi-hats), driving synth bass, warm harmonic pads,
 *   sparkling arpeggios, and catchy melodic synth leads
 * - Automatic Web Audio gesture unlock + tab visibility handling
 * - Zero external audio files required -> works offline & via file:// with zero 404s
 */

import { storage } from './storage.js';

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 64-step (4 bars x 16 sixteenth notes) musical track definitions
const MUSIC_TRACKS = {
  // Uplifting Neon Chillwave Lobby Theme (C minor: Cm7 -> AbMaj7 -> Fm7 -> G7)
  menu: {
    bpm: 104,
    intensity: 0.72,
    bassRoots: [36, 32, 29, 31],
    chords: [
      [48, 55, 58, 63],
      [44, 51, 55, 60],
      [41, 48, 51, 56],
      [43, 50, 53, 59]
    ],
    arpOffsets: [0, 2, 3, 1, 2, 3, 1, 0, 0, 2, 3, 2, 1, 3, 2, 1],
    lead: [
      // Bar 1 (Cm7)
      72, 0, 0, 75, 0, 0, 79, 0, 75, 0, 72, 0, 70, 0, 0, 0,
      // Bar 2 (AbMaj7)
      68, 0, 0, 72, 0, 0, 75, 0, 72, 0, 68, 0, 67, 0, 0, 0,
      // Bar 3 (Fm7)
      65, 0, 0, 68, 0, 0, 72, 0, 75, 0, 72, 0, 70, 0, 68, 0,
      // Bar 4 (G7)
      67, 0, 70, 0, 74, 0, 79, 0, 77, 0, 74, 0, 71, 0, 0, 0
    ]
  },

  // Level 1: Cyber City — Bright Heroic Arcade Synthwave (Am -> F -> C -> G)
  1: {
    bpm: 118,
    intensity: 1.0,
    bassRoots: [33, 29, 36, 31],
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [48, 52, 55, 60],
      [43, 47, 50, 55]
    ],
    arpOffsets: [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 2, 1],
    lead: [
      // Bar 1 (Am)
      69, 0, 72, 0, 76, 0, 72, 74, 76, 0, 81, 0, 79, 0, 76, 0,
      // Bar 2 (F)
      77, 0, 76, 0, 72, 0, 69, 72, 77, 0, 76, 0, 74, 0, 72, 0,
      // Bar 3 (C)
      72, 0, 76, 0, 79, 0, 76, 79, 84, 0, 81, 0, 79, 0, 76, 0,
      // Bar 4 (G)
      74, 0, 79, 0, 76, 0, 74, 72, 71, 0, 74, 0, 76, 0, 79, 0
    ]
  },

  // Level 2: Malware Zone — Urgent Cyber Action (Gm -> Eb -> Cm -> D)
  2: {
    bpm: 122,
    intensity: 1.05,
    bassRoots: [31, 27, 36, 38],
    chords: [
      [43, 50, 55, 58],
      [39, 46, 51, 55],
      [48, 51, 55, 60],
      [50, 54, 57, 62]
    ],
    arpOffsets: [0, 2, 1, 3, 0, 3, 2, 1, 0, 2, 3, 2, 1, 3, 2, 0],
    lead: [
      // Bar 1 (Gm)
      67, 0, 70, 0, 74, 0, 70, 72, 74, 0, 79, 0, 77, 0, 74, 0,
      // Bar 2 (Eb)
      75, 0, 74, 0, 70, 0, 67, 70, 75, 0, 74, 0, 72, 0, 70, 0,
      // Bar 3 (Cm)
      72, 0, 75, 0, 79, 0, 75, 74, 72, 0, 75, 0, 79, 0, 82, 0,
      // Bar 4 (D)
      81, 0, 78, 0, 74, 0, 78, 81, 78, 0, 74, 0, 72, 0, 69, 0
    ]
  },

  // Level 3: Phishing District — Slick Neon Night-Run (Bm -> G -> D -> A)
  3: {
    bpm: 120,
    intensity: 1.0,
    bassRoots: [35, 31, 38, 33],
    chords: [
      [47, 54, 59, 62],
      [43, 50, 55, 59],
      [50, 54, 57, 62],
      [45, 52, 57, 61]
    ],
    arpOffsets: [0, 3, 2, 1, 0, 2, 3, 1, 2, 3, 0, 1, 3, 2, 1, 0],
    lead: [
      // Bar 1 (Bm)
      71, 0, 74, 0, 78, 0, 74, 76, 78, 0, 83, 0, 81, 0, 78, 0,
      // Bar 2 (G)
      79, 0, 78, 0, 74, 0, 71, 74, 79, 0, 78, 0, 76, 0, 74, 0,
      // Bar 3 (D)
      74, 0, 78, 0, 81, 0, 78, 81, 86, 0, 83, 0, 81, 0, 78, 0,
      // Bar 4 (A)
      76, 0, 81, 0, 78, 0, 76, 74, 73, 0, 76, 0, 81, 0, 76, 0
    ]
  },

  // Level 4: Network Fortress — Driving Cyber-Trance (Fm -> Db -> Ab -> Eb)
  4: {
    bpm: 124,
    intensity: 1.08,
    bassRoots: [29, 37, 32, 27],
    chords: [
      [41, 48, 53, 56],
      [49, 53, 56, 61],
      [44, 51, 56, 60],
      [39, 46, 51, 55]
    ],
    arpOffsets: [0, 1, 2, 3, 3, 2, 1, 0, 0, 2, 1, 3, 2, 3, 1, 2],
    lead: [
      // Bar 1 (Fm)
      65, 0, 68, 0, 72, 0, 75, 0, 77, 0, 75, 72, 75, 0, 72, 0,
      // Bar 2 (Db)
      73, 0, 72, 0, 68, 0, 65, 68, 73, 0, 75, 0, 77, 0, 73, 0,
      // Bar 3 (Ab)
      75, 0, 77, 0, 80, 0, 77, 75, 80, 0, 84, 0, 80, 0, 77, 0,
      // Bar 4 (Eb)
      75, 0, 79, 0, 75, 0, 72, 75, 70, 0, 75, 0, 79, 0, 75, 0
    ]
  },

  // Level 5: Final Cyber Battle — Epic Boss Synthwave (Em -> C -> G -> B7)
  5: {
    bpm: 130,
    intensity: 1.15,
    bassRoots: [28, 36, 31, 35],
    chords: [
      [40, 47, 52, 55],
      [48, 52, 55, 60],
      [43, 50, 55, 59],
      [47, 51, 54, 59]
    ],
    arpOffsets: [0, 2, 3, 2, 1, 3, 2, 0, 0, 3, 2, 1, 3, 2, 1, 3],
    lead: [
      // Bar 1 (Em)
      76, 0, 79, 0, 83, 0, 79, 81, 83, 0, 88, 0, 86, 0, 83, 0,
      // Bar 2 (C)
      84, 0, 83, 0, 79, 0, 76, 79, 84, 0, 83, 0, 81, 0, 79, 0,
      // Bar 3 (G)
      79, 0, 83, 0, 86, 0, 83, 86, 91, 0, 88, 0, 86, 0, 83, 0,
      // Bar 4 (B7)
      83, 0, 81, 0, 78, 0, 81, 83, 86, 0, 83, 0, 78, 0, 75, 0
    ]
  }
};

class AudioManager {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.isMusicPlaying = false;
    this.musicTimer = null;
    this.nextNoteTime = 0;
    this.stepIndex = 0;
    this.currentTrackKey = 'menu';
    this.desiredTrackKey = 'menu';
    this.ducked = false;
    this.autoStartArmed = false;

    // Pause scheduling cleanly if tab goes into background on mobile/desktop
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.isMusicPlaying && !storage.settings.muted) {
        this.ctx.resume().then(() => {
          this.nextNoteTime = this.ctx.currentTime + 0.06;
        }).catch(() => {});
      }
    });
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
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Master dynamics compressor for cohesive, punchy arcade soundtrack without clipping
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
    this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
    this.compressor.release.setValueAtTime(0.16, this.ctx.currentTime);
    this.compressor.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.compressor);
    this.sfxGain.connect(this.compressor);

    // Pre-generate shared white-noise buffer for zero-GC snares & hi-hats
    const sr = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, sr * 0.5, sr);
    const ch = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = Math.random() * 2 - 1;
    }

    this.applySettings();
  }

  /**
   * Arms automatic lobby music start on the very first user tap/click/keypress
   * (satisfies Chrome/Safari/iOS autoplay policy seamlessly).
   */
  armAutoStartMenu() {
    if (this.autoStartArmed) return;
    this.autoStartArmed = true;
    const unlock = () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchstart', unlock, true);
      this.init();
      if (!this.isMusicPlaying && !storage.settings.muted) {
        if (this.desiredTrackKey === 'menu') {
          this.startMenuMusic();
        } else {
          this.startMusic(this.desiredTrackKey);
        }
      }
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
    window.addEventListener('touchstart', unlock, true);
  }

  applySettings() {
    if (!this.ctx) return;
    const s = storage.settings;
    const muteMult = s.muted ? 0 : 1;
    const duckMult = this.ducked ? 0.32 : 1;
    const musicVol = (s.musicVolume ?? 0.45) * 0.58 * muteMult * duckMult;
    const sfxVol = (s.sfxVolume ?? 0.7) * 0.55 * muteMult;
    this.musicGain.gain.setTargetAtTime(musicVol, this.ctx.currentTime, 0.08);
    this.sfxGain.gain.setTargetAtTime(sfxVol, this.ctx.currentTime, 0.04);
  }

  toggleMute() {
    const nextMuted = !storage.settings.muted;
    storage.saveSettings({ muted: nextMuted });
    this.init();
    this.applySettings();
    if (!nextMuted && !this.isMusicPlaying) {
      if (this.desiredTrackKey === 'menu') this.startMenuMusic();
      else this.startMusic(this.desiredTrackKey);
    }
    if (!nextMuted) this.playSFX('click');
    return nextMuted;
  }

  setDucked(flag) {
    this.ducked = flag;
    this.applySettings();
  }

  startMenuMusic() {
    this.desiredTrackKey = 'menu';
    this.setDucked(false);
    this._startTrack('menu');
  }

  startMusic(levelId = 1) {
    const key = MUSIC_TRACKS[levelId] ? levelId : 1;
    this.desiredTrackKey = key;
    this._startTrack(key);
  }

  setLevelTheme(levelId) {
    const key = MUSIC_TRACKS[levelId] ? levelId : 1;
    this.currentTrackKey = key;
    this.desiredTrackKey = key;
  }

  _startTrack(trackKey) {
    this.init();
    const changed = this.currentTrackKey !== trackKey;
    this.currentTrackKey = trackKey;
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (this.isMusicPlaying) {
      if (changed) {
        this.stepIndex = 0;
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      return;
    }

    this.isMusicPlaying = true;
    this.stepIndex = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    // 25ms lookahead scheduler keeps timing tight even during heavy WebGL frames
    this.musicTimer = window.setInterval(() => this._schedulerTick(), 25);
  }

  stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _schedulerTick() {
    if (!this.ctx || !this.isMusicPlaying || storage.settings.muted || this.ctx.state !== 'running') {
      return;
    }
    const track = MUSIC_TRACKS[this.currentTrackKey] || MUSIC_TRACKS[1];
    const stepDuration = 60 / track.bpm / 4; // 16th-note duration in seconds
    const scheduleAhead = 0.14;

    // Catch up cleanly if the tab was paused
    if (this.nextNoteTime < this.ctx.currentTime - 0.25) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }

    while (this.nextNoteTime < this.ctx.currentTime + scheduleAhead) {
      this._scheduleStep(this.stepIndex, this.nextNoteTime, stepDuration, track);
      this.nextNoteTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 64;
    }
  }

  _scheduleStep(step64, time, stepDur, track) {
    const bar = Math.floor(step64 / 16); // 0..3
    const beatStep = step64 % 16;        // 0..15
    const isMenu = this.currentTrackKey === 'menu';
    const intensity = track.intensity || 1;
    const chord = track.chords[bar];
    const rootMidi = track.bassRoots[bar];

    // 1. Warm Lush Retro Pad Chord at the start of every bar
    if (beatStep === 0) {
      const padDur = stepDur * 15.5;
      chord.forEach((midi, idx) => {
        this._synthPad(midiToFreq(midi), time, padDur, (isMenu ? 0.085 : 0.062) * (idx === 0 ? 1.15 : 1));
      });
    }

    // 2. Driving Octave Synth Bass (classic synthwave 8th/16th pulse)
    const bassPattern = isMenu
      ? [1, 0, 0, 1, 0, 0, 2, 0, 1, 0, 0, 1, 0, 2, 0, 0]
      : [1, 0, 2, 0, 1, 0, 2, 1, 1, 0, 2, 0, 1, 2, 2, 0];
    const bassHit = bassPattern[beatStep];
    if (bassHit > 0) {
      const bassMidi = bassHit === 2 ? rootMidi + 12 : rootMidi;
      this._synthTone({
        freq: midiToFreq(bassMidi),
        type: 'sawtooth',
        duration: stepDur * (isMenu ? 1.5 : 1.15),
        gain: (isMenu ? 0.24 : 0.30) * intensity,
        filterFreq: bassHit === 2 ? 780 : 520,
        dest: this.musicGain,
        time
      });
      // Warm sub-sine reinforcement on low root hits
      if (bassHit === 1) {
        this._synthTone({
          freq: midiToFreq(rootMidi),
          type: 'sine',
          duration: stepDur * 1.4,
          gain: 0.22,
          filterFreq: 300,
          dest: this.musicGain,
          time
        });
      }
    }

    // 3. Sparkling Cyber Arpeggio Pluck
    const arpIdx = track.arpOffsets[beatStep];
    const playArp = isMenu ? (beatStep % 2 === 0) : (beatStep % 2 === 0 || beatStep === 15);
    if (playArp && chord[arpIdx] !== undefined) {
      this._synthTone({
        freq: midiToFreq(chord[arpIdx] + 12),
        type: 'triangle',
        duration: stepDur * 0.88,
        gain: isMenu ? 0.12 : 0.13,
        filterFreq: 2600,
        dest: this.musicGain,
        time
      });
    }

    // 4. Catchy Lead Synth Melody
    const leadMidi = track.lead[step64];
    if (leadMidi > 0) {
      const leadFreq = midiToFreq(leadMidi);
      // Primary bright square/saw lead
      this._synthTone({
        freq: leadFreq,
        type: isMenu ? 'triangle' : 'square',
        duration: stepDur * (isMenu ? 2.1 : 1.75),
        gain: (isMenu ? 0.15 : 0.13) * intensity,
        filterFreq: isMenu ? 2200 : 2800,
        dest: this.musicGain,
        time
      });
      // Subtle detuned chorus shimmer layer
      this._synthTone({
        freq: leadFreq * 1.004,
        type: 'sawtooth',
        duration: stepDur * (isMenu ? 1.9 : 1.6),
        gain: (isMenu ? 0.06 : 0.075) * intensity,
        filterFreq: 1900,
        dest: this.musicGain,
        time
      });
    }

    // 5. Punchy Electronic Drums (Kick, Snare/Clap, Hi-Hat)
    // Four-on-the-floor kick (beats 0, 4, 8, 12) + extra syncopated kick in high-energy levels
    if (beatStep % 4 === 0 || (!isMenu && beatStep === 14 && bar % 2 === 1)) {
      this._playKick(time, isMenu ? 0.34 : 0.48);
    }

    // Snare/Clap on beats 2 & 4 (steps 4 and 12)
    if (beatStep === 4 || beatStep === 12) {
      this._playSnare(time, isMenu ? 0.14 : 0.25);
    }

    // Crisp hi-hats (8ths in menu, driving 16ths in gameplay!)
    if (isMenu) {
      if (beatStep % 2 === 0) {
        this._playHiHat(time, beatStep % 4 === 2 ? 0.08 : 0.04, beatStep % 4 === 2);
      }
    } else {
      const accent = beatStep % 4 === 2;
      this._playHiHat(time, accent ? 0.11 : 0.045, accent && beatStep === 10);
    }
  }

  _synthPad(freq, time, duration, gain) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, time);
    filter.frequency.linearRampToValueAtTime(1150, time + duration * 0.5);
    filter.frequency.linearRampToValueAtTime(640, time + duration);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gain, time + Math.min(0.28, duration * 0.2));
    g.gain.setValueAtTime(gain * 0.85, time + duration * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + duration + 0.03);
  }

  _playKick(time, gain = 0.45) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.16);
  }

  _playSnare(time, gain = 0.24) {
    if (!this.ctx || !this.noiseBuffer) return;
    // Crisp filtered noise burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, time);
    filter.Q.setValueAtTime(0.8, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.15);

    // Subtle snare body thump
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, time);
    body.frequency.exponentialRampToValueAtTime(115, time + 0.06);
    bg.gain.setValueAtTime(gain * 0.55, time);
    bg.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    body.connect(bg);
    bg.connect(this.musicGain);
    body.start(time);
    body.stop(time + 0.08);
  }

  _playHiHat(time, gain = 0.06, open = false) {
    if (!this.ctx || !this.noiseBuffer) return;
    const dur = open ? 0.14 : 0.042;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicGain);
    src.start(time);
    src.stop(time + dur + 0.01);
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
