/**
 * hudUI.js
 * Controls the live gameplay HUD, 3-lane Decision Gate prompt banner,
 * educational feedback toasts, power-up timers, Boss HP bar, Pause menu,
 * Game Over + Cyber Revival Challenge, and End-of-Level Performance Report.
 */

import { storage } from '../core/storage.js';
import { contentManager } from '../core/contentManager.js';
import { audio } from '../core/audioManager.js';

export class HudUI {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.hudRoot = document.getElementById('game-hud');
    this.gateBanner = document.getElementById('decision-gate-banner');
    this.answerBanner = document.getElementById('answer-feedback-banner');
    this.answerTimer = null;
    this.gateActive = false;
    this.pendingToasts = [];
    this.toastStack = document.getElementById('toast-stack');
    this.overlay = document.getElementById('game-modal-overlay');
    this.mobilePad = document.getElementById('mobile-controls');

    this.els = {
      levelBadge: document.getElementById('hud-level-badge'),
      distance: document.getElementById('hud-distance'),
      progressBar: document.getElementById('hud-progress-fill'),
      gameScore: document.getElementById('hud-game-score'),
      coins: document.getElementById('hud-coins'),
      xp: document.getElementById('hud-xp'),
      accuracy: document.getElementById('hud-accuracy'),
      healthBar: document.getElementById('hud-health-bar'),
      shields: document.getElementById('hud-shields'),
      powerups: document.getElementById('hud-powerups'),
      bossBarWrap: document.getElementById('boss-hud-wrap'),
      bossBarFill: document.getElementById('boss-hp-fill'),
      audioBtn: document.getElementById('hud-audio-btn')
    };

    this._syncAudioButton();
    this.els.audioBtn?.addEventListener('click', () => {
      audio.toggleMute();
      this._syncAudioButton();
    });

    document.getElementById('hud-pause-btn')?.addEventListener('click', () => {
      audio.playSFX('click');
      if (this.handlers.onPause) this.handlers.onPause();
    });

