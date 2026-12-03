/**
 * engine.js
 * Core Three.js WebGL 3D endless runner engine for Cyber Surfers.
 * Orchestrates rendering, dynamic chase/menu camera, player movement/physics,
 * obstacles, coins, power-ups, 500m learning checkpoints, 3-lane decision gates,
 * Level 5 boss battle, and revival flow.
 */

import * as THREE from 'three';
import { createCyberCharacter } from './characterBuilder.js';
import { CyberEnvironment, LANE_POSITIONS } from './environment.js';
import { ObstacleManager } from './obstacles.js';
import { CollectibleManager, POWERUP_IDS } from './collectibles.js';
import { DecisionGateManager } from './decisionGates.js';
import { ParticleSystem } from './particles.js';
import { CyberBoss } from './bossBattle.js';
import { CosmicSky } from './cosmicSky.js';
import { storage } from '../core/storage.js';
import { audio } from '../core/audioManager.js';
import { contentManager } from '../core/contentManager.js';

export class CyberSurfersEngine {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // Scene & Camera (extended far plane for cosmic galaxy dome & planets)
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 460);
    this.camera.position.set(0, 4.6, 8.2);

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0x80d8ff, 0x101830, 0.95);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    this.dirLight.position.set(8, 18, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 60;
    this.dirLight.shadow.camera.left = -16;
    this.dirLight.shadow.camera.right = 16;
    this.dirLight.shadow.camera.top = 18;
    this.dirLight.shadow.camera.bottom = -16;
    this.scene.add(this.dirLight);

    // Colorful studio rim lights for hero menu showcase
    this.rimLightCyan = new THREE.PointLight(0x00f5ff, 3.2, 18);
    this.rimLightCyan.position.set(-3.2, 2.8, 2.5);
    this.scene.add(this.rimLightCyan);

    this.rimLightCoral = new THREE.PointLight(0xff4fd8, 2.8, 18);
    this.rimLightCoral.position.set(3.4, 2.6, 2.2);
    this.scene.add(this.rimLightCoral);

    this.playerGlow = new THREE.PointLight(0x00e5ff, 2.4, 16);
    this.playerGlow.position.set(0, 2.5, 2.2);
    this.scene.add(this.playerGlow);

    // Subsystems
    this.cosmicSky = new CosmicSky(this.scene);
    this.environment = new CyberEnvironment(this.scene);
    this.obstacles = new ObstacleManager(this.scene);
    this.collectibles = new CollectibleManager(this.scene);
    this.decisionGates = new DecisionGateManager(this.scene);
    this.particles = new ParticleSystem(this.scene);
    this.boss = new CyberBoss(this.scene);

    // Character
    this.character = null;
    this.setCharacter(contentManager.getCharacter(storage.profile.selectedCharacter));

    // Engine Mode: 'menu' | 'playing' | 'paused' | 'checkpoint' | 'gameover' | 'victory'
    this.mode = 'menu';
    this.showcaseView = 'menu'; // 'menu' | 'locker'
    this.previewPose = 'idle'; // 'idle' | 'run' | 'jump' | 'slide' | 'shield'
    this.autoSpinShowcase = false;
    this.menuOrbitAngle = 0;
    this.menuCharSpin = 0;
    this._draggingMenu = false;
    this._dragLastX = 0;
    this._bindMenuDragSpin();

    // Run State
    this.levelConfig = null;
    this.resetRunState();

    // Graphics quality & resize (including mobile orientation & visualViewport changes)
    this.isPortrait = window.innerHeight > window.innerWidth;
    this.portraitFactor = 0;
    this.applyGraphicsSettings();
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
    window.addEventListener('orientationchange', () => setTimeout(this._onResize, 120));
    window.visualViewport?.addEventListener('resize', this._onResize);
    this._onResize();

    // Main loop
    this.lastTime = performance.now();
    this._loop = this._loop.bind(this);
    this.rafId = requestAnimationFrame(this._loop);
  }

  resetRunState() {
    this.player = {
      lane: 1, // 0=left, 1=mid, 2=right
      x: 0,
      y: 0,
      z: 0,
      vy: 0,
      laneVelocity: 0,
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      invulnerableTimer: 0
    };

    this.stats = {
      levelId: 1,
      distance: 0,
      targetDistance: 2500,
      gameplayScore: 0,
      coins: 0,
      xp: 0,
      health: 3,
      maxHealth: 3,
      shieldCharges: 0, // Firewall Shield
      mfaCharges: 0, // MFA Token extra layer
      runAttempted: 0,
      runCorrect: 0,
      checkpointsCompleted: 0,
      nextCheckpointAt: 500,
      nextGateAt: 230,
      revivalUsed: false,
      bossActive: false,
      bossDefeated: false,
      speed: 20,
      baseSpeed: 20,
      maxSpeed: 36
    };

    this.activePowerups = {
      coin_magnet: 0,
      security_patch: 0,
      double_xp: 0
    };

    this.cameraShake = 0;
    this.gateClearCooldown = 0;
    this.smokeTimer = 0;
    this.sparkleTimer = 0;
  }

  applyGraphicsSettings() {
    const q = storage.settings.graphicsQuality || 'high';
    const dpr = window.devicePixelRatio || 1;
    if (q === 'low') {
      this.renderer.setPixelRatio(Math.min(dpr, 1));
      this.renderer.shadowMap.enabled = false;
    } else if (q === 'medium') {
      this.renderer.setPixelRatio(Math.min(dpr, 1.5));
      this.renderer.shadowMap.enabled = true;
    } else {
      this.renderer.setPixelRatio(Math.min(dpr, 2));
      this.renderer.shadowMap.enabled = true;
    }
    this._onResize();
  }

  _onResize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    this.isPortrait = h > w;
    // Smooth 0..1 factor as aspect narrows from 0.90 (square/tablet) down to 0.45 (tall phone)
    this.portraitFactor = Math.max(0, Math.min(1, (0.9 - aspect) / 0.45));

    this.camera.aspect = aspect;
    // Dynamically widen vertical FOV on portrait screens so all 3 lanes stay crisp and visible
    this.camera.fov = Math.round(62 + this.portraitFactor * 16);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setCharacter(charConfig) {
    this.activeCharConfig = charConfig;
    if (this.character) {
      this.scene.remove(this.character.root);
    }
    this.character = createCyberCharacter(charConfig);
    this.character.root.position.set(0, this.mode === 'menu' ? 0.06 : 0, 0);
    // Face camera in menu showcase; face down track (-Z) during gameplay
    this.character.root.rotation.y = this.mode === 'menu' ? (0.12 + this.menuCharSpin) : Math.PI;
    this.scene.add(this.character.root);
    if (charConfig && charConfig.primaryColor) {
      this.playerGlow.color.set(charConfig.primaryColor);
    }
  }

  _bindMenuDragSpin() {
    window.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'menu') return;
      if (e.target && e.target.closest && e.target.closest('button, input, select, a, .panel-shell, .daily-widget, .modal-card, .locker-dock')) return;
      this._draggingMenu = true;
      this._dragLastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this._draggingMenu || this.mode !== 'menu') return;
      const dx = e.clientX - this._dragLastX;
      this._dragLastX = e.clientX;
      this.menuCharSpin += dx * 0.012;
    });
    window.addEventListener('pointerup', () => {
      this._draggingMenu = false;
    });
    window.addEventListener('pointercancel', () => {
      this._draggingMenu = false;
    });
  }

  setShowcaseView(view = 'menu') {
    this.showcaseView = view;
    if (view === 'menu') {
      this.previewPose = 'idle';
      this.autoSpinShowcase = false;
      this.menuCharSpin = 0;
    } else {
      this.menuCharSpin = 0.25;
    }
  }

  setPreviewPose(pose = 'idle') {
    this.previewPose = pose;
  }

  nudgeShowcaseSpin(rad) {
    this.menuCharSpin += rad;
  }

  toggleShowcaseAutoSpin() {
    this.autoSpinShowcase = !this.autoSpinShowcase;
    return this.autoSpinShowcase;
  }

  enterMenuShowcase(levelId = null) {
    this.mode = 'menu';
    this.showcaseView = 'menu';
    this.previewPose = 'idle';
    this.autoSpinShowcase = false;
    this.menuCharSpin = 0;
    this.obstacles.clear();
    this.collectibles.clear();
    this.decisionGates.clear();
    this.particles.clear();
    this.boss.deactivate();

    // Refreshing, vibrant panoramic cosmic-galaxy lobby showcase!
    this.environment.buildLevelEnvironment({
      id: 1,
      openSkyMode: true,
      theme: {
        skyColor: '#120d42',
        fogColor: '#1a1c5e',
        trackColor: '#182b5c',
        primaryNeon: '#00f5d4',
        secondaryNeon: '#ff4fd8',
        buildingColor: '#1d3268'
      }
    });
    this.particles.setThemeColor('#ffd166');

    // Brighten hero showcase lights so the 3D character pops vibrantly
    this.hemiLight.color.set('#b8f2ff');
    this.hemiLight.groundColor.set('#2b2d6e');
    this.hemiLight.intensity = 1.45;
    this.dirLight.intensity = 1.75;
    this.dirLight.position.set(5, 11, 10);
    this.rimLightCyan.intensity = 3.8;
    this.rimLightCoral.intensity = 3.2;

    this.character.root.position.set(0, 0.06, 0);
    this.character.root.rotation.y = 0.12;
  }

  startLevel(levelId) {
    // Restore crisp gameplay lighting
    this.hemiLight.color.set('#80d8ff');
    this.hemiLight.groundColor.set('#101830');
    this.hemiLight.intensity = 0.95;
    this.dirLight.intensity = 1.35;
    this.dirLight.position.set(8, 18, 12);
    this.rimLightCyan.intensity = 0.5;
    this.rimLightCoral.intensity = 0.4;

    const lvl = contentManager.getLevel(levelId);
    this.levelConfig = lvl;
    this.resetRunState();

    const cfg = storage.lecturerConfig;
    const speedSetting = storage.settings.gameSpeed || 'normal';
    const speedMult = speedSetting === 'relaxed' ? 0.84 : (speedSetting === 'turbo' ? 1.18 : 1.0);
    const diffMult = cfg.difficulty === 'easy' ? 0.88 : (cfg.difficulty === 'hard' ? 1.16 : 1.0);

    const checkpointDist = Math.max(200, Number(cfg.checkpointDistance) || 500);
    this.stats.levelId = lvl.id;
    this.stats.baseSpeed = (lvl.baseSpeed || 20) * speedMult * diffMult;
    this.stats.maxSpeed = (lvl.maxSpeed || 35) * speedMult * diffMult;
    this.stats.speed = this.stats.baseSpeed;
    this.stats.nextCheckpointAt = checkpointDist;
    this.stats.targetDistance = checkpointDist * 5; // 5 learning checkpoints per level!
    this.stats.nextGateAt = Math.round(checkpointDist * 0.45);
    this.stats.checkpointInterval = checkpointDist;
    this.stats.difficultyMult = diffMult;

    this.environment.buildLevelEnvironment(lvl);
    this.cosmicSky.scheduleQuickDragon(4.0);
    this.obstacles.setLevelTheme(lvl);
    this.particles.setThemeColor(lvl.theme.primaryNeon);
    this.obstacles.clear();
    this.collectibles.clear();
    this.decisionGates.clear();
    this.decisionGates.resetUsed();
    this.particles.clear();
    this.boss.deactivate();

    // Level 5 activates the ShadowNet Overlord Boss!
    if (lvl.id === 5) {
      this.stats.bossActive = true;
      this.boss.activate(5);
    }

    this.character.root.position.set(0, 0, 0);
    this.character.root.rotation.y = Math.PI; // Face down the cyber highway (-Z)
    this.obstacles.pauseSpawning = false;

    this.mode = 'playing';
    audio.setDucked(false);
    audio.startMusic(lvl.id);
    audio.setLevelTheme(lvl.id);

    this._emitHUD();
  }

  pause(reason = 'paused') {
    if (this.mode !== 'playing') return;
    this.mode = reason;
    audio.setDucked(true);
  }

  resume() {
    if (this.mode === 'paused' || this.mode === 'checkpoint') {
      this.mode = 'playing';
      this.lastTime = performance.now();
      audio.setDucked(false);
      // Clear immediate danger directly in front of player upon resuming
      this.obstacles.clearNearby(-28, 6);
    }
  }

  revivePlayer() {
    this.stats.revivalUsed = true;
    this.stats.health = 2;
    this.stats.shieldCharges = Math.max(1, this.stats.shieldCharges);
    this.player.invulnerableTimer = 3.0;
    this.obstacles.clearNearby(-55, 8, pos => this.particles.burst(pos, 0x00e5ff, 8, 5));
    this.particles.spawnShockwave(new THREE.Vector3(this.player.x, 0.2, 0), 0x00e5ff, 16);
    this.mode = 'playing';
    this.lastTime = performance.now();
    audio.setDucked(false);
    audio.playSFX('powerup');
    this._emitHUD();
  }

  handleAction(action) {
    if (this.mode !== 'playing') return;

    if (action === 'left') {
      if (this.player.lane > 0) {
        this.player.lane -= 1;
        audio.playSFX('lane');
      }
    } else if (action === 'right') {
      if (this.player.lane < 2) {
        this.player.lane += 1;
        audio.playSFX('lane');
      }
    } else if (action === 'jump') {
      if (!this.player.isJumping) {
        this.player.isJumping = true;
        this.player.isSliding = false;
        this.player.slideTimer = 0;
        this.player.vy = 14.8;
        audio.playSFX('jump');
        this.particles.burst(new THREE.Vector3(this.player.x, 0.2, 0), 0x00e5ff, 10, 4.5);
      }
    } else if (action === 'slide') {
      if (this.player.isJumping) {
        // Fast-fall slam into slide!
        this.player.vy = -24;
      }
      this.player.isSliding = true;
      this.player.slideTimer = 0.72;
      audio.playSFX('slide');
    }
  }

  applyPowerup(type, showToast = true) {
    const info = contentManager.getPowerup(type);
    if (type === 'firewall_shield') {
      this.stats.shieldCharges = Math.min(2, this.stats.shieldCharges + 1);
    } else if (type === 'mfa_token') {
      this.stats.mfaCharges = Math.min(2, this.stats.mfaCharges + 1);
    } else if (type === 'antivirus_blast') {
      audio.playSFX('blast');
      this.particles.spawnShockwave(new THREE.Vector3(this.player.x, 0.3, 0), 0xff3d71, 22);
      const cleared = this.obstacles.clearNearby(-75, 5, pos => {
        this.particles.burst(pos, 0x00ffaa, 10, 6);
      });
      this.stats.gameplayScore += cleared * 50;
    } else if (type === 'coin_magnet') {
      this.activePowerups.coin_magnet = 11;
    } else if (type === 'encryption_key') {
      storage.profile.encryptionKeysCollected = (storage.profile.encryptionKeysCollected || 0) + 1;
      storage.evaluateAchievements();
      storage.saveProfile();
      this.collectibles.spawnEncryptedBonusArea();
      this.stats.xp += this.activePowerups.double_xp > 0 ? 100 : 50;
    } else if (type === 'security_patch') {
      this.activePowerups.security_patch = 10;
    } else if (type === 'double_xp') {
      this.activePowerups.double_xp = 14;
    }

    if (showToast && this.callbacks.onPowerupCollected && info) {
      this.callbacks.onPowerupCollected(info);
    }
    this._emitHUD();
  }

  _damagePlayer(reason = 'obstacle') {
    if (this.player.invulnerableTimer > 0 && reason === 'obstacle') return;

    // Security Patch absorbs vulnerability/obstacle impacts while active
    if (this.activePowerups.security_patch > 0 && reason === 'obstacle') {
      audio.playSFX('shield');
      this.particles.burst(new THREE.Vector3(this.player.x, 1.1, 0), 0x00e676, 16, 6);
      this.player.invulnerableTimer = 0.9;
      return;
    }

    // Firewall Shield blocks 1 hit first
    if (this.stats.shieldCharges > 0) {
      this.stats.shieldCharges -= 1;
      this.player.invulnerableTimer = 1.4;
      this.cameraShake = 0.28;
      audio.playSFX('shield');
      this.particles.burst(new THREE.Vector3(this.player.x, 1.1, 0), 0x00e5ff, 22, 7);
      this._emitHUD();
      return;
    }

    // MFA Token provides a second defensive layer
    if (this.stats.mfaCharges > 0) {
      this.stats.mfaCharges -= 1;
      this.player.invulnerableTimer = 1.4;
      this.cameraShake = 0.28;
      audio.playSFX('shield');
      this.particles.burst(new THREE.Vector3(this.player.x, 1.1, 0), 0xffd54f, 22, 7);
      this._emitHUD();
      return;
    }

    // Lose health
    this.stats.health = Math.max(0, this.stats.health - 1);
    this.player.invulnerableTimer = 1.65;
    this.cameraShake = 0.45;
    audio.playSFX('hit');
    this.particles.burst(new THREE.Vector3(this.player.x, 1.0, 0), 0xff2a5f, 24, 7.5);
    this._emitHUD();

    if (this.stats.health <= 0) {
      this.mode = 'gameover';
      audio.setDucked(true);
      if (this.callbacks.onGameOver) {
        this.callbacks.onGameOver(this.getRunSnapshot());
      }
    }
  }

  _spawnNextDecisionGate() {
    const pool = contentManager.getGateQuestionsForLevel(this.stats.levelId);
    if (!pool.length) return;
    let candidates = pool.filter(q => !this.decisionGates.usedQuestionIds.has(q.id));
    if (!candidates.length) {
      this.decisionGates.resetUsed();
      candidates = pool;
    }
    const chosenQ = candidates[Math.floor(Math.random() * candidates.length)];
    // Pause obstacle spawning & clear runway so decision gate is completely fair
    this.obstacles.pauseSpawning = true;
    this.obstacles.clearNearby(-115, -40);
    const gate = this.decisionGates.spawnGate(chosenQ, -102);
    if (gate && this.callbacks.onDecisionGateActive) {
      this.callbacks.onDecisionGateActive(gate);
    }
  }

  recordAcademicResultFromCheckpoint({ topic, isCorrect, xpBonus = 100 }) {
    this.stats.runAttempted += 1;
    if (isCorrect) {
      this.stats.runCorrect += 1;
      const mult = this.activePowerups.double_xp > 0 ? 2 : 1;
      this.stats.xp += xpBonus * mult;
    }
    const unlocked = storage.recordAnswer({
      levelId: this.stats.levelId,
      topic,
      isCorrect
    });
    if (unlocked.length > 0 && this.callbacks.onAchievementsUnlocked) {
      this.callbacks.onAchievementsUnlocked(unlocked);
    }

    // Level 5 Boss takes damage on every correct checkpoint/decision answer!
    if (this.stats.bossActive && isCorrect) {
      const defeated = this.boss.takeDamage(new THREE.Vector3(this.player.x, 1.2, 0));
      if (defeated) {
        this.stats.bossDefeated = true;
      }
    }

    this._emitHUD();
  }

  completeLevelNow() {
    this.mode = 'victory';
    audio.setDucked(true);
    audio.playSFX('powerup');
    if (this.stats.bossActive) {
      this.stats.bossDefeated = this.stats.runCorrect >= Math.ceil(this.stats.runAttempted * 0.7);
      if (this.stats.bossDefeated) {
        this.boss.hp = 0;
        this.boss.active = false;
      }
    }
    if (this.callbacks.onLevelComplete) {
      this.callbacks.onLevelComplete(this.getRunSnapshot());
    }
  }

  getRunSnapshot() {
    return {
      ...this.stats,
      accuracy: this.stats.runAttempted > 0
        ? Math.round((this.stats.runCorrect / this.stats.runAttempted) * 100)
        : 0,
      bossHP: this.boss.hp,
      bossMaxHP: this.boss.maxHP
    };
  }

  _emitHUD() {
    if (this.callbacks.onHUDUpdate) {
      this.callbacks.onHUDUpdate({
        ...this.getRunSnapshot(),
        activePowerups: { ...this.activePowerups }
      });
    }
  }

  _getPlayerHitbox() {
    const halfW = 0.42;
    const height = this.player.isSliding ? 0.82 : 1.82;
    const halfD = 0.38;
    return {
      minX: this.player.x - halfW,
      maxX: this.player.x + halfW,
      minY: this.player.y + 0.05,
      maxY: this.player.y + height,
      minZ: -halfD,
      maxZ: halfD
    };
  }

  _loop(now) {
    this.rafId = requestAnimationFrame(this._loop);
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (this.mode === 'menu') {
      this._updateMenuShowcase(dt);
    } else if (this.mode === 'playing') {
      this._updateGameplay(dt);
    } else {
      // Subtle ambient render while paused / checkpoint modal open
      this.cosmicSky.update(dt * 0.45);
      this.particles.update(dt * 0.25, 4);
      this.boss.update(dt * 0.4);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateMenuShowcase(dt) {
    this.menuOrbitAngle += dt * 0.42;
    this.cosmicSky.update(dt);
    const trackSpeed = this.previewPose === 'run' ? 20 : 11;
    this.environment.update(dt, trackSpeed);
    this.particles.update(dt, trackSpeed);

    const isLocker = this.showcaseView === 'locker';
    const animMode = this.previewPose === 'shield' ? 'idle' : this.previewPose;
    this.character.updateAnimation(dt, {
      mode: animMode,
      speedFactor: 1.05,
      hasShield: this.previewPose === 'shield',
      hasMFA: this.previewPose === 'shield',
      hasPatch: false
    });

    // Lift character subtly during jump preview so they float dynamically
    if (isLocker && this.previewPose === 'jump') {
      this.character.root.position.y = 0.42 + Math.abs(Math.sin(this.menuOrbitAngle * 4.5)) * 0.55;
    } else {
      this.character.root.position.y = 0.06;
    }

    // Emit subtle light smoke & neon sparkles when previewing Run or Slide poses in the 3D Locker!
    if (isLocker && (this.previewPose === 'run' || this.previewPose === 'slide')) {
      this.smokeTimer = (this.smokeTimer || 0) - dt;
      if (this.smokeTimer <= 0) {
        this.particles.spawnRunSmoke(new THREE.Vector3(0, 0.05, 0), 0xdbf4ff, this.previewPose === 'slide');
        this.smokeTimer = this.previewPose === 'slide' ? 0.045 : 0.085;
      }
      this.sparkleTimer = (this.sparkleTimer || 0) - dt;
      if (this.sparkleTimer <= 0) {
        const sparkColors = [
          this.activeCharConfig?.primaryColor || '#00f5ff',
          this.activeCharConfig?.accentColor || '#ff4fd8',
          '#ffffff'
        ];
        this.particles.spawnRunSparkles(new THREE.Vector3(0, 0.05, 0), sparkColors, this.previewPose === 'slide');
        this.sparkleTimer = this.previewPose === 'slide' ? 0.032 : 0.05;
      }
    }

    if (isLocker && this.autoSpinShowcase && !this._draggingMenu) {
      this.menuCharSpin += dt * 1.15;
    }

    const reduced = storage.settings.reducedMotion;
    const baseSway = (reduced || isLocker) ? 0.12 : Math.sin(this.menuOrbitAngle * 0.7) * 0.28;
    const targetRotY = baseSway + this.menuCharSpin;
    this.character.root.rotation.y += (targetRotY - this.character.root.rotation.y) * Math.min(1, dt * 10);

    if (isLocker) {
      // Shift camera target right on desktop; frame upper stage on mobile portrait above the bottom dock!
      const isWide = window.innerWidth > 900;
      const targetCamX = isWide ? 1.18 : 0;
      const targetLookX = isWide ? 1.18 : 0;
      const targetCamY = isWide ? 1.48 : (this.isPortrait ? 1.42 : 1.48);
      const targetCamZ = isWide ? 3.85 : (this.isPortrait ? 5.35 : 4.7);
      const targetLookY = isWide ? 1.12 : (this.isPortrait ? 0.55 : 1.02);
      this.camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), Math.min(1, dt * 6));
      this.camera.lookAt(targetLookX, targetLookY, -2);
    } else {
      // Frame the hero full-body right in center stage with wide cosmic sky above & around!
      const camX = reduced ? 0 : Math.sin(this.menuOrbitAngle * 0.5) * (this.isPortrait ? 0.3 : 0.65);
      const camY = (this.isPortrait ? 1.48 : 1.52) + (reduced ? 0 : Math.sin(this.menuOrbitAngle * 0.9) * 0.06);
      const camZ = this.isPortrait ? (4.55 + this.portraitFactor * 0.55) : (window.innerWidth < 680 ? 5.3 : 4.35);
      this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 5));
      if (this.isPortrait) {
        // Center hero cleanly in the open middle viewport above the switcher & bottom dock
        this.camera.lookAt(0, 0.72, 0);
      } else {
        this.camera.lookAt(0, 1.38, -8);
      }
    }
  }

  _updateGameplay(dt) {
    // Progressive speed ramp with smooth slow-motion during Decision Gates
    const progressRatio = Math.min(1, this.stats.distance / Math.max(1, this.stats.targetDistance));
    const targetCruiseSpeed = this.stats.baseSpeed + (this.stats.maxSpeed - this.stats.baseSpeed) * progressRatio;
    const gateMult = this.decisionGates.getSpeedMultiplier(storage.settings.extendedGateTime);
    const desiredSpeed = targetCruiseSpeed * gateMult;
    this.stats.speed += (desiredSpeed - this.stats.speed) * Math.min(1, dt * 5);

    // Distance & gameplay score (gameplay score strictly separate from academic score)
    const distDelta = this.stats.speed * dt * 0.92;
    this.stats.distance += distDelta;
    this.stats.gameplayScore += distDelta * 3.5;

    // Power-up countdowns
    for (const key of Object.keys(this.activePowerups)) {
      if (this.activePowerups[key] > 0) {
        this.activePowerups[key] = Math.max(0, this.activePowerups[key] - dt);
      }
    }

    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer = Math.max(0, this.player.invulnerableTimer - dt);
    }

    // Player horizontal lane switching
    const targetX = LANE_POSITIONS[this.player.lane];
    const prevX = this.player.x;
    this.player.x += (targetX - this.player.x) * Math.min(1, dt * 15);
    this.player.laneVelocity = (this.player.x - prevX) / Math.max(0.001, dt);

    // Jump physics
    if (this.player.isJumping) {
      this.player.y += this.player.vy * dt;
      this.player.vy -= 39 * dt;
      if (this.player.y <= 0) {
        this.player.y = 0;
        this.player.vy = 0;
        this.player.isJumping = false;
      }
    }

    // Slide timer
    if (this.player.isSliding) {
      this.player.slideTimer -= dt;
      if (this.player.slideTimer <= 0) {
        this.player.isSliding = false;
      }
    }

    // Update character transform & animation
    this.character.root.position.set(this.player.x, this.player.y, 0);
    const animMode = this.player.isSliding ? 'slide' : (this.player.isJumping ? 'jump' : 'run');
    this.character.updateAnimation(dt, {
      mode: animMode,
      speedFactor: this.stats.speed / 20,
      laneVelocity: this.player.laneVelocity,
      hasShield: this.stats.shieldCharges > 0,
      hasMFA: this.stats.mfaCharges > 0,
      hasPatch: this.activePowerups.security_patch > 0,
      invulnerableTimer: this.player.invulnerableTimer
    });

    this.playerGlow.position.set(this.player.x, this.player.y + 2.2, 1.2);
    this.playerGlow.intensity = 2.35 + Math.sin(performance.now() * 0.018) * 0.45;

    // Emit soft light smoke & twinkling neon sparkling lights behind the character while running or sliding
    if (!this.player.isJumping) {
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        const smokeTint = this.levelConfig?.theme?.primaryNeon ? 0xdff6ff : 0xdbf4ff;
        this.particles.spawnRunSmoke(
          new THREE.Vector3(this.player.x, this.player.y, 0),
          smokeTint,
          this.player.isSliding
        );
        this.smokeTimer = this.player.isSliding ? 0.038 : 0.068;
      }

      this.sparkleTimer = (this.sparkleTimer || 0) - dt;
      if (this.sparkleTimer <= 0) {
        const sparkColors = [
          this.activeCharConfig?.primaryColor || '#00f5ff',
          this.activeCharConfig?.accentColor || '#ff4fd8',
          this.levelConfig?.theme?.primaryNeon || '#00e5ff',
          '#ffffff'
        ];
        this.particles.spawnRunSparkles(
          new THREE.Vector3(this.player.x, this.player.y, 0),
          sparkColors,
          this.player.isSliding
        );
        this.sparkleTimer = this.player.isSliding ? 0.028 : 0.045;
      }
    }

    // Scroll world, cosmic sky, burning/exploding buildings, particles, and boss
    this.cosmicSky.update(dt);
    this.environment.update(dt, this.stats.speed, () => {
      audio.playSFX('explosion');
      if (!storage.settings.reducedMotion) {
        this.cameraShake = Math.max(this.cameraShake, 0.14);
      }
    });
    this.particles.update(dt, this.stats.speed);
    this.boss.update(dt);

    // Check if it's time to spawn an Interactive Decision Gate
    if (!this.decisionGates.hasActiveGate() && this.stats.distance >= this.stats.nextGateAt && this.stats.distance < this.stats.nextCheckpointAt - 65) {
      this._spawnNextDecisionGate();
      this.stats.nextGateAt = this.stats.nextCheckpointAt + Math.round(this.stats.checkpointInterval * 0.45);
    }

    // Resume normal obstacle spawning shortly after passing a gate
    if (!this.decisionGates.hasActiveGate() && this.obstacles.pauseSpawning) {
      this.gateClearCooldown -= dt;
      if (this.gateClearCooldown <= 0) {
        this.obstacles.pauseSpawning = false;
      }
    }

    // Update Obstacles & Collectibles
    this.obstacles.update(dt, this.stats.speed, this.stats.difficultyMult, (wave) => {
      this.collectibles.onWaveSpawned(wave, this.stats.levelId);
    });

    const playerPos = new THREE.Vector3(this.player.x, this.player.y, 0);
    this.collectibles.update(dt, this.stats.speed, playerPos, this.activePowerups.coin_magnet > 0, {
      onCollectCoin: (type, pos) => {
        audio.playSFX('coin');
        const xpMult = this.activePowerups.double_xp > 0 ? 2 : 1;
        if (type === 'xp') {
          this.stats.xp += 20 * xpMult;
          this.stats.gameplayScore += 35;
          this.particles.spawnCoinSparkle(pos, true);
        } else {
          this.stats.coins += 1;
          this.stats.gameplayScore += 15;
          this.particles.spawnCoinSparkle(pos, false);
        }
      },
      onCollectPowerup: (type, color, pos) => {
        audio.playSFX('powerup');
        this.particles.burst(pos, color, 18, 6.5);
        this.stats.gameplayScore += 100;
        this.applyPowerup(type, true);
      }
    });

    // Update Decision Gates
    this.decisionGates.update(dt, this.stats.speed, this.player.lane, (result) => {
      this.gateClearCooldown = 1.0;
      this.stats.runAttempted += 1;
      const xpMult = this.activePowerups.double_xp > 0 ? 2 : 1;

      if (result.isCorrect) {
        this.stats.runCorrect += 1;
        const awardedXP = 100 * xpMult;
        this.stats.xp += awardedXP;
        this.stats.gameplayScore += 250;
        audio.playSFX('correct');
        this.particles.burst(new THREE.Vector3(this.player.x, 1.5, 0), 0x00e676, 26, 8);
        // Reward temporary power-up
        const rewardPool = ['firewall_shield', 'coin_magnet', 'security_patch', 'double_xp', 'mfa_token'];
        const rewardType = rewardPool[Math.floor(Math.random() * rewardPool.length)];
        this.applyPowerup(rewardType, false);
        result.rewardPowerup = contentManager.getPowerup(rewardType);
        result.awardedXP = awardedXP;

        if (this.stats.bossActive) {
          this.boss.takeDamage(new THREE.Vector3(this.player.x, 1.2, 0));
        }
      } else {
        audio.playSFX('wrong');
        this._damagePlayer('gate');
      }

      const newlyUnlocked = storage.recordAnswer({
        levelId: this.stats.levelId,
        topic: result.question.topic || this.levelConfig.topic,
        isCorrect: result.isCorrect
      });
      if (newlyUnlocked.length > 0 && this.callbacks.onAchievementsUnlocked) {
        this.callbacks.onAchievementsUnlocked(newlyUnlocked);
      }
      if (this.callbacks.onDecisionGateResolved) {
        this.callbacks.onDecisionGateResolved(result);
      }
    });

    // Check Obstacle Collisions
    const hitObs = this.obstacles.checkCollision(this._getPlayerHitbox());
    if (hitObs) {
      this._damagePlayer('obstacle');
    }

    // Check 500m Learning Checkpoint Trigger
    if (this.stats.distance >= this.stats.nextCheckpointAt && !this.decisionGates.hasActiveGate()) {
      this.stats.checkpointsCompleted += 1;
      this.stats.nextCheckpointAt += this.stats.checkpointInterval;
      this.mode = 'checkpoint';
      audio.setDucked(true);
      audio.playSFX('checkpoint');
      if (this.callbacks.onCheckpointReached) {
        this.callbacks.onCheckpointReached({
          levelId: this.stats.levelId,
          checkpointIndex: this.stats.checkpointsCompleted,
          isFinalCheckpoint: this.stats.checkpointsCompleted >= 5
        });
      }
    }

    // Dynamic chase camera with smooth lane tracking + portrait-aware framing & shake
    const shakeX = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake : 0;
    const shakeY = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake : 0;
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 1.4);

    const pf = this.portraitFactor || 0;
    const laneTrack = 0.52 + pf * 0.16;
    const targetCamX = this.player.x * laneTrack + shakeX;
    const targetCamY = 4.45 + pf * 0.85 + this.player.y * 0.35 + shakeY;
    const baseCamZ = 8.0 + pf * 2.8;
    const gateCamZ = 9.4 + pf * 2.6;
    const targetCamZ = this.decisionGates.hasActiveGate() ? gateCamZ : baseCamZ;
    this.camera.position.x += (targetCamX - this.camera.position.x) * Math.min(1, dt * 8);
    this.camera.position.y += (targetCamY - this.camera.position.y) * Math.min(1, dt * 8);
    this.camera.position.z += (targetCamZ - this.camera.position.z) * Math.min(1, dt * 4);
    this.camera.lookAt(this.player.x * (0.25 + pf * 0.12), 1.85 - pf * 0.25 + this.player.y * 0.25, -14);

    this._emitHUD();
  }
}
