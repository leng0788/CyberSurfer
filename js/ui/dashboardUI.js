/**
 * dashboardUI.js
 * Professional Student Learning Dashboard:
 * - Student profile & editable name
 * - Separate gameplay and academic KPIs
 * - Accuracy SVG Donut Chart & Topic Performance Bar Charts
 * - Recommended Revision Topics
 * - Achievement Badges Gallery
 * - Learning Materials Progress
 * - Export Student Learning Results to CSV
 */

import { storage, ACHIEVEMENTS_CATALOG } from '../core/storage.js';
import { contentManager } from '../core/contentManager.js';
import { audio } from '../core/audioManager.js';

export class DashboardUI {
  constructor(onBack) {
    this.root = document.getElementById('dashboard-screen');
    this.onBack = onBack;
  }

  render() {
    const p = storage.profile;
    const ac = p.academic;
    const overallAcc = storage.getOverallAccuracy();
    const totalCards = contentManager.cards.length || 25;
    const completedCards = p.completedCards.length;
    const cardPct = Math.round((completedCards / totalCards) * 100);

    // Compute per-topic performance & recommended revision topics
    const topics = Object.entries(ac.byTopic).map(([name, stat]) => {
      const acc = stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
      return { name, attempted: stat.attempted, correct: stat.correct, acc };
    });

    const recommended = topics.filter(t => t.acc === null || t.acc < 75);

    // SVG Donut math
    const radius = 52;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ * (1 - overallAcc / 100);

    const badgesHtml = ACHIEVEMENTS_CATALOG.map(badge => {
      const unlocked = p.achievements.includes(badge.id);
      return `
        <div class="badge-card ${unlocked ? 'badge-unlocked' : 'badge-locked'}">
          <div class="badge-icon">${this._badgeIconSVG(badge.icon, unlocked)}</div>
          <div>
            <div class="badge-title">${this._esc(badge.title)}</div>
            <div class="badge-desc">${this._esc(badge.desc)}</div>
          </div>
        </div>
      `;
    }).join('');

    const historyRows = (ac.history || []).slice(0, 10).map(h => `
      <tr>
        <td>${new Date(h.date).toLocaleDateString()}</td>
        <td>Level ${h.levelId}</td>
        <td>${h.gameplayScore.toLocaleString()}</td>
        <td>${h.questionsCorrect}/${h.questionsAttempted}</td>
        <td class="${h.passed ? 'text-green' : 'text-amber'}"><strong>${h.accuracy}%</strong></td>
        <td><span class="status-tag ${h.passed ? 'done' : 'locked'}">${h.passed ? 'PASSED' : 'RETRY'}</span></td>
      </tr>
    `).join('') || `<tr><td colspan="6" class="muted center-text">Complete a mission run to populate your performance history.</td></tr>`;

    this.root.innerHTML = `
      <div class="panel-shell scrollable">
        <div class="panel-header">
          <div>
            <span class="pill pill-cyan">ACADEMIC &amp; GAMEPLAY TELEMETRY</span>
            <h2>Student Learning Dashboard</h2>
          </div>
          <div class="header-actions">
            <button id="dash-export-csv" class="btn btn-secondary btn-sm">Export Results CSV</button>
            <button id="dash-back-btn" class="btn btn-ghost btn-sm">Back to Menu</button>
          </div>
        </div>

        <div class="student-profile-strip glass-card">
          <div class="profile-edit-group">
            <label for="dash-student-name">Student Name</label>
            <div class="inline-form">
              <input id="dash-student-name" class="cyber-input" value="${this._esc(p.studentName)}" maxlength="32">
              <button id="save-name-btn" class="btn btn-primary btn-sm">Save Name</button>
            </div>
          </div>
          <div class="profile-meta-pills">
            <span class="pill pill-purple">ID: ${this._esc(p.studentId)}</span>
            <span class="pill pill-cyan">Unlocked Level: ${p.highestUnlockedLevel}/5</span>
            <span class="pill pill-amber">Best Streak: ${p.bestStreak}</span>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-label">Total XP</span>
            <strong class="kpi-value text-cyan">${p.totalXP.toLocaleString()}</strong>
            <span class="kpi-sub">Experience Points</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Coins Collected</span>
            <strong class="kpi-value text-amber">${p.totalCoins.toLocaleString()}</strong>
            <span class="kpi-sub">High Score: ${p.highScore.toLocaleString()}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Distance Travelled</span>
            <strong class="kpi-value">${p.totalDistance.toLocaleString()}m</strong>
            <span class="kpi-sub">Across Cyber Grid</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Questions Attempted</span>
            <strong class="kpi-value">${ac.totalAttempted}</strong>
            <span class="kpi-sub text-green">${ac.totalCorrect} Correct &bull; <span class="text-danger">${ac.totalIncorrect} Wrong</span></span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Learning Cards Done</span>
            <strong class="kpi-value text-purple">${completedCards}/${totalCards}</strong>
            <div class="mini-bar"><div class="mini-bar-fill" style="width:${cardPct}%"></div></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Achievements</span>
            <strong class="kpi-value text-green">${p.achievements.length}/${ACHIEVEMENTS_CATALOG.length}</strong>
            <span class="kpi-sub">Badges Unlocked</span>
          </div>
        </div>

        <div class="dash-charts-grid">
          <div class="glass-card accuracy-donut-card">
            <h3>Academic Assessment Accuracy</h3>
            <div class="donut-wrap">
              <svg viewBox="0 0 140 140" class="donut-svg">
                <circle cx="70" cy="70" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="14"/>
                <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#00e5ff" stroke-width="14"
                  stroke-dasharray="${circ}" stroke-dashoffset="${dashOffset}" stroke-linecap="round"
                  transform="rotate(-90 70 70)"/>
                <text x="70" y="68" text-anchor="middle" fill="#fff" font-size="24" font-weight="bold" font-family="Orbitron, sans-serif">${overallAcc}%</text>
                <text x="70" y="88" text-anchor="middle" fill="#94a3b8" font-size="10">ACCURACY</text>
              </svg>
            </div>
            <p class="muted center-text">Pass threshold per level: <strong>${storage.lecturerConfig.passingMark || 70}%</strong></p>
          </div>

          <div class="glass-card">
            <h3>Performance by Cybersecurity Topic</h3>
            <div class="topic-bars">
              ${topics.map(t => {
                const width = t.acc === null ? 0 : t.acc;
                const colorClass = t.acc === null ? 'bar-muted' : (t.acc >= 70 ? 'bar-good' : 'bar-warn');
                return `
                  <div class="topic-bar-row">
                    <div class="topic-bar-head">
                      <span>${this._esc(t.name)}</span>
                      <strong>${t.acc === null ? 'Not Attempted' : `${t.acc}% (${t.correct}/${t.attempted})`}</strong>
                    </div>
                    <div class="topic-track"><div class="topic-fill ${colorClass}" style="width:${width}%"></div></div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="revision-box">
              <h4>Recommended Topics for Revision</h4>
              ${recommended.length > 0
                ? `<div class="revision-chips">${recommended.map(r => `
                    <span class="pill pill-amber">${this._esc(r.name)} (${r.acc === null ? 'Unstarted' : `${r.acc}%`})</span>
                  `).join('')}</div>`
                : `<p class="text-green">Excellent mastery! All cybersecurity domains are currently at 75%+ accuracy.</p>`
              }
            </div>
          </div>
        </div>

        <div class="glass-card">
          <h3>Achievement Badges</h3>
          <div class="badges-grid">${badgesHtml}</div>
        </div>

        <div class="glass-card">
          <h3>Recent Mission Reports</h3>
          <div class="table-wrap">
            <table class="cyber-table">
              <thead>
                <tr><th>Date</th><th>Mission</th><th>Gameplay Score</th><th>Questions</th><th>Academic Accuracy</th><th>Status</th></tr>
              </thead>
              <tbody>${historyRows}</tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    this.root.querySelector('#dash-back-btn').addEventListener('click', () => {
      audio.playSFX('click');
      this.onBack();
    });

    this.root.querySelector('#save-name-btn').addEventListener('click', () => {
      const val = this.root.querySelector('#dash-student-name').value.trim();
      if (val) {
        storage.profile.studentName = val;
        storage.saveProfile();
        audio.playSFX('correct');
        this.render();
      }
    });

    this.root.querySelector('#dash-export-csv').addEventListener('click', () => {
      audio.playSFX('click');
      this.exportStudentCSV();
    });
  }

