/**
 * menuUI.js
 * Renders the animated Main Menu, Level Selection, Character Selection,
 * Leaderboard & Daily Challenges, Settings, and How to Play screens.
 */

import { storage } from '../core/storage.js';
import { contentManager } from '../core/contentManager.js';
import { audio } from '../core/audioManager.js';

export class MenuUI {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.screens = {
      main: document.getElementById('main-menu-screen'),
      levels: document.getElementById('levels-screen'),
      characters: document.getElementById('characters-screen'),
      leaderboard: document.getElementById('leaderboard-screen'),
      settings: document.getElementById('settings-screen'),
      howto: document.getElementById('howto-screen')
    };
  }

  renderMainMenu() {
    const p = storage.profile;
    const acc = storage.getOverallAccuracy();
    const continueLvl = Math.min(5, p.highestUnlockedLevel || 1);
    const continueCfg = contentManager.getLevel(continueLvl);
    const daily = p.dailyChallenges?.items || [];
    const activeChar = contentManager.getCharacter(p.selectedCharacter);
    const chars = contentManager.characters;
    let previewIdx = Math.max(0, chars.findIndex(c => c.id === activeChar?.id));

    this.screens.main.innerHTML = `
      <div class="lobby-shell">
        <!-- Top Bar: Agent Stats on Left + Quick Utility Buttons on Right -->
        <header class="lobby-top-bar">
          <div class="lobby-stats-ribbon">
            <div class="stat-pill stat-agent">
              <span class="stat-k">AGENT</span>
              <strong class="stat-v">${this._esc(p.studentName)}</strong>
            </div>
            <div class="stat-pill stat-xp">
              <span class="stat-k">XP</span>
              <strong class="stat-v">${p.totalXP.toLocaleString()}</strong>
            </div>
            <div class="stat-pill stat-coins">
              <span class="stat-k">COINS</span>
              <strong class="stat-v">${p.totalCoins.toLocaleString()}</strong>
            </div>
            <div class="stat-pill stat-acc">
              <span class="stat-k">ACCURACY</span>
              <strong class="stat-v">${acc}%</strong>
            </div>
          </div>

          <div class="lobby-top-actions">
            <button class="top-icon-btn top-audio ${storage.settings.muted ? 'is-muted' : ''}" id="menu-audio-btn" title="${storage.settings.muted ? 'Unmute Music & SFX' : 'Mute Music & SFX'}" aria-label="Toggle Sound">
              ${storage.settings.muted
                ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
                : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>'
              }
              <span>${storage.settings.muted ? 'Muted' : 'Music'}</span>
            </button>
            <button class="top-icon-btn top-lecturer" data-nav="lecturer" title="Lecturer Mode">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/></svg>
              <span>Lecturer</span>
            </button>
            <button class="top-icon-btn top-howto" data-nav="howto" title="How to Play">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3.5"/><circle cx="12" cy="17.5" r="0.8" fill="currentColor"/></svg>
              <span>How to Play</span>
            </button>
            <button class="top-icon-btn top-settings" data-nav="settings" title="Settings">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              <span>Settings</span>
            </button>
          </div>
        </header>

        <!-- Middle Area: Left Colorful Nav Rail | Open 3D Hero Stage w/ Centered Title Above Character | Right Daily Challenges -->
        <div class="lobby-middle">
          <nav class="lobby-nav-rail" aria-label="Game Menu">
            <button class="arcade-nav-btn nav-teal" data-nav="levels">
              <span class="nav-ico">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
              </span>
              <span class="nav-label">
                <strong>Level Selection</strong>
                <small>5 Cyber Missions</small>
                <span class="nav-short">Levels</span>
              </span>
            </button>

            <button class="arcade-nav-btn nav-coral" data-nav="characters">
              <span class="nav-ico">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0 1 13 0"/></svg>
              </span>
              <span class="nav-label">
                <strong>Characters</strong>
                <small>Unlock &amp; Style Agents</small>
                <span class="nav-short">Agents</span>
              </span>
            </button>

            <button class="arcade-nav-btn nav-sky" data-nav="library">
              <span class="nav-ico">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4V5zm16 0h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6V5z"/></svg>
              </span>
              <span class="nav-label">
                <strong>Knowledge Library</strong>
                <small>${p.unlockedCards.length}/${contentManager.cards.length} Cards Unlocked</small>
                <span class="nav-short">Library</span>
              </span>
            </button>

            <button class="arcade-nav-btn nav-amber" data-nav="dashboard">
              <span class="nav-ico">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="7" width="4" height="14" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>
              </span>
              <span class="nav-label">
                <strong>Student Dashboard</strong>
                <small>Charts &amp; Badges</small>
                <span class="nav-short">Stats</span>
              </span>
            </button>

            <button class="arcade-nav-btn nav-violet" data-nav="leaderboard">
              <span class="nav-ico">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM9 21h6M12 16v5"/></svg>
              </span>
              <span class="nav-label">
                <strong>Leaderboard</strong>
                <small>Top Scores &amp; Daily</small>
                <span class="nav-short">Ranks</span>
              </span>
            </button>
          </nav>

          <!-- Completely Open Transparent Center Stage With Prominent Title Right Above the 3D Main Character -->
          <div class="hero-stage-spacer">
            <div class="hero-center-brand">
              <span class="lobby-edition-tag">3D CYBERSECURITY LEARNING ADVENTURE</span>
              <h1 class="lobby-logo hero-logo-center">CYBER <span>SURFERS</span></h1>
              <div class="hero-spin-hint">DRAG TO SPIN 3D AGENT</div>
            </div>
            <div class="hero-char-switcher">
              <button class="char-cycle-btn" id="hero-prev-char" aria-label="Previous Character">&lsaquo;</button>
              <div class="hero-char-plate" style="--hero-col:${activeChar?.primaryColor || '#00f5d4'}">
                <span class="hero-char-name">${this._esc(activeChar?.name || 'Agent Nova')}</span>
                <span class="hero-char-role">${this._esc(activeChar?.role || 'Cyber Agent')}</span>
              </div>
              <button class="char-cycle-btn" id="hero-next-char" aria-label="Next Character">&rsaquo;</button>
            </div>
          </div>

          <!-- Right Colorful Daily Challenges Card -->
          <aside class="lobby-right-col">
            <div class="daily-widget colorful-daily">
              <div class="widget-title">
                <span>DAILY CYBER CHALLENGES</span>
                <span class="daily-spark">LIVE</span>
              </div>
              ${daily.map((d, i) => {
                const pct = Math.min(100, Math.round((d.progress / d.target) * 100));
                const barThemes = ['bar-sky', 'bar-coral', 'bar-mint'];
                return `
                  <div class="daily-item ${d.claimed ? 'claimed' : ''}">
                    <div class="daily-row">
                      <span>${this._esc(d.title)}</span>
                      <strong>${d.claimed ? 'DONE' : `${d.progress}/${d.target}`}</strong>
                    </div>
                    <div class="mini-bar"><div class="mini-bar-fill ${barThemes[i % 3]}" style="width:${pct}%"></div></div>
                    <div class="daily-reward">+${d.rewardCoins} Coins &bull; +${d.rewardXP} XP</div>
                  </div>
                `;
              }).join('')}
            </div>
          </aside>
        </div>

        <!-- Bottom Center Hero CTA Buttons (Subway Surfers Vibe!) -->
        <footer class="lobby-bottom-cta ${continueLvl <= 1 ? 'single-cta' : ''}">
          <button class="hero-play-btn play-start" data-nav="start">
            <span class="play-badge">MISSION 01 &bull; CYBER CITY</span>
            <span class="play-main">START GAME</span>
          </button>
          ${continueLvl > 1 ? `
            <button class="hero-play-btn play-continue" data-nav="continue">
              <span class="play-badge">LEVEL ${continueLvl} &bull; ${this._esc(continueCfg?.name || '')}</span>
              <span class="play-main">CONTINUE</span>
            </button>
          ` : ''}
        </footer>
      </div>
    `;

    this.screens.main.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playSFX('click');
        const target = btn.dataset.nav;
        if (target === 'start') this.handlers.onStartLevel?.(1);
        else if (target === 'continue') this.handlers.onStartLevel?.(continueLvl);
        else this.handlers.onNavigate?.(target);
      });
    });

    // Quick-cycle character showcase directly from the Main Menu stage!
    const cycleChar = (dir) => {
      if (!chars.length) return;
      audio.playSFX('lane');
      previewIdx = (previewIdx + dir + chars.length) % chars.length;
      const nextChar = chars[previewIdx];
      this.handlers.onPreviewCharacter?.(nextChar.id);
      const isOwned = p.unlockedCharacters.includes(nextChar.id);
      if (isOwned) {
        storage.profile.selectedCharacter = nextChar.id;
        storage.saveProfile();
      }
      const plate = this.screens.main.querySelector('.hero-char-plate');
      if (plate) {
        plate.style.setProperty('--hero-col', nextChar.primaryColor);
        plate.querySelector('.hero-char-name').textContent = nextChar.name + (isOwned ? '' : ` (${nextChar.unlockCost} Coins)`);
        plate.querySelector('.hero-char-role').textContent = nextChar.role;
      }
    };

    this.screens.main.querySelector('#hero-prev-char')?.addEventListener('click', () => cycleChar(-1));
    this.screens.main.querySelector('#hero-next-char')?.addEventListener('click', () => cycleChar(1));
    this.screens.main.querySelector('#menu-audio-btn')?.addEventListener('click', () => {
      audio.toggleMute();
      this.renderMainMenu();
    });
  }

  renderLevels() {
    const p = storage.profile;
    const cfg = storage.lecturerConfig;
    const passMark = cfg.passingMark || 70;

    const cardsHtml = contentManager.levels.map(lvl => {
      const enabled = cfg.enabledLevels[lvl.id] !== false;
      const unlocked = lvl.id <= (p.highestUnlockedLevel || 1);
      const lvlStats = p.academic.byLevel[lvl.id] || { bestAccuracy: 0, passed: false };
      const canPlay = enabled && unlocked;

      return `
        <div class="level-card ${canPlay ? '' : 'locked-card'}" style="--lvl-accent:${lvl.theme.primaryNeon}">
          <div class="level-card-top">
            <span class="pill" style="border-color:${lvl.theme.primaryNeon};color:${lvl.theme.primaryNeon}">${this._esc(lvl.code)}</span>
            <span class="status-tag ${!enabled ? 'locked' : (lvlStats.passed ? 'done' : (unlocked ? 'open' : 'locked'))}">
              ${!enabled ? 'Disabled by Lecturer' : (lvlStats.passed ? `Passed (${lvlStats.bestAccuracy}%)` : (unlocked ? 'Unlocked' : `Requires L${lvl.id - 1} >= ${passMark}%`))}
            </span>
          </div>
          <h3>${this._esc(lvl.name)}</h3>
          <div class="level-sub">${this._esc(lvl.subtitle)}</div>
          <p class="muted">${this._esc(lvl.description)}</p>
          <ul class="obj-list">
            ${lvl.objectives.map(o => `<li>${this._esc(o)}</li>`).join('')}
          </ul>
          <div class="level-card-footer">
            <span class="reward-meta">Rewards: +${lvl.rewardCoins} Coins &bull; +${lvl.rewardXP} XP</span>
            <button class="btn ${canPlay ? 'btn-primary' : 'btn-ghost'} btn-sm play-lvl-btn" data-id="${lvl.id}" ${canPlay ? '' : 'disabled'}>
              ${canPlay ? `Launch Level ${lvl.id}` : 'Locked'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    this.screens.levels.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-cyan">MISSION CONTROL</span>
            <h2>Select Cybersecurity Mission</h2>
            <p class="muted">Achieve at least <strong>${passMark}%</strong> academic assessment accuracy in each mission to unlock the next level.</p>
          </div>
          <button class="btn btn-ghost back-menu-btn">Back to Menu</button>
        </div>
        <div class="levels-grid">${cardsHtml}</div>
      </div>
    `;

    this.screens.levels.querySelector('.back-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onNavigate?.('main');
    });
    this.screens.levels.querySelectorAll('.play-lvl-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playSFX('click');
        this.handlers.onStartLevel?.(Number(btn.dataset.id));
      });
    });
  }

  renderCharacters(previewCharId = null, activePose = 'idle', autoSpin = false) {
    const p = storage.profile;
    const activeId = previewCharId || p.selectedCharacter || 'nova';
    const previewChar = contentManager.getCharacter(activeId) || contentManager.characters[0];
    this.handlers.onPreviewCharacter?.(previewChar.id);
    this.handlers.onPreviewPose?.(activePose);

    const ownedPreview = p.unlockedCharacters.includes(previewChar.id);
    const equippedPreview = p.selectedCharacter === previewChar.id;
    const canAffordPreview = p.totalCoins >= previewChar.unlockCost;

    const poses = [
      { id: 'idle', label: 'Idle' },
      { id: 'run', label: 'Run' },
      { id: 'jump', label: 'Jump' },
      { id: 'slide', label: 'Slide' },
      { id: 'shield', label: 'Shield Aura' }
    ];

    const rosterCardsHtml = contentManager.characters.map(c => {
      const owned = p.unlockedCharacters.includes(c.id);
      const equipped = p.selectedCharacter === c.id;
      const isViewing = c.id === previewChar.id;
      return `
        <button class="locker-agent-tile ${isViewing ? 'viewing' : ''}" data-preview-id="${c.id}" style="--char-accent:${c.primaryColor}">
          <span class="tile-dot" style="background:linear-gradient(135deg, ${c.primaryColor}, ${c.accentColor})"></span>
          <span class="tile-meta">
            <strong>${this._esc(c.name)}</strong>
            <small>${this._esc(c.role)}</small>
          </span>
          <span class="tile-status ${equipped ? 'st-eq' : (owned ? 'st-own' : 'st-lock')}">
            ${equipped ? 'EQUIPPED' : (owned ? 'OWNED' : `${c.unlockCost} Coins`)}
          </span>
        </button>
      `;
    }).join('');

    this.screens.characters.innerHTML = `
      <div class="locker-shell">
        <!-- Open Unobstructed Left 3D Stage -->
        <div class="locker-stage">
          <div class="locker-stage-top">
            <span class="pill pill-cyan">LIVE 3D PREVIEW &bull; DRAG TO ROTATE 360&deg;</span>
          </div>

          <div class="locker-stage-controls">
            <div class="pose-bar" role="group" aria-label="Character animation preview">
              ${poses.map(ps => `
                <button class="pose-btn ${activePose === ps.id ? 'active' : ''}" data-pose="${ps.id}">${ps.label}</button>
              `).join('')}
            </div>
            <div class="spin-bar">
              <button class="spin-btn" id="spin-left-btn" title="Rotate Left">&larr; Turn</button>
              <button class="spin-btn ${autoSpin ? 'active' : ''}" id="spin-auto-btn">360&deg; Auto-Spin</button>
              <button class="spin-btn" id="spin-right-btn" title="Rotate Right">Turn &rarr;</button>
            </div>
          </div>
        </div>

        <!-- Sleek Right-Side Agent Roster & Unlock Dock -->
        <aside class="locker-dock scrollable">
          <div class="locker-dock-header">
            <div>
              <span class="pill pill-purple">CYBER DEFENSE CORPS</span>
              <h2>3D Agent Locker</h2>
            </div>
            <button class="btn btn-ghost btn-sm back-menu-btn">Back</button>
          </div>

          <div class="locker-coins-bar">
            <span>Available Coins</span>
            <strong class="text-amber">${p.totalCoins.toLocaleString()} Coins</strong>
          </div>

          <div class="locker-roster-list">
            ${rosterCardsHtml}
          </div>

          <div class="locker-detail-card" style="--char-accent:${previewChar.primaryColor}">
            <div class="detail-swatch" style="background:linear-gradient(90deg, ${previewChar.primaryColor}, ${previewChar.accentColor})"></div>
            <div class="detail-body">
              <div class="char-top">
                <h3>${this._esc(previewChar.name)}</h3>
                ${equippedPreview ? '<span class="pill pill-green">EQUIPPED</span>' : (ownedPreview ? '<span class="pill pill-cyan">UNLOCKED</span>' : '<span class="pill pill-amber">LOCKED</span>')}
              </div>
              <div class="char-role" style="color:${previewChar.primaryColor}">${this._esc(previewChar.role)}</div>
              <p class="muted">${this._esc(previewChar.bio)}</p>
              <div class="locker-cta-row">
                ${ownedPreview
                  ? `<button class="btn ${equippedPreview ? 'btn-ghost' : 'btn-primary'}" id="locker-equip-btn" style="width:100%" ${equippedPreview ? 'disabled' : ''}>${equippedPreview ? 'Currently Active Agent' : `Equip ${this._esc(previewChar.name)}`}</button>`
                  : `<button class="btn ${canAffordPreview ? 'btn-accent' : 'btn-ghost'}" id="locker-buy-btn" style="width:100%" ${canAffordPreview ? '' : 'disabled'}>${canAffordPreview ? `Unlock &amp; Equip (${previewChar.unlockCost} Coins)` : `Need ${previewChar.unlockCost - p.totalCoins} More Coins`}</button>`
                }
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;

    this.screens.characters.querySelector('.back-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onPreviewCharacter?.(storage.profile.selectedCharacter);
      this.handlers.onNavigate?.('main');
    });

    this.screens.characters.querySelectorAll('.locker-agent-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playSFX('lane');
        this.renderCharacters(btn.dataset.previewId, activePose, autoSpin);
      });
    });

    this.screens.characters.querySelectorAll('.pose-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        audio.playSFX('click');
        const nextPose = btn.dataset.pose;
        this.renderCharacters(previewChar.id, nextPose, autoSpin);
      });
    });

    this.screens.characters.querySelector('#spin-left-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onSpinCharacter?.(-0.65);
    });
    this.screens.characters.querySelector('#spin-right-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onSpinCharacter?.(0.65);
    });
    this.screens.characters.querySelector('#spin-auto-btn').addEventListener('click', () => {
      audio.playSFX('click');
      const nowSpin = Boolean(this.handlers.onToggleAutoSpin?.());
      this.renderCharacters(previewChar.id, activePose, nowSpin);
    });

    this.screens.characters.querySelector('#locker-equip-btn')?.addEventListener('click', () => {
      audio.playSFX('powerup');
      storage.profile.selectedCharacter = previewChar.id;
      storage.saveProfile();
      this.renderCharacters(previewChar.id, activePose, autoSpin);
    });

    this.screens.characters.querySelector('#locker-buy-btn')?.addEventListener('click', () => {
      if (storage.profile.totalCoins < previewChar.unlockCost) return;
      audio.playSFX('powerup');
      storage.profile.totalCoins -= previewChar.unlockCost;
      storage.profile.unlockedCharacters.push(previewChar.id);
      storage.profile.selectedCharacter = previewChar.id;
      storage.saveProfile();
      this.renderCharacters(previewChar.id, activePose, autoSpin);
    });
  }

  renderLeaderboard() {
    const list = storage.getLeaderboard();
    const daily = storage.profile.dailyChallenges?.items || [];

    this.screens.leaderboard.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-amber">LOCAL HALL OF CHAMPIONS</span>
            <h2>Leaderboard &amp; Daily Challenges</h2>
            <p class="muted">Gameplay Scores are tracked separately from Academic Assessment Accuracy.</p>
          </div>
          <button class="btn btn-ghost back-menu-btn">Back to Menu</button>
        </div>

        <div class="two-col-panel">
          <div class="glass-card">
            <h3>Top Local Agents</h3>
            <div class="table-wrap">
              <table class="cyber-table">
                <thead>
                  <tr><th>#</th><th>Agent</th><th>Gameplay Score</th><th>Total XP</th><th>Academic Accuracy</th><th>Level</th></tr>
                </thead>
                <tbody>
                  ${list.map((row, idx) => `
                    <tr class="${row.name === storage.profile.studentName ? 'highlight-row' : ''}">
                      <td><strong>#${idx + 1}</strong></td>
                      <td>${this._esc(row.name)}</td>
                      <td class="text-cyan"><strong>${Number(row.gameplayScore).toLocaleString()}</strong></td>
                      <td>${Number(row.xp).toLocaleString()}</td>
                      <td class="text-green"><strong>${row.accuracy}%</strong></td>
                      <td>L${row.level}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="glass-card">
            <h3>Today's Daily Challenges</h3>
            <p class="muted">Complete daily security drills to earn bonus Coins and XP.</p>
            <div class="daily-list-full">
              ${daily.map(d => {
                const pct = Math.min(100, Math.round((d.progress / d.target) * 100));
                return `
                  <div class="daily-item ${d.claimed ? 'claimed' : ''}">
                    <div class="daily-row">
                      <span>${this._esc(d.title)}</span>
                      <strong>${d.claimed ? 'COMPLETED' : `${d.progress}/${d.target}`}</strong>
                    </div>
                    <div class="mini-bar"><div class="mini-bar-fill" style="width:${pct}%"></div></div>
                    <div class="daily-reward">Reward: +${d.rewardCoins} Coins &bull; +${d.rewardXP} XP</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    this.screens.leaderboard.querySelector('.back-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onNavigate?.('main');
    });
  }

  renderSettings() {
    const s = storage.settings;
    this.screens.settings.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-cyan">SYSTEM CONFIGURATION</span>
            <h2>Audio, Graphics &amp; Accessibility</h2>
          </div>
          <button class="btn btn-ghost back-menu-btn">Back to Menu</button>
        </div>

        <div class="settings-grid">
          <div class="glass-card">
            <h3>Audio</h3>
            <label class="setting-row">
              <span>Background Music Volume (<strong id="val-music">${Math.round(s.musicVolume * 100)}%</strong>)</span>
              <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVolume}">
            </label>
            <label class="setting-row">
              <span>Sound Effects Volume (<strong id="val-sfx">${Math.round(s.sfxVolume * 100)}%</strong>)</span>
              <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}">
            </label>
            <label class="toggle-row">
              <input type="checkbox" id="set-muted" ${s.muted ? 'checked' : ''}>
              <span>Mute All Audio</span>
            </label>
          </div>

          <div class="glass-card">
            <h3>Performance &amp; Speed</h3>
            <label class="setting-row">
              <span>Graphics Quality</span>
              <select id="set-graphics" class="cyber-input">
                <option value="low" ${s.graphicsQuality === 'low' ? 'selected' : ''}>Low (Best Battery / Older Devices)</option>
                <option value="medium" ${s.graphicsQuality === 'medium' ? 'selected' : ''}>Medium (Balanced)</option>
                <option value="high" ${s.graphicsQuality === 'high' ? 'selected' : ''}>High (Full Shadows &amp; Hi-DPI)</option>
              </select>
            </label>
            <label class="setting-row">
              <span>Game Speed Preset</span>
              <select id="set-speed" class="cyber-input">
                <option value="relaxed" ${s.gameSpeed === 'relaxed' ? 'selected' : ''}>Relaxed (Easier Reading &amp; Dodging)</option>
                <option value="normal" ${s.gameSpeed === 'normal' ? 'selected' : ''}>Normal (Recommended)</option>
                <option value="turbo" ${s.gameSpeed === 'turbo' ? 'selected' : ''}>Turbo (High-Speed Reflexes)</option>
              </select>
            </label>
          </div>

          <div class="glass-card">
            <h3>Accessibility</h3>
            <label class="toggle-row">
              <input type="checkbox" id="set-reduced" ${s.reducedMotion ? 'checked' : ''}>
              <span>Reduced Camera Motion</span>
            </label>
            <label class="toggle-row">
              <input type="checkbox" id="set-contrast" ${s.highContrast ? 'checked' : ''}>
              <span>High-Contrast UI Borders</span>
            </label>
            <label class="toggle-row">
              <input type="checkbox" id="set-large" ${s.largeText ? 'checked' : ''}>
              <span>Larger Learning Card Typography</span>
            </label>
            <label class="toggle-row">
              <input type="checkbox" id="set-gate-time" ${s.extendedGateTime ? 'checked' : ''}>
              <span>Extended Slow-Motion Time at Decision Gates</span>
            </label>
          </div>
        </div>
      </div>
    `;

    const saveAndApply = () => {
      const updated = storage.saveSettings({
        musicVolume: Number(document.getElementById('set-music').value),
        sfxVolume: Number(document.getElementById('set-sfx').value),
        muted: document.getElementById('set-muted').checked,
        graphicsQuality: document.getElementById('set-graphics').value,
        gameSpeed: document.getElementById('set-speed').value,
        showTouchControls: 'off',
        reducedMotion: document.getElementById('set-reduced').checked,
        highContrast: document.getElementById('set-contrast').checked,
        largeText: document.getElementById('set-large').checked,
        extendedGateTime: document.getElementById('set-gate-time').checked
      });
      document.getElementById('val-music').textContent = `${Math.round(updated.musicVolume * 100)}%`;
      document.getElementById('val-sfx').textContent = `${Math.round(updated.sfxVolume * 100)}%`;
      audio.applySettings();
      this.handlers.onSettingsChanged?.(updated);
    };

    this.screens.settings.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', saveAndApply);
      el.addEventListener('change', saveAndApply);
    });

    this.screens.settings.querySelector('.back-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onNavigate?.('main');
    });
  }

  renderHowToPlay() {
    const powerupsHtml = contentManager.powerups.map(p => `
      <div class="pu-guide-card" style="border-left:4px solid ${p.color}">
        <strong style="color:${p.color}">${this._esc(p.name)}</strong>
        <p class="pu-eff">${this._esc(p.gameplayEffect)}</p>
        <p class="pu-edu">${this._esc(p.educationalNote)}</p>
      </div>
    `).join('');

    this.screens.howto.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-cyan">AGENT TRAINING MANUAL</span>
            <h2>How to Play Cyber Surfers</h2>
          </div>
          <button class="btn btn-ghost back-menu-btn">Back to Menu</button>
        </div>

        <div class="two-col-panel">
          <div class="glass-card">
            <h3>Desktop &amp; Mobile Controls</h3>
            <ul class="controls-list">
              <li><strong>Switch Lanes:</strong> Left / Right Arrows, <code>A</code> / <code>D</code>, or Swipe Left / Right</li>
              <li><strong>Jump Over Low Barriers:</strong> Up Arrow, <code>W</code>, <code>Spacebar</code>, or Swipe Up</li>
              <li><strong>Slide Under Overhead Lasers:</strong> Down Arrow, <code>S</code>, or Swipe Down</li>
              <li><strong>Pause Mission:</strong> <code>Escape</code> key or top-right Pause button</li>
            </ul>
            <h3 style="margin-top:18px;">Learning Progression Rules</h3>
            <ul class="controls-list">
              <li><strong>500m Learning Checkpoints:</strong> The game pauses automatically so you can study an interactive infographic card and answer a Knowledge Check at your own pace.</li>
              <li><strong>3-Lane Decision Gates:</strong> Gameplay slows down so you can read the question and run through the lane showing the safest cybersecurity choice.</li>
              <li><strong>Academic vs. Gameplay Scores:</strong> Your 70% mastery unlock requirement depends strictly on your cybersecurity assessment accuracy — not just arcade reflexes!</li>
              <li><strong>Cyber Revival Challenge:</strong> If your health hits zero, answer a cybersecurity challenge correctly to revive once per run!</li>
            </ul>
          </div>

          <div class="glass-card">
            <h3>Cybersecurity Power-Ups</h3>
            <p class="muted" style="margin-bottom:12px;"><em>Instructional Note: In-game power-ups are simplified interactive metaphors designed to reinforce real-world cybersecurity defense concepts.</em></p>
            <div class="pu-guide-list">${powerupsHtml}</div>
          </div>
        </div>
      </div>
    `;

    this.screens.howto.querySelector('.back-menu-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.handlers.onNavigate?.('main');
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
