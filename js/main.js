/**
 * main.js
 * Application entry point for Cyber Surfers – Cybersecurity Learning Adventure.
 * Boots content JSON files, initialises the 3D WebGL engine, wires input/audio,
 * and coordinates screen navigation across Menus, Gameplay, Learning Checkpoints,
 * Student Dashboard, Knowledge Library, and Lecturer Mode.
 */

import { storage } from './core/storage.js';
import { contentManager } from './core/contentManager.js';
import { audio } from './core/audioManager.js';
import { InputManager } from './core/inputManager.js';
import { CyberSurfersEngine } from './game/engine.js';
import { MenuUI } from './ui/menuUI.js';
import { HudUI } from './ui/hudUI.js';
import { LearningUI } from './ui/learningUI.js';
import { DashboardUI } from './ui/dashboardUI.js';
import { LecturerUI } from './ui/lecturerUI.js';

class CyberSurfersApp {
  constructor() {
    this.engine = null;
    this.input = new InputManager();
    this.learningUI = new LearningUI();
    this.currentView = 'main';
    this.activeLevelId = 1;
    this.revivalUsedQuestions = new Set();

    this.screens = {
      main: document.getElementById('main-menu-screen'),
      levels: document.getElementById('levels-screen'),
      characters: document.getElementById('characters-screen'),
      library: document.getElementById('library-screen'),
      dashboard: document.getElementById('dashboard-screen'),
      leaderboard: document.getElementById('leaderboard-screen'),
      lecturer: document.getElementById('lecturer-screen'),
      settings: document.getElementById('settings-screen'),
      howto: document.getElementById('howto-screen')
    };

    this.menuUI = new MenuUI({
      onNavigate: (view) => this.navigate(view),
      onStartLevel: (lvlId) => this.startMission(lvlId),
      onPreviewCharacter: (charId) => {
        const ch = contentManager.getCharacter(charId);
        if (ch && this.engine) this.engine.setCharacter(ch);
      },
      onPreviewPose: (pose) => this.engine?.setPreviewPose(pose),
      onSpinCharacter: (rad) => this.engine?.nudgeShowcaseSpin(rad),
      onToggleAutoSpin: () => this.engine?.toggleShowcaseAutoSpin(),
      onSettingsChanged: (settings) => {
        this.applyAccessibilityClasses(settings);
        this.engine?.applyGraphicsSettings();
        this.hudUI?.updateMobileControlsVisibility(this.engine?.mode === 'playing');
      }
    });

    this.dashboardUI = new DashboardUI(() => this.navigate('main'));

    this.lecturerUI = new LecturerUI({
      onBack: () => this.navigate('main'),
      onPreviewCard: (card) => this.learningUI.openReadOnlyCard(card)
    });

    this.hudUI = new HudUI({
      onPause: () => this.togglePause(),
      onResume: () => {
        this.engine.resume();
        this.input.setEnabled(true);
      },
      onRestart: () => this.startMission(this.activeLevelId),
      onMainMenu: () => this.returnToMainMenu(),
      onStartLevel: (lvlId) => this.startMission(lvlId),
      onOpenDashboard: () => {
        this.hudUI.showHUD(false);
        this.input.setEnabled(false);
        audio.startMenuMusic();
        this.engine.enterMenuShowcase();
        this.navigate('dashboard');
      },
      onRevive: () => {
        this.engine.revivePlayer();
        this.input.setEnabled(true);
        this.hudUI.showToast({
          title: 'Cyber Revival Successful!',
          body: 'Firewall Shield restored & temporary invulnerability activated!',
          variant: 'success'
        });
      },
      onTouchAction: (act) => this.input.trigger(act)
    });

    // Global Input Binding
    this.input.onAction((action) => {
      if (action === 'pause') {
        if (this.engine && (this.engine.mode === 'playing' || this.engine.mode === 'paused')) {
          this.togglePause();
        }
        return;
      }
      this.engine?.handleAction(action);
    });

    // Keep mobile touch controls visibility in sync on resize / orientation change
    window.addEventListener('resize', () => {
      this.hudUI?.updateMobileControlsVisibility(this.engine?.mode === 'playing');
    });
  }