  exportStudentCSV() {
    const p = storage.profile;
    const ac = p.academic;
    const rows = [
      ['Student Name', 'Student ID', 'Highest Level', 'Total XP', 'Total Coins', 'Total Distance (m)', 'Questions Attempted', 'Correct Answers', 'Incorrect Answers', 'Overall Accuracy (%)', 'Cards Completed', 'Achievements Unlocked'],
      [p.studentName, p.studentId, p.highestUnlockedLevel, p.totalXP, p.totalCoins, p.totalDistance, ac.totalAttempted, ac.totalCorrect, ac.totalIncorrect, storage.getOverallAccuracy(), p.completedCards.length, p.achievements.length],
      [],
      ['Topic Breakdown', 'Attempted', 'Correct', 'Accuracy (%)'],
      ...Object.entries(ac.byTopic).map(([topic, s]) => [topic, s.attempted, s.correct, s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0]),
      [],
      ['Mission Date', 'Level', 'Gameplay Score', 'Distance (m)', 'Questions Attempted', 'Questions Correct', 'Assessment Accuracy (%)', 'Passed'],
      ...(ac.history || []).map(h => [h.date, h.levelId, h.gameplayScore, h.distance, h.questionsAttempted, h.questionsCorrect, h.accuracy, h.passed ? 'Yes' : 'No'])
    ];

    const csv = rows.map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberSurfers_${p.studentName.replace(/[^a-z0-9]/gi, '_')}_Report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  _badgeIconSVG(icon, unlocked) {
    const stroke = unlocked ? '#00e5ff' : '#475569';
    const paths = {
      key: '<circle cx="9" cy="12" r="4"/><path d="M13 12h8M18 12v3M21 12v2"/>',
      bug: '<rect x="8" y="8" width="8" height="10" rx="4"/><path d="M4 11h4M16 11h4M5 16l3-1M16 15l3 1M9 5l1 3M15 5l-1 3"/>',
      hook: '<path d="M12 4v11a3 3 0 1 1-6 0v-1M12 4a2 2 0 1 0 0 4"/>',
      shield: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/>',
      lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
      crown: '<path d="M3 18h18l-2-10-4 4-3-6-3 6-4-4-2 10z"/>',
      book: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4V5zm16 0h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6V5z"/>',
      bolt: '<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2"/>'
    };
    return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[icon] || paths.shield}</svg>`;
  }

  _esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