    // Optional mobile on-screen directional buttons
    document.querySelectorAll('[data-touch-action]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.handlers.onTouchAction) this.handlers.onTouchAction(btn.dataset.touchAction);
      });
    });
  }

  _syncAudioButton() {
    const btn = this.els.audioBtn;
    if (!btn) return;
    const muted = Boolean(storage.settings.muted);
    btn.classList.toggle('is-muted', muted);
    btn.title = muted ? 'Unmute Audio' : 'Mute Audio';
    btn.setAttribute('aria-label', muted ? 'Unmute Audio' : 'Mute Audio');
    btn.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
      : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }

  showHUD(show) {
    this.hudRoot.classList.toggle('hidden', !show);
    if (show) this._syncAudioButton();
    if (!show) {
      this.hideDecisionGate();
      this.hideAnswerFeedback();
      this.clearToasts();
      this.pendingToasts = [];
      this.overlay.classList.add('hidden');
    }
    this.updateMobileControlsVisibility(show);
  }

  updateMobileControlsVisibility() {
    if (!this.mobilePad) return;
    this.mobilePad.classList.add('hidden');
  }

  update(snap) {
    const lvl = contentManager.getLevel(snap.levelId);
    if (this.els.levelBadge && lvl) {
      this.els.levelBadge.textContent = `L${lvl.id}: ${lvl.name}`;
    }
    if (this.els.distance) {
      this.els.distance.textContent = `${Math.floor(snap.distance)}m / ${snap.targetDistance}m`;
    }
    if (this.els.progressBar) {
      const pct = Math.min(100, (snap.distance / Math.max(1, snap.targetDistance)) * 100);
      this.els.progressBar.style.width = `${pct}%`;
    }
    if (this.els.gameScore) this.els.gameScore.textContent = Math.floor(snap.gameplayScore).toLocaleString();
    if (this.els.coins) this.els.coins.textContent = snap.coins;
    if (this.els.xp) this.els.xp.textContent = `${snap.xp} XP`;
    if (this.els.accuracy) {
      this.els.accuracy.textContent = snap.runAttempted > 0
        ? `${snap.accuracy}% (${snap.runCorrect}/${snap.runAttempted})`
        : '—';
    }

    // Health hearts/bars
    if (this.els.healthBar) {
      let html = '';
      for (let i = 0; i < snap.maxHealth; i++) {
        html += `<span class="hp-pip ${i < snap.health ? 'active' : ''}"></span>`;
      }
      this.els.healthBar.innerHTML = html;
    }

    // Shields (Firewall + MFA)
    if (this.els.shields) {
      const badges = [];
      if (snap.shieldCharges > 0) badges.push(`<span class="shield-pill cyan">FW x${snap.shieldCharges}</span>`);
      if (snap.mfaCharges > 0) badges.push(`<span class="shield-pill gold">MFA x${snap.mfaCharges}</span>`);
      this.els.shields.innerHTML = badges.join('');
    }

    // Timed active power-ups
    if (this.els.powerups && snap.activePowerups) {
      const chips = [];
      if (snap.activePowerups.coin_magnet > 0) chips.push(`<span class="pu-chip purple">Magnet ${Math.ceil(snap.activePowerups.coin_magnet)}s</span>`);
      if (snap.activePowerups.security_patch > 0) chips.push(`<span class="pu-chip green">Patch ${Math.ceil(snap.activePowerups.security_patch)}s</span>`);
      if (snap.activePowerups.double_xp > 0) chips.push(`<span class="pu-chip amber">2x XP ${Math.ceil(snap.activePowerups.double_xp)}s</span>`);
      this.els.powerups.innerHTML = chips.join('');
    }

    // Level 5 Boss Bar
    if (this.els.bossBarWrap) {
      this.els.bossBarWrap.classList.toggle('hidden', !snap.bossActive);
      if (snap.bossActive && this.els.bossBarFill) {
        const pct = Math.max(0, (snap.bossHP / Math.max(1, snap.bossMaxHP)) * 100);
        this.els.bossBarFill.style.width = `${pct}%`;
      }
    }
  }

  showDecisionGate(gate) {
    if (!gate) return;
    this.gateActive = true;
    this.hideAnswerFeedback();
    this.clearToasts();
    const laneNames = ['LEFT LANE', 'MIDDLE LANE', 'RIGHT LANE'];
    this.gateBanner.innerHTML = `
      <div class="gate-banner-inner">
        <div class="gate-banner-top">
          <span class="pill pill-cyan">CYBER DECISION CHALLENGE &bull; SLOW MOTION</span>
          <span class="gate-sub">Steer into the safest lane!</span>
        </div>
        <div class="gate-question">${this._esc(gate.question.question)}</div>
        <div class="gate-lanes-preview">
          ${gate.options.map((opt, idx) => `
            <div class="gate-lane-chip lane-${idx}">
              <span class="lane-tag">${laneNames[idx]}</span>
              <span class="lane-val">${this._esc(opt.text)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    this.gateBanner.classList.remove('hidden');
  }

  hideDecisionGate() {
    this.gateActive = false;
    this.gateBanner.classList.add('hidden');
  }

  showAnswerFeedback({ isCorrect, title, safeAnswer, explanation, bonusText = '', duration = 4600 }) {
    if (!this.answerBanner) return;
    if (this.answerTimer) clearTimeout(this.answerTimer);
    this.clearToasts();

    const isCompact = window.innerWidth <= 780;
    const effectiveDuration = isCompact ? Math.min(duration, 3600) : duration;

    this.answerBanner.className = `answer-feedback-banner ${isCorrect ? 'fb-correct' : 'fb-wrong'}`;
    this.answerBanner.innerHTML = `
      <div class="answer-fb-card">
        <div class="answer-fb-head">
          <span class="pill ${isCorrect ? 'pill-green' : 'pill-danger'}">${isCorrect ? 'CORRECT DECISION' : 'SECURITY MISTAKE'}</span>
          ${bonusText ? `<span class="answer-fb-bonus">${this._esc(bonusText)}</span>` : ''}
        </div>
        <div class="answer-fb-title">${this._esc(title)}</div>
        ${safeAnswer ? `<div class="answer-fb-safe">Safe Answer: <strong>${this._esc(safeAnswer)}</strong></div>` : ''}
        <p class="answer-fb-body">${this._esc(explanation)}</p>
      </div>
    `;

    this.answerTimer = setTimeout(() => {
      this.answerBanner.classList.add('fb-fade-out');
      setTimeout(() => {
        this.hideAnswerFeedback();
        this._flushPendingToasts();
      }, 320);
    }, effectiveDuration);
  }

  hideAnswerFeedback() {
    if (this.answerTimer) {
      clearTimeout(this.answerTimer);
      this.answerTimer = null;
    }
    if (this.answerBanner) {
      this.answerBanner.classList.add('hidden');
      this.answerBanner.classList.remove('fb-fade-out');
    }
  }

  clearToasts() {
    if (this.toastStack) {
      this.toastStack.innerHTML = '';
    }
  }

  _flushPendingToasts() {
    if (this.gateActive || !this.pendingToasts.length) return;
    const next = this.pendingToasts.shift();
    if (next) this.showToast(next);
  }

  showToast({ title, body, variant = 'info', duration = 4200 }) {
    if (!this.toastStack) return;

    // Never let notifications overlap an active Decision Gate question or Answer Feedback!
    const feedbackVisible = this.answerBanner && !this.answerBanner.classList.contains('hidden');
    if (this.gateActive || feedbackVisible) {
      // Queue important achievement/revival notifications for after the question/feedback clears
      if (variant === 'amber' || variant === 'success') {
        if (this.pendingToasts.length < 2) {
          this.pendingToasts.push({ title, body, variant, duration });
        }
      }
      return;
    }

    const isCompact = window.innerWidth <= 780;
    const maxVisible = isCompact ? 1 : 2;
    while (this.toastStack.children.length >= maxVisible) {
      this.toastStack.firstElementChild?.remove();
    }

    const effectiveDuration = isCompact ? Math.min(duration, 2800) : duration;
    const el = document.createElement('div');
    el.className = `cyber-toast toast-${variant}`;
    el.innerHTML = `
      <div class="toast-title">${this._esc(title)}</div>
      <div class="toast-body">${this._esc(body)}</div>
    `;
    this.toastStack.appendChild(el);
    setTimeout(() => {
      el.classList.add('fade-out');
      setTimeout(() => el.remove(), 300);
    }, effectiveDuration);
  }

  showPauseMenu() {
    this.overlay.innerHTML = `
      <div class="modal-card compact-modal">
        <span class="pill pill-cyan">MISSION PAUSED</span>
        <h2>Cyber Grid Suspended</h2>
        <p class="muted">Take a breather or review your controls before jumping back in.</p>
        <div class="modal-actions-col">
          <button id="pause-resume-btn" class="btn btn-primary">Resume Mission</button>
          <button id="pause-restart-btn" class="btn btn-secondary">Restart Level</button>
          <button id="pause-menu-btn" class="btn btn-ghost">Return to Main Menu</button>
        </div>
      </div>
    `;
    this.overlay.classList.remove('hidden');
    this.overlay.querySelector('#pause-resume-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onResume?.();
    });
    this.overlay.querySelector('#pause-restart-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onRestart?.();
    });
    this.overlay.querySelector('#pause-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onMainMenu?.();
    });
  }

  hideModal() {
    this.overlay.classList.add('hidden');
  }

  /**
   * Game-Over screen with optional ONE-TIME Cybersecurity Revival Challenge!
   */
  showGameOver(snapshot, revivalQuestion) {
    const canRevive = !snapshot.revivalUsed && Boolean(revivalQuestion);

    this.overlay.innerHTML = `
      <div class="modal-card gameover-modal scrollable">
        <span class="pill pill-danger">SYSTEM INTEGRITY DEPLETED</span>
        <h2>Mission Interrupted</h2>
        <div class="dual-score-grid">
          <div class="score-panel">
            <h4>Gameplay Performance</h4>
            <div class="metric-row"><span>Gameplay Score</span><strong>${Math.floor(snapshot.gameplayScore).toLocaleString()}</strong></div>
            <div class="metric-row"><span>Distance</span><strong>${Math.floor(snapshot.distance)}m</strong></div>
            <div class="metric-row"><span>Coins Collected</span><strong>${snapshot.coins}</strong></div>
          </div>
          <div class="score-panel academic-panel">
            <h4>Academic Assessment (Separate)</h4>
            <div class="metric-row"><span>Questions Attempted</span><strong>${snapshot.runAttempted}</strong></div>
            <div class="metric-row"><span>Correct Answers</span><strong>${snapshot.runCorrect}</strong></div>
            <div class="metric-row"><span>Accuracy</span><strong>${snapshot.accuracy}%</strong></div>
          </div>
        </div>

        ${canRevive ? `
          <div class="revival-box" id="revival-box">
            <div class="revival-head">
              <span class="pill pill-amber">CYBERSECURITY REVIVAL CHALLENGE (1x PER RUN)</span>
              <p>Answer this cybersecurity question correctly to restore shields &amp; continue your run!</p>
            </div>
            <p class="kc-question">${this._esc(revivalQuestion.question)}</p>
            <div class="kc-options" id="revival-options">
              ${revivalQuestion.options.map((opt, idx) => `
                <button class="kc-option-btn" data-idx="${idx}">
                  <span class="kc-letter">${String.fromCharCode(65 + idx)}</span>
                  <span class="kc-text">${this._esc(opt)}</span>
                </button>
              `).join('')}
            </div>
            <div class="kc-feedback hidden" id="revival-feedback"></div>
          </div>
        ` : `<p class="muted center-text">Revival challenge already used for this run.</p>`}

        <div class="modal-actions-row">
          <button id="go-restart-btn" class="btn btn-primary">Restart Mission</button>
          <button id="go-menu-btn" class="btn btn-ghost">Return to Main Menu</button>
        </div>
      </div>
    `;
    this.overlay.classList.remove('hidden');

    if (canRevive) {
      let resolved = false;
      const btns = this.overlay.querySelectorAll('#revival-options .kc-option-btn');
      const fb = this.overlay.querySelector('#revival-feedback');
      btns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (resolved) return;
          resolved = true;
          const idx = Number(btn.dataset.idx);
          const ok = idx === revivalQuestion.correctIndex;
          btns.forEach((b, i) => {
            b.disabled = true;
            if (i === revivalQuestion.correctIndex) b.classList.add('correct');
            else if (i === idx && !ok) b.classList.add('wrong');
          });

          storage.recordAnswer({
            levelId: snapshot.levelId,
            topic: revivalQuestion.topic,
            isCorrect: ok
          });

          fb.classList.remove('hidden');
          fb.className = `kc-feedback ${ok ? 'feedback-ok' : 'feedback-err'}`;
          if (ok) {
            audio.playSFX('correct');
            fb.innerHTML = `
              <strong>Revival Authorised!</strong>
              <p>${this._esc(revivalQuestion.correctExplanation)}</p>
              <button id="revive-continue-btn" class="btn btn-primary btn-sm" style="margin-top:10px;">Continue Run With Shield!</button>
            `;
            fb.querySelector('#revive-continue-btn').addEventListener('click', () => {
              this.overlay.classList.add('hidden');
              this.handlers.onRevive?.();
            });
          } else {
            audio.playSFX('wrong');
            fb.innerHTML = `
              <strong>Revival Failed</strong>
              <p>${this._esc(revivalQuestion.wrongExplanation)}</p>
            `;
          }
        });
      });
    }

    this.overlay.querySelector('#go-restart-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onRestart?.();
    });
    this.overlay.querySelector('#go-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onMainMenu?.();
    });
  }

  /**
   * Detailed End-of-Level Learning Performance Report!
   */
  showLevelReport({ report, newlyUnlocked, passingMark }) {
    const lvl = contentManager.getLevel(report.levelId);
    const nextLvl = report.levelId < 5 ? contentManager.getLevel(report.levelId + 1) : null;
    const isNextEnabled = nextLvl && storage.lecturerConfig.enabledLevels[nextLvl.id] !== false;
    const canGoNext = report.passed && nextLvl && isNextEnabled;

    const badgesHtml = newlyUnlocked.length > 0
      ? `<div class="new-badges-banner">
          <strong>New Achievement${newlyUnlocked.length > 1 ? 's' : ''} Unlocked:</strong>
          ${newlyUnlocked.map(b => `<span class="pill pill-amber">${this._esc(b.title)}</span>`).join(' ')}
        </div>`
      : '';

    this.overlay.innerHTML = `
      <div class="modal-card report-modal scrollable">
        <span class="pill ${report.passed ? 'pill-green' : 'pill-amber'}">
          ${report.passed ? 'MISSION PASSED &bull; COMPETENCY VERIFIED' : `ASSESSMENT BELOW ${passingMark}% THRESHOLD`}
        </span>
        <h2>Level ${lvl.id}: ${this._esc(lvl.name)} Report</h2>
        <p class="muted">${report.passed
          ? (lvl.id === 5 ? 'Congratulations, Cybersecurity Champion! ShadowNet Overlord has been neutralised!' : `Outstanding work! You met the ${passingMark}% academic mastery requirement and unlocked the next mission.`)
          : `You completed the run, but academic progression requires at least ${passingMark}% assessment accuracy (separate from gameplay score). Review the Knowledge Library and try again!`
        }</p>

        ${badgesHtml}

        <div class="dual-score-grid">
          <div class="score-panel">
            <h4>Gameplay Metrics</h4>
            <div class="metric-row"><span>Gameplay Score</span><strong>${report.gameplayScore.toLocaleString()}</strong></div>
            <div class="metric-row"><span>Distance Covered</span><strong>${report.distance}m</strong></div>
            <div class="metric-row"><span>Coins Earned</span><strong>+${report.coinsEarned}</strong></div>
            <div class="metric-row"><span>XP Earned</span><strong>+${report.xpEarned} XP</strong></div>
          </div>
          <div class="score-panel academic-panel">
            <h4>Academic Assessment</h4>
            <div class="metric-row"><span>Questions Attempted</span><strong>${report.questionsAttempted}</strong></div>
            <div class="metric-row"><span>Correct Answers</span><strong>${report.questionsCorrect}</strong></div>
            <div class="metric-row"><span>Assessment Accuracy</span><strong class="${report.passed ? 'text-green' : 'text-amber'}">${report.accuracy}%</strong></div>
            <div class="metric-row"><span>Passing Requirement</span><strong>${passingMark}%</strong></div>
          </div>
        </div>

        <div class="modal-actions-row">
          ${canGoNext ? `<button id="rep-next-btn" class="btn btn-primary">Launch Level ${nextLvl.id}: ${this._esc(nextLvl.name)}</button>` : ''}
          <button id="rep-replay-btn" class="btn btn-secondary">Replay Level ${lvl.id}</button>
          <button id="rep-dash-btn" class="btn btn-secondary">Open Student Dashboard</button>
          <button id="rep-menu-btn" class="btn btn-ghost">Main Menu</button>
        </div>
      </div>
    `;
    this.overlay.classList.remove('hidden');

    this.overlay.querySelector('#rep-next-btn')?.addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onStartLevel?.(nextLvl.id);
    });
    this.overlay.querySelector('#rep-replay-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onStartLevel?.(lvl.id);
    });
    this.overlay.querySelector('#rep-dash-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onOpenDashboard?.();
    });
    this.overlay.querySelector('#rep-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.overlay.classList.add('hidden');
      this.handlers.onMainMenu?.();
    });
  }

  _esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