  async boot() {
    const bar = document.getElementById('loading-bar-fill');
    const status = document.getElementById('loading-status');

    try {
      bar.style.width = '25%';
      status.textContent = 'Loading cybersecurity curriculum & question banks...';
      await contentManager.loadAll();

      bar.style.width = '65%';
      status.textContent = 'Initialising Three.js WebGL 3D Cyber Grid...';

      const canvas = document.getElementById('game-canvas');
      this.engine = new CyberSurfersEngine(canvas, {
        onHUDUpdate: (snap) => this.hudUI.update(snap),
        onPowerupCollected: (info) => {
          this.hudUI.showToast({
            title: `Power-Up: ${info.name}`,
            body: `${info.gameplayEffect} — ${info.educationalNote}`,
            variant: 'info',
            duration: 5000
          });
        },
        onDecisionGateActive: (gate) => {
          this.hudUI.showDecisionGate(gate);
        },
        onDecisionGateResolved: (res) => {
          this.hudUI.hideDecisionGate();
          if (res.isCorrect) {
            const puText = res.rewardPowerup ? `+${res.awardedXP} XP • Bonus ${res.rewardPowerup.name}!` : `+${res.awardedXP} XP`;
            this.hudUI.showAnswerFeedback({
              isCorrect: true,
              title: `Great Move: ${res.correctOption.text}`,
              safeAnswer: null,
              explanation: res.question.correctExplanation,
              bonusText: puText,
              duration: 4600
            });
          } else {
            this.hudUI.showAnswerFeedback({
              isCorrect: false,
              title: 'Watch Out — Shield / Health Reduced!',
              safeAnswer: res.correctOption.text,
              explanation: res.question.wrongExplanation,
              bonusText: 'Learn & Keep Running',
              duration: 5200
            });
          }
        },
        onCheckpointReached: (meta) => {
          this.input.setEnabled(false);
          this.hudUI.hideDecisionGate();
          const levelCards = contentManager.getCardsForLevel(meta.levelId);
          const cardIdx = (meta.checkpointIndex - 1) % Math.max(1, levelCards.length);
          const card = levelCards[cardIdx] || contentManager.cards[0];

          this.learningUI.openCheckpoint(card, meta, ({ card: doneCard, isCorrect, isFinalCheckpoint }) => {
            this.engine.recordAcademicResultFromCheckpoint({
              topic: doneCard.topic,
              isCorrect,
              xpBonus: 100
            });

            if (isFinalCheckpoint) {
              this.engine.completeLevelNow();
            } else {
              this.engine.resume();
              this.input.setEnabled(true);
            }
          });
        },
        onAchievementsUnlocked: (list) => {
          for (const ach of list) {
            this.hudUI.showToast({
              title: `Achievement Unlocked: ${ach.title}`,
              body: ach.desc,
              variant: 'amber',
              duration: 5200
            });
          }
        },
        onGameOver: (snapshot) => {
          this.input.setEnabled(false);
          this.hudUI.hideDecisionGate();
          // Pick a revival question from current level (preferring scenario / mcq / threat_id)
          const pool = contentManager.getQuestionsForLevel(snapshot.levelId);
          const q = pool.length ? pool[Math.floor(Math.random() * pool.length)] : contentManager.questions[0];
          this.hudUI.showGameOver(snapshot, q);
        },
        onLevelComplete: (snapshot) => {
          this.input.setEnabled(false);
          this.hudUI.hideDecisionGate();
          const lvl = contentManager.getLevel(snapshot.levelId);
          const passMark = storage.lecturerConfig.passingMark || 70;
          const passedBonusCoins = snapshot.accuracy >= passMark ? (lvl.rewardCoins || 200) : 0;
          const passedBonusXP = snapshot.accuracy >= passMark ? (lvl.rewardXP || 300) : 0;

          const result = storage.recordRunCompletion({
            levelId: snapshot.levelId,
            gameplayScore: snapshot.gameplayScore,
            distance: snapshot.distance,
            coinsEarned: snapshot.coins + passedBonusCoins,
            xpEarned: snapshot.xp + passedBonusXP,
            runAttempted: snapshot.runAttempted,
            runCorrect: snapshot.runCorrect,
            bossDefeated: snapshot.bossDefeated
          });
          this.hudUI.showLevelReport(result);
        }
      });

      this.applyAccessibilityClasses(storage.settings);
      this.engine.enterMenuShowcase(storage.profile.currentLevel || 1);
      audio.armAutoStartMenu();

      bar.style.width = '100%';
      status.textContent = 'Grid Online. Ready to deploy!';

      setTimeout(() => {
        const loader = document.getElementById('loading-screen');
        loader.classList.add('fade-out');
        setTimeout(() => loader.classList.add('hidden'), 450);
        this.navigate('main');
      }, 450);
    } catch (err) {
      console.error('Boot error:', err);
      status.textContent = `Startup Error: ${err.message}. Ensure the app is launched via a local HTTP server (see README.md).`;
      bar.style.background = '#ff2a5f';
    }
  }

  applyAccessibilityClasses(settings) {
    document.body.classList.toggle('high-contrast', Boolean(settings.highContrast));
    document.body.classList.toggle('large-text', Boolean(settings.largeText));
    document.body.classList.toggle('reduced-motion', Boolean(settings.reducedMotion));
  }

  hideAllScreens() {
    Object.values(this.screens).forEach(el => el.classList.add('hidden'));
  }

  navigate(view) {
    this.currentView = view;
    this.hideAllScreens();
    this.hudUI.showHUD(false);
    this.input.setEnabled(false);

    if (view === 'main') {
      this.engine?.setShowcaseView('menu');
      this.menuUI.renderMainMenu();
      this.screens.main.classList.remove('hidden');
    } else if (view === 'levels') {
      this.engine?.setShowcaseView('menu');
      this.menuUI.renderLevels();
      this.screens.levels.classList.remove('hidden');
    } else if (view === 'characters') {
      this.engine?.setShowcaseView('locker');
      this.menuUI.renderCharacters();
      this.screens.characters.classList.remove('hidden');
    } else if (view === 'library') {
      this.learningUI.renderLibrary(() => this.navigate('main'));
      this.screens.library.classList.remove('hidden');
    } else if (view === 'dashboard') {
      this.dashboardUI.render();
      this.screens.dashboard.classList.remove('hidden');
    } else if (view === 'leaderboard') {
      this.menuUI.renderLeaderboard();
      this.screens.leaderboard.classList.remove('hidden');
    } else if (view === 'lecturer') {
      this.lecturerUI.render();
      this.screens.lecturer.classList.remove('hidden');
    } else if (view === 'settings') {
      this.menuUI.renderSettings();
      this.screens.settings.classList.remove('hidden');
    } else if (view === 'howto') {
      this.menuUI.renderHowToPlay();
      this.screens.howto.classList.remove('hidden');
    }
  }

  startMission(levelId) {
    const cfg = storage.lecturerConfig;
    if (cfg.enabledLevels[levelId] === false) {
      alert(`Level ${levelId} is currently disabled in Lecturer Mode.`);
      return;
    }
    this.activeLevelId = levelId;
    storage.profile.currentLevel = levelId;
    storage.saveProfile();

    this.hideAllScreens();
    this.hudUI.showHUD(true);
    this.engine.setCharacter(contentManager.getCharacter(storage.profile.selectedCharacter));
    this.engine.startLevel(levelId);
    this.input.setEnabled(true);

    const lvl = contentManager.getLevel(levelId);
    this.hudUI.showToast({
      title: `Mission ${lvl.id} Engaged: ${lvl.name}`,
      body: `${lvl.subtitle} — First Learning Checkpoint at ${cfg.checkpointDistance || 500}m!`,
      variant: 'info',
      duration: 4200
    });
  }

  togglePause() {
    if (!this.engine) return;
    if (this.engine.mode === 'playing') {
      this.engine.pause('paused');
      this.input.setEnabled(false);
      this.hudUI.showPauseMenu();
    } else if (this.engine.mode === 'paused') {
      this.hudUI.hideModal();
      this.engine.resume();
      this.input.setEnabled(true);
    }
  }

  returnToMainMenu() {
    audio.startMenuMusic();
    this.hudUI.showHUD(false);
    this.input.setEnabled(false);
    this.engine.enterMenuShowcase(storage.profile.currentLevel || 1);
    this.navigate('main');
  }
}

const app = new CyberSurfersApp();
window.__cyberSurfersApp = app; // Helpful for debugging & automated verification
app.boot();
